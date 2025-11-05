import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLLoader } from './stl-loader';

class STLViewer {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private currentMesh: THREE.Mesh | null = null;
  private gridHelper: THREE.GridHelper;
  private axesHelper: THREE.AxesHelper;
  private wireframeMode = false;
  private backgroundMode: 'dark' | 'light' | 'transparent' = 'dark';
  private unit: 'mm' | 'inch' = 'mm';

  constructor() {
    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111827);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      10000
    );
    this.camera.position.set(100, 100, 100);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('canvas-container')!.appendChild(this.renderer.domElement);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight1.position.set(1, 1, 1);
    this.scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight2.position.set(-1, -1, -1);
    this.scene.add(directionalLight2);

    // Grid and Axes
    this.gridHelper = new THREE.GridHelper(200, 20, 0x444444, 0x222222);
    this.scene.add(this.gridHelper);

    this.axesHelper = new THREE.AxesHelper(50);
    this.scene.add(this.axesHelper);

    // Handle window resize
    window.addEventListener('resize', () => this.onWindowResize());

    // Start animation loop
    this.animate();

    // Setup UI
    this.setupUI();
  }

  private animate = () => {
    requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  private onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private setupUI() {
    // File input
    const fileInput = document.getElementById('file-input') as HTMLInputElement;
    const dropZone = document.getElementById('drop-zone')!;
    const uploadBtn = document.getElementById('upload-btn')!;

    uploadBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        this.loadSTL(files[0]);
      }
    });

    // Drag and drop
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('border-blue-500', 'bg-blue-500', 'bg-opacity-10');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-blue-500', 'bg-blue-500', 'bg-opacity-10');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('border-blue-500', 'bg-blue-500', 'bg-opacity-10');
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        this.loadSTL(files[0]);
      }
    });

    // View controls
    document.getElementById('wireframe-toggle')!.addEventListener('click', () => {
      this.toggleWireframe();
    });

    document.getElementById('grid-toggle')!.addEventListener('click', () => {
      this.gridHelper.visible = !this.gridHelper.visible;
    });

    document.getElementById('axes-toggle')!.addEventListener('click', () => {
      this.axesHelper.visible = !this.axesHelper.visible;
    });

    document.getElementById('bg-toggle')!.addEventListener('click', () => {
      this.toggleBackground();
    });

    // Transform controls
    document.getElementById('center-btn')!.addEventListener('click', () => {
      this.centerModel();
    });

    document.getElementById('orient-btn')!.addEventListener('click', () => {
      this.orientZUp();
    });

    document.getElementById('origin-btn')!.addEventListener('click', () => {
      this.moveToOrigin();
    });

    document.getElementById('unit-toggle')!.addEventListener('click', () => {
      this.unit = this.unit === 'mm' ? 'inch' : 'mm';
      document.getElementById('unit-toggle')!.textContent = this.unit.toUpperCase();
      this.updateModelInfo();
    });

    // Screenshot
    document.getElementById('screenshot-btn')!.addEventListener('click', () => {
      this.takeScreenshot();
    });
  }

  private async loadSTL(file: File) {
    const progressBar = document.getElementById('progress-bar')!;
    const progressContainer = document.getElementById('progress-container')!;
    const infoPanel = document.getElementById('info-panel')!;
    const instructions = document.getElementById('instructions')!;

    progressContainer.classList.remove('hidden');
    progressBar.style.width = '0%';

    try {
      const arrayBuffer = await file.arrayBuffer();
      progressBar.style.width = '50%';

      const loader = new STLLoader();
      const geometry = loader.parse(arrayBuffer);
      progressBar.style.width = '75%';

      // Remove old mesh
      if (this.currentMesh) {
        this.scene.remove(this.currentMesh);
        this.currentMesh.geometry.dispose();
        (this.currentMesh.material as THREE.Material).dispose();
      }

      // Create new mesh
      const material = new THREE.MeshPhongMaterial({
        color: 0x00a8ff,
        shininess: 100,
        specular: 0x222222,
      });

      this.currentMesh = new THREE.Mesh(geometry, material);
      this.scene.add(this.currentMesh);

      // Auto-center and fit to view
      this.centerModel();
      this.fitCameraToModel();

      progressBar.style.width = '100%';

      // Hide instructions, show info
      instructions.classList.add('hidden');
      infoPanel.classList.remove('hidden');
      this.updateModelInfo();

      setTimeout(() => {
        progressContainer.classList.add('hidden');
      }, 500);
    } catch (error) {
      console.error('Error loading STL:', error);
      alert('Failed to load STL file. Please ensure it\'s a valid STL file.');
      progressContainer.classList.add('hidden');
    }
  }

  private updateModelInfo() {
    if (!this.currentMesh) return;

    const geometry = this.currentMesh.geometry;
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox!;

    const size = new THREE.Vector3();
    bbox.getSize(size);

    const scale = this.unit === 'inch' ? 1 / 25.4 : 1;
    const unitLabel = this.unit === 'inch' ? 'in' : 'mm';

    const vertices = geometry.attributes.position.count;
    const faces = vertices / 3;

    document.getElementById('model-vertices')!.textContent = vertices.toLocaleString();
    document.getElementById('model-faces')!.textContent = faces.toLocaleString();
    document.getElementById('model-size')!.textContent =
      `${(size.x * scale).toFixed(2)} × ${(size.y * scale).toFixed(2)} × ${(size.z * scale).toFixed(2)} ${unitLabel}`;
  }

  private toggleWireframe() {
    if (!this.currentMesh) return;
    this.wireframeMode = !this.wireframeMode;
    (this.currentMesh.material as THREE.MeshPhongMaterial).wireframe = this.wireframeMode;
  }

  private toggleBackground() {
    const modes: ('dark' | 'light' | 'transparent')[] = ['dark', 'light', 'transparent'];
    const currentIndex = modes.indexOf(this.backgroundMode);
    this.backgroundMode = modes[(currentIndex + 1) % modes.length];

    switch (this.backgroundMode) {
      case 'dark':
        this.scene.background = new THREE.Color(0x111827);
        break;
      case 'light':
        this.scene.background = new THREE.Color(0xf3f4f6);
        break;
      case 'transparent':
        this.scene.background = null;
        break;
    }
  }

  private centerModel() {
    if (!this.currentMesh) return;

    const geometry = this.currentMesh.geometry;
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox!;

    const center = new THREE.Vector3();
    bbox.getCenter(center);

    this.currentMesh.position.sub(center);
    geometry.computeBoundingBox();
  }

  private moveToOrigin() {
    if (!this.currentMesh) return;
    this.currentMesh.position.set(0, 0, 0);
  }

  private orientZUp() {
    if (!this.currentMesh) return;
    this.currentMesh.rotation.set(0, 0, 0);
  }

  private fitCameraToModel() {
    if (!this.currentMesh) return;

    const geometry = this.currentMesh.geometry;
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox!;

    const size = new THREE.Vector3();
    bbox.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);

    const fov = this.camera.fov * (Math.PI / 180);
    const distance = maxDim / (2 * Math.tan(fov / 2));

    const center = new THREE.Vector3();
    bbox.getCenter(center);
    center.add(this.currentMesh.position);

    this.camera.position.set(
      center.x + distance,
      center.y + distance,
      center.z + distance
    );
    this.camera.lookAt(center);
    this.controls.target.copy(center);
    this.controls.update();
  }

  private takeScreenshot() {
    this.renderer.render(this.scene, this.camera);
    const dataURL = this.renderer.domElement.toDataURL('image/png');

    const link = document.createElement('a');
    link.download = `stl-screenshot-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
  }
}

// Initialize viewer when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new STLViewer();
});
