# STL Viewer

A lightweight, client-side web application for viewing, inspecting, and capturing screenshots of 3D STL models (both ASCII and Binary formats).

## Features

- 📁 **Upload & Drag-and-Drop** - Load STL files with fast preview and progress bar
- 🎮 **Camera Controls** - Orbit, pan, and zoom with mouse and touch support
- 👁️ **View Modes** - Toggle between solid and wireframe rendering
- 🎯 **Visual Aids** - Grid floor, axes gizmo, and adjustable backgrounds (dark/light/transparent)
- 🔧 **Transformations** - Auto-center, move to origin, orient Z-up
- 📏 **Units** - Switch between millimeters and inches
- 📸 **Screenshots** - Capture high-quality PNG images
- 📊 **Model Info** - Display vertices, faces, and dimensions
- 📱 **PWA Support** - Install as a progressive web app with offline capabilities

## Installation

```bash
npm install
```

## Development

Start the development server:

```bash
npm run dev
```

Open your browser to `http://localhost:5173`

## Build

Build for production:

```bash
npm run build
```

The optimized files will be in the `dist/` directory.

## Preview

Preview the production build:

```bash
npm run preview
```

## Deployment

### Vercel

```bash
npm run build
vercel deploy --prod
```

### Cloudflare Pages

```bash
npm run build
# Upload the dist/ directory to Cloudflare Pages
```

## Technology Stack

- **Renderer**: Three.js with OrbitControls
- **UI**: Vanilla TypeScript + Tailwind CSS (dark mode by default)
- **Bundler**: Vite
- **PWA**: vite-plugin-pwa for offline support

## Usage

1. Click "Upload STL" or drag-and-drop an STL file onto the viewport
2. Use mouse/touch to orbit (left button), pan (right button), and zoom (scroll)
3. Use the View panel to toggle wireframe, grid, axes, and background
4. Use the Transform panel to center, reposition, or reorient the model
5. Toggle between MM and INCH units as needed
6. Click "Screenshot" to capture the current view

## Browser Support

Works on all modern browsers with WebGL support:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT License - See LICENSE file for details

## Performance

Optimized for large STL files:
- Efficient binary and ASCII STL parsing
- Hardware-accelerated 3D rendering via WebGL
- Minimal dependencies for fast load times
- Client-side only - no server required
