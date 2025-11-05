import * as THREE from 'three';

export class STLLoader {
  parse(data: ArrayBuffer): THREE.BufferGeometry {
    const isASCII = this.isASCII(data);
    return isASCII ? this.parseASCII(this.arrayBufferToString(data)) : this.parseBinary(data);
  }

  private isASCII(data: ArrayBuffer): boolean {
    const view = new DataView(data);
    const str = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3), view.getUint8(4));
    return str === 'solid';
  }

  private arrayBufferToString(buffer: ArrayBuffer): string {
    const uint8Array = new Uint8Array(buffer);
    let str = '';
    for (let i = 0; i < uint8Array.length; i++) {
      str += String.fromCharCode(uint8Array[i]);
    }
    return str;
  }

  private parseASCII(data: string): THREE.BufferGeometry {
    const vertices: number[] = [];
    const normals: number[] = [];

    const patternNormal = /normal\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)/g;
    const patternVertex = /vertex\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)/g;

    let currentNormal: number[] = [0, 0, 0];

    const normalMatches = [...data.matchAll(patternNormal)];
    const vertexMatches = [...data.matchAll(patternVertex)];

    let normalIndex = 0;
    let vertexCount = 0;

    for (const match of vertexMatches) {
      if (vertexCount % 3 === 0 && normalIndex < normalMatches.length) {
        const normalMatch = normalMatches[normalIndex];
        currentNormal = [
          parseFloat(normalMatch[1]),
          parseFloat(normalMatch[3]),
          parseFloat(normalMatch[5])
        ];
        normalIndex++;
      }

      vertices.push(
        parseFloat(match[1]),
        parseFloat(match[3]),
        parseFloat(match[5])
      );

      normals.push(currentNormal[0], currentNormal[1], currentNormal[2]);
      vertexCount++;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));

    return geometry;
  }

  private parseBinary(data: ArrayBuffer): THREE.BufferGeometry {
    const reader = new DataView(data);
    const faces = reader.getUint32(80, true);

    const vertices: number[] = [];
    const normals: number[] = [];

    let offset = 84;

    for (let face = 0; face < faces; face++) {
      const normalX = reader.getFloat32(offset, true);
      const normalY = reader.getFloat32(offset + 4, true);
      const normalZ = reader.getFloat32(offset + 8, true);
      offset += 12;

      for (let i = 0; i < 3; i++) {
        vertices.push(
          reader.getFloat32(offset, true),
          reader.getFloat32(offset + 4, true),
          reader.getFloat32(offset + 8, true)
        );
        normals.push(normalX, normalY, normalZ);
        offset += 12;
      }

      offset += 2; // attribute byte count
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));

    return geometry;
  }
}
