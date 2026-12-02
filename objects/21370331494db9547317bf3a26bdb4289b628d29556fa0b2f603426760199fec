/**
 * CovedCorner - standar sudut melengkung cleanroom CPOB/GMP.
 *
 * Visualnya mengikuti Production Corridor: profil concave quarter-round yang
 * diextrude sepanjang sisi ruangan. Komponen ini menjadi target resmi untuk
 * migrasi baru agar cove tidak dibuat manual per scene.
 */

import React, { useMemo } from 'react';
import * as THREE from 'three';

export type CovedCornerType = 'floor-wall' | 'wall-ceiling' | 'vertical-corner';

type CovedCornerProps = {
  /** Panjang fillet/cove dalam meter. */
  length: number;
  /** Radius kelengkungan dalam meter. Default ringan untuk WebXR. */
  radius?: number;
  /** Posisi pusat cove. */
  position: [number, number, number];
  /** Rotasi manual. Jika diisi, override orientasi dari type. */
  rotation?: [number, number, number];
  /** Jenis sudut cleanroom. */
  type: CovedCornerType;
  /** Warna cove. Default light grey cleanroom, senada Production Corridor. */
  color?: string;
  /** Segment profil curve. 8-10 cukup halus dan tetap ringan. */
  segments?: number;
};

const COVE_COLOR = '#e2e8f0';
const DEFAULT_RADIUS = 0.08;
const DEFAULT_SEGMENTS = 10;

const CovedCorner: React.FC<CovedCornerProps> = ({
  length,
  radius = DEFAULT_RADIUS,
  position,
  rotation,
  type,
  color = COVE_COLOR,
  segments = DEFAULT_SEGMENTS,
}) => {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();

    // Concave quarter-round profile based on the Production Corridor cove.
    shape.moveTo(0, radius);
    shape.absarc(radius, radius, radius, Math.PI, Math.PI * 1.5, false);
    shape.lineTo(0, 0);
    shape.lineTo(0, radius);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: length,
      bevelEnabled: false,
      curveSegments: segments,
    });

    geo.translate(0, 0, -length / 2);
    geo.computeVertexNormals();
    return geo;
  }, [length, radius, segments]);

  const finalRotation = rotation ?? getDefaultRotation(type);

  return (
    <mesh geometry={geometry} position={position} rotation={finalRotation}>
      <meshStandardMaterial color={color} roughness={0.82} metalness={0} />
    </mesh>
  );
};

function getDefaultRotation(type: CovedCornerType): [number, number, number] {
  switch (type) {
    case 'floor-wall':
      return [0, 0, 0];
    case 'wall-ceiling':
      return [Math.PI, 0, 0];
    case 'vertical-corner':
      return [0, 0, Math.PI / 2];
    default:
      return [0, 0, 0];
  }
}

export default CovedCorner;
