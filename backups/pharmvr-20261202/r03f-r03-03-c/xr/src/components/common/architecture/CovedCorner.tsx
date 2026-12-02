import React from 'react';
import { extend, type BufferGeometryNode } from '@react-three/fiber';
import * as THREE from 'three';

// Each intrinsic geometry belongs to its mesh's R3F lifecycle. Real removal,
// rather than React effect replay, owns disposal of this unshared resource.
class CorridorCoveGeometry extends THREE.ExtrudeGeometry {
  constructor(radius: number, length: number) {
    const shape = new THREE.Shape();
    // Preserve the legacy concave quarter-circle profile and centered extrusion.
    shape.moveTo(0, radius);
    shape.absarc(radius, radius, radius, Math.PI, Math.PI * 1.5, false);
    shape.lineTo(0, 0);
    shape.lineTo(0, radius);
    super(shape, { depth: length, bevelEnabled: false, curveSegments: 10 });
    this.translate(0, 0, -length / 2);
    this.computeVertexNormals();
  }
}

extend({ CorridorCoveGeometry });

declare module '@react-three/fiber' {
  interface ThreeElements {
    corridorCoveGeometry: BufferGeometryNode<CorridorCoveGeometry, typeof CorridorCoveGeometry>;
  }
}

export interface CovedCornerProps {
  length: number;
  radius: number;
  position: [number, number, number];
  rotationX?: number;
  rotationY?: number;
  rotationZ?: number;
  color: string;
}

/**
 * Komponen Coved Corner / Hospital Shape
 * Membuat lengkungan horizontal (quarter-round concave) di sudut pertemuan.
 */
export const CovedCorner: React.FC<CovedCornerProps> = ({
  length,
  radius,
  position,
  rotationX = 0,
  rotationY = 0,
  rotationZ = 0,
  color
}) => {
  return (
    <mesh position={position} rotation={[rotationX, rotationY, rotationZ]}>
      <corridorCoveGeometry args={[radius, length]} />
      <meshStandardMaterial color={color} roughness={0.82} metalness={0} />
    </mesh>
  );
};
