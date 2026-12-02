import { runtimeConfig } from '../../core/config/runtime';
import SceneActivityButton from '../shared/learning/SceneActivityButton';
import { isVerifiedCompletion, packingInspectionId } from '../../services/sceneEvidence';
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ContactShadows, Environment, PerspectiveCamera, RoundedBox, Sky, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';

import TeleportPoint from '../navigation/TeleportPoint';
import CleanroomDoor from '../cleanroom/CleanroomDoor';
import { useSecondaryPackingStore } from '../../stores/useSecondaryPackingStore';
import { sessionManager } from '../../services/SessionManager';
import SecondaryCartonerMachine from './SecondaryCartonerMachine';
import SecondaryPackingKnowledgeHotspots, {
  SECONDARY_PACKING_HOTSPOTS,
  type SecondaryPackingHotspot,
} from './SecondaryPackingKnowledgeHotspots';
import {
  StandardChecklistPanel,
  StandardExitCheckpointPanel,
  StandardReflectionPanel,
  StandardViraBriefingPanel,
  type ChecklistItem,
  type ExitCheckpointStatus,
} from '../shared/learning';
import { MobileSceneCompletionOverlay } from '../mobile/MobileSceneCompletionOverlay';

const ROOM = { width: 15, length: 14.5, height: 3.8 };
const DEFAULT_SPAWN: [number, number, number] = [-0.55, 1.72, 6.65];

const MAT = {
  floor: '#cfd6de',
  wall: '#f8fafc',
  wallBand: '#2f6f9f',
  stainless: '#b8c0c6',
  stainlessLight: '#d6dce2',
  darkTrim: '#4f5963',
  belt: '#1f2937',
  carton: '#eadfc9',
  leaflet: '#f7f7f2',
  cyan: '#38bdf8',
  accepted: '#d1fae5',
  reject: '#fecaca',
};

type Box2D = { minX: number; maxX: number; minZ: number; maxZ: number };

const ROOM_BOUNDS: Box2D = {
  minX: -ROOM.width / 2 + 0.35,
  maxX: ROOM.width / 2 - 0.35,
  minZ: -ROOM.length / 2 + 0.35,
  maxZ: ROOM.length / 2 - 0.35,
};

const OBSTACLES: Box2D[] = [
  { minX: -5.65, maxX: 5.45, minZ: -1.08, maxZ: 1.02 },
  { minX: -5.9, maxX: -4.35, minZ: 1.55, maxZ: 3.05 },
  { minX: 4.85, maxX: 6.25, minZ: 1.2, maxZ: 2.75 },
  { minX: 4.2, maxX: 6.55, minZ: 3.98, maxZ: 5.75 },
  { minX: -6.85, maxX: -5.45, minZ: 4.05, maxZ: 5.72 },
];

const STEP_ORDER = ['LOBBY', 'LINE_CLEARANCE', 'PRODUCTION', 'REJECT_ACTION', 'DOCUMENTATION', 'SUMMARY'] as const;

const stepAtLeast = (currentStep: string, targetStep: (typeof STEP_ORDER)[number]) =>
  STEP_ORDER.indexOf(currentStep as (typeof STEP_ORDER)[number]) >= STEP_ORDER.indexOf(targetStep);

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/secondary_packing/post';

function getPosttestUrl() {
  const baseUrl = String(MAIN_APP_BASE_URL || '').trim().replace(/\/$/, '');
  if (!baseUrl || baseUrl.includes('localhost:3000')) return null;
  return `${baseUrl}${POSTTEST_ROUTE_LABEL}`;
}

function openPosttest() {
  const url = getPosttestUrl();
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Secondary Packing. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureSecondaryPackingSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === 'secondary_packing') return true;
  return sessionManager.startSession('secondary_packing');
}

const SECONDARY_PACKING_REFLECTION_OPTIONS = [
  {
    key: 'A',
    label: 'Agar proses pengemasan terlihat lebih cepat tanpa perlu dokumentasi.',
  },
  {
    key: 'B',
    label: 'Untuk memastikan produk, leaflet, dan carton sesuai identitas batch, coding benar, berat sesuai, serta reject tercatat sehingga mencegah mix-up dan menjaga traceability.',
  },
  {
    key: 'C',
    label: 'Agar operator dapat melewati line clearance jika mesin sudah bersih.',
  },
  {
    key: 'D',
    label: 'Untuk mengganti fungsi QC karena semua pemeriksaan sudah dilakukan oleh mesin.',
  },
];

const inside = (x: number, z: number, box: Box2D) =>
  x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

const CollisionGuard: React.FC = () => {
  const lastSafe = useRef(new THREE.Vector3(...DEFAULT_SPAWN));

  useFrame(({ camera }) => {
    const hit = (x: number, z: number) => OBSTACLES.some((box) => inside(x, z, box));
    let nextX = THREE.MathUtils.clamp(camera.position.x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
    let nextZ = THREE.MathUtils.clamp(camera.position.z, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);

    if (hit(nextX, nextZ)) {
      const canKeepX = !hit(lastSafe.current.x, nextZ);
      const canKeepZ = !hit(nextX, lastSafe.current.z);
      if (canKeepX) nextX = lastSafe.current.x;
      else if (canKeepZ) nextZ = lastSafe.current.z;
      else {
        nextX = lastSafe.current.x;
        nextZ = lastSafe.current.z;
      }
    }

    camera.position.x = nextX;
    camera.position.z = nextZ;

    if (!hit(nextX, nextZ)) {
      lastSafe.current.set(nextX, camera.position.y, nextZ);
    }
  });

  return null;
};

const Label: React.FC<{
  text: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
}> = ({ text, position, rotation = [0, 0, 0], width = 0.66 }) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <planeGeometry args={[width, 0.12]} />
      <meshStandardMaterial color="#132238" transparent opacity={0.88} />
    </mesh>
    <Text position={[0, 0, 0.01]} fontSize={0.043} color="#ffffff" fontWeight="bold" maxWidth={width - 0.08} textAlign="center">
      {text}
    </Text>
  </group>
);

const CovedSeams: React.FC = () => (
  <group>
    {[
      [0, 0.075, -ROOM.length / 2 + 0.07, ROOM.width, 0.13, 0.13],
      [0, 0.075, ROOM.length / 2 - 0.07, ROOM.width, 0.13, 0.13],
      [-ROOM.width / 2 + 0.07, 0.075, 0, 0.13, 0.13, ROOM.length],
      [ROOM.width / 2 - 0.07, 0.075, 0, 0.13, 0.13, ROOM.length],
      [0, ROOM.height - 0.075, -ROOM.length / 2 + 0.07, ROOM.width, 0.13, 0.13],
      [0, ROOM.height - 0.075, ROOM.length / 2 - 0.07, ROOM.width, 0.13, 0.13],
      [-ROOM.width / 2 + 0.07, ROOM.height - 0.075, 0, 0.13, 0.13, ROOM.length],
      [ROOM.width / 2 - 0.07, ROOM.height - 0.075, 0, 0.13, 0.13, ROOM.length],
    ].map(([x, y, z, sx, sy, sz], index) => (
      <mesh key={`cove-${index}`} position={[x, y, z]}>
        <boxGeometry args={[sx, sy, sz]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.76} metalness={0.02} />
      </mesh>
    ))}
    {[
      [-ROOM.width / 2 + 0.07, ROOM.length / 2 - 0.07],
      [ROOM.width / 2 - 0.07, ROOM.length / 2 - 0.07],
      [-ROOM.width / 2 + 0.07, -ROOM.length / 2 + 0.07],
      [ROOM.width / 2 - 0.07, -ROOM.length / 2 + 0.07],
    ].map(([x, z]) => (
      <mesh key={`corner-${x}-${z}`} position={[x, ROOM.height / 2, z]}>
        <boxGeometry args={[0.14, ROOM.height, 0.14]} />
        <meshStandardMaterial color="#e7edf4" roughness={0.74} metalness={0.01} />
      </mesh>
    ))}
  </group>
);

const CleanroomShell: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[ROOM.width, ROOM.length]} />
      <meshStandardMaterial color={MAT.floor} roughness={0.86} metalness={0} />
    </mesh>

    <group position={[0, ROOM.height / 2, -ROOM.length / 2]}>
      <mesh>
        <boxGeometry args={[ROOM.width, ROOM.height, 0.08]} />
        <meshStandardMaterial color={MAT.wall} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.45, 0.045]}>
        <planeGeometry args={[ROOM.width, 0.055]} />
        <meshBasicMaterial color={MAT.wallBand} />
      </mesh>
    </group>

    <group position={[0, ROOM.height / 2, ROOM.length / 2]}>
      <mesh>
        <boxGeometry args={[ROOM.width, ROOM.height, 0.08]} />
        <meshStandardMaterial color={MAT.wall} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.45, -0.045]}>
        <planeGeometry args={[ROOM.width, 0.055]} />
        <meshBasicMaterial color={MAT.wallBand} />
      </mesh>
      <CleanroomDoor
        position={[-5.55, -ROOM.height / 2, -0.07]}
        rotation={[0, Math.PI, 0]}
        label="PERSONNEL ENTRY"
        subLabel="Secondary Packing"
        width={1.15}
        height={2.2}
        doorType="single"
        hasWindow
        hasHandle
        status="available"
      />
      <CleanroomDoor
        position={[5.55, -ROOM.height / 2, -0.07]}
        rotation={[0, Math.PI, 0]}
        label="MATERIAL EXIT"
        subLabel="To Warehouse"
        width={1.15}
        height={2.2}
        doorType="single"
        hasWindow
        hasHandle
        status="available"
      />
    </group>

    <group position={[-ROOM.width / 2, ROOM.height / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[ROOM.length, ROOM.height, 0.08]} />
        <meshStandardMaterial color={MAT.wall} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.45, 0.045]}>
        <planeGeometry args={[ROOM.length, 0.055]} />
        <meshBasicMaterial color={MAT.wallBand} />
      </mesh>
    </group>

    <group position={[ROOM.width / 2, ROOM.height / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[ROOM.length, ROOM.height, 0.08]} />
        <meshStandardMaterial color={MAT.wall} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.45, 0.045]}>
        <planeGeometry args={[ROOM.length, 0.055]} />
        <meshBasicMaterial color={MAT.wallBand} />
      </mesh>
    </group>

    <group position={[0, ROOM.height, 0]}>
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[ROOM.width + 0.12, 0.07, ROOM.length + 0.12]} />
        <meshStandardMaterial color="#eef2f7" roughness={0.72} metalness={0.02} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.length]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 15 }).map((_, i) => (
        <mesh key={`z-${i}`} position={[0, -0.01, -ROOM.length / 2 + i * (ROOM.length / 14)]}>
          <boxGeometry args={[ROOM.width, 0.012, 0.012]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={`x-${i}`} position={[-ROOM.width / 2 + i * (ROOM.width / 13), -0.012, 0]}>
          <boxGeometry args={[0.012, 0.012, ROOM.length]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
      ))}
      {[-4.8, -1.6, 1.6, 4.8].map((x) => (
        <mesh key={`led-${x}`} position={[x, -0.018, 1.9]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.05, 0.5]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.75} />
        </mesh>
      ))}
      {[-4.2, 0, 4.2].map((x) => (
        <group key={`hvac-${x}`} position={[x, -0.02, -3.65]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <planeGeometry args={[0.72, 0.72]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
          </mesh>
          {[-0.24, -0.08, 0.08, 0.24].map((sx) => (
            <mesh key={sx} position={[sx, 0, 0.01]}>
              <planeGeometry args={[0.018, 0.58]} />
              <meshBasicMaterial color="#94a3b8" />
            </mesh>
          ))}
        </group>
      ))}
    </group>

    <CovedSeams />

    <group position={[0, 2.65, -ROOM.length / 2 + 0.06]}>
      <mesh>
        <planeGeometry args={[3.25, 0.42]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <Text position={[0, 0.08, 0.01]} fontSize={0.105} color="#38bdf8" fontWeight="bold">
        SECONDARY PACKING ROOM
      </Text>
      <Text position={[0, -0.09, 0.01]} fontSize={0.056} color="#e2e8f0">
        PACKING SEKUNDER - GMP AREA
      </Text>
    </group>

    <group position={[-ROOM.width / 2 + 0.12, 1.35, -3.7]} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <planeGeometry args={[0.86, 0.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      <Text position={[0, 0.16, 0.01]} fontSize={0.045} color="#0f172a" fontWeight="bold">
        ROOM STATUS
      </Text>
      <Text position={[0, 0.055, 0.01]} fontSize={0.032} color="#166534">
        CLEANED | LINE CLEARED
      </Text>
      <Text position={[0, -0.045, 0.01]} fontSize={0.032} color="#166534">
        READY
      </Text>
      <Text position={[0, -0.145, 0.01]} fontSize={0.03} color="#1d4ed8">
        22.4 C / 45% RH | +15 Pa
      </Text>
    </group>
  </group>
);

const MaterialFlowCues: React.FC = () => {
  const cues: Array<{ x: number; z: number; text: string; color: string; width: number }> = [
    { x: -4.95, z: 1.38, text: 'BLISTER IN', color: '#dbeafe', width: 0.78 },
    { x: -2.2, z: 1.38, text: 'LEAFLET', color: '#fef9c3', width: 0.66 },
    { x: -1.08, z: 1.38, text: 'CARTON', color: '#f1eadc', width: 0.62 },
    { x: 1.15, z: 1.38, text: 'INSERT', color: '#e0f2fe', width: 0.62 },
    { x: 2.8, z: 1.38, text: 'CODE / WEIGH', color: '#dcfce7', width: 0.9 },
    { x: 5.3, z: 2.03, text: 'FG / REJECT', color: '#fde68a', width: 0.86 },
  ];

  return (
    <group>
      {cues.map((cue, index) => (
        <group key={cue.text} position={[cue.x, 0.032, cue.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <planeGeometry args={[cue.width, 0.2]} />
            <meshStandardMaterial color={cue.color} transparent opacity={0.54} roughness={0.8} depthWrite={false} />
          </mesh>
          <Text position={[0, 0, 0.006]} fontSize={0.055} color="#334155" fontWeight="bold" maxWidth={cue.width - 0.08} textAlign="center">
            {cue.text}
          </Text>
          {index < cues.length - 1 && (
            <mesh position={[cue.width / 2 + 0.18, 0, 0.004]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.07, 0.18, 3]} />
              <meshStandardMaterial color="#64748b" transparent opacity={0.52} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

const ConveyorProduct: React.FC<{ x: number; kind: 'blister' | 'carton'; reject?: boolean }> = ({ x, kind, reject }) => (
  <group position={[x, 0.72, 0]}>
    {kind === 'blister' ? (
      <group>
        <mesh>
          <boxGeometry args={[0.28, 0.018, 0.18]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.8} roughness={0.45} />
        </mesh>
        {[-0.09, 0, 0.09].map((px) => (
          <mesh key={px} position={[px, 0.022, 0]} scale={[1, 0.35, 1]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#fca5a5" roughness={0.7} />
          </mesh>
        ))}
      </group>
    ) : (
      <group>
        <mesh>
          <boxGeometry args={[0.32, 0.16, 0.22]} />
          <meshStandardMaterial color={reject ? '#fecaca' : MAT.carton} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.01, 0.112]}>
          <planeGeometry args={[0.22, 0.08]} />
          <meshBasicMaterial color={reject ? '#ef4444' : '#ffffff'} />
        </mesh>
      </group>
    )}
  </group>
);

const CartonSample: React.FC<{
  position?: [number, number, number];
  label?: string;
  color?: string;
  damaged?: boolean;
}> = ({ position = [0, 0, 0], label = 'OK', color = MAT.carton, damaged = false }) => (
  <group position={position}>
    <mesh rotation={damaged ? [0.06, 0, -0.08] : [0, 0, 0]}>
      <boxGeometry args={[0.28, damaged ? 0.115 : 0.13, 0.19]} />
      <meshStandardMaterial color={color} roughness={0.82} />
    </mesh>
    <mesh position={[0, 0.018, 0.098]}>
      <planeGeometry args={[0.18, 0.06]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
    <Text position={[0, 0.018, 0.103]} fontSize={0.015} color={damaged ? '#dc2626' : '#0f172a'} fontWeight="bold" maxWidth={0.17} textAlign="center">
      {label}
    </Text>
  </group>
);

const IpcOutputBench: React.FC = () => (
  <group position={[3.15, 0.74, 3.35]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[1.9, 0.08, 1.02]} />
      <meshStandardMaterial color={MAT.stainless} roughness={0.52} metalness={0.42} />
    </mesh>
    <mesh position={[0, -0.32, 0]}>
      <boxGeometry args={[1.7, 0.58, 0.84]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.62} metalness={0.28} />
    </mesh>
    <group position={[-0.58, 0.09, -0.22]}>
      <mesh>
        <boxGeometry args={[0.48, 0.035, 0.32]} />
        <meshStandardMaterial color="#d1fae5" roughness={0.68} />
      </mesh>
      <CartonSample position={[-0.12, 0.07, 0]} label="ACCEPT" />
      <CartonSample position={[0.12, 0.08, 0.02]} label="OK" />
      <Label text="ACCEPTED SAMPLE" position={[0, 0.19, 0.2]} width={0.68} />
    </group>
    <group position={[0.04, 0.09, -0.22]}>
      <mesh>
        <boxGeometry args={[0.48, 0.035, 0.32]} />
        <meshStandardMaterial color="#fee2e2" roughness={0.68} />
      </mesh>
      <CartonSample position={[-0.1, 0.07, 0]} label="REJECT" color="#fecaca" damaged />
      <CartonSample position={[0.13, 0.07, 0.02]} label="BAD" color="#fecaca" damaged />
      <Label text="REJECT SAMPLE" position={[0, 0.19, 0.2]} width={0.62} />
    </group>
    <group position={[0.65, 0.09, -0.22]}>
      <mesh>
        <boxGeometry args={[0.46, 0.035, 0.32]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.68} />
      </mesh>
      <CartonSample position={[0, 0.075, 0]} label="PACK-001" />
      <Label text="FINISHED CARTON" position={[0, 0.19, 0.2]} width={0.68} />
    </group>

    <group position={[-0.58, 0.52, 0.28]}>
      <mesh position={[0, -0.26, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.52, 12]} />
        <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.55} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.62, 0.07, 0.18]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.28} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <planeGeometry args={[0.52, 0.12]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.4} roughness={0.36} />
      </mesh>
    </group>
    <group position={[0.25, 0.16, 0.26]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.07, 0.094, 28]} />
        <meshStandardMaterial color="#111827" roughness={0.45} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.068, 28]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.25} depthWrite={false} />
      </mesh>
      <mesh position={[0.11, -0.02, 0.11]} rotation={[0.72, 0, -0.55]}>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 10]} />
        <meshStandardMaterial color="#111827" roughness={0.45} />
      </mesh>
    </group>
    {[
      ['WEIGHT OK', -0.32, 0.24],
      ['CODE OK', 0.08, 0.24],
      ['CARTON / LEAFLET', 0.55, 0.24],
    ].map(([text, x, z]) => (
      <group key={text} position={[Number(x), 0.12, Number(z)]}>
        <mesh>
          <boxGeometry args={[0.32, 0.012, 0.22]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.74} />
        </mesh>
        <Text position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.018} color="#0f172a" fontWeight="bold" maxWidth={0.28} textAlign="center">
          {text}
        </Text>
      </group>
    ))}
    <Label text="IPC SAMPLE / PACK-001 / IN PROCESS CHECK" position={[0, 0.48, 0.56]} width={1.42} />
  </group>
);

const DefectLibraryStation: React.FC = () => {
  const defects = [
    'NO LEAFLET',
    'WRONG LEAFLET',
    'WRONG CARTON',
    'BAD CODE',
    'OPEN CARTON',
    'DAMAGED',
    'MISSING BLISTER',
    'COUNT',
    'OVERPRINT',
    'TAMPER',
  ];

  return (
    <group position={[0.72, 1.46, 3.18]}>
      <mesh position={[0, 0, -0.018]}>
        <boxGeometry args={[1.86, 0.78, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.68} metalness={0.16} />
      </mesh>
      <mesh>
        <planeGeometry args={[1.72, 0.64]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.66} />
      </mesh>
      <Text position={[0, 0.27, 0.012]} fontSize={0.032} color="#0f172a" fontWeight="bold">
        PACKAGING DEFECT SAMPLES
      </Text>
      {defects.map((defect, index) => {
        const col = index % 5;
        const row = Math.floor(index / 5);
        const x = -0.68 + col * 0.34;
        const y = 0.1 - row * 0.28;
        return (
          <group key={defect} position={[x, y, 0.014]}>
            <mesh>
              <boxGeometry args={[0.23, 0.09, 0.028]} />
              <meshStandardMaterial color={index % 2 ? '#fee2e2' : '#f1eadc'} roughness={0.8} />
            </mesh>
            <mesh position={[0.08, 0.016, 0.017]}>
              <planeGeometry args={[0.095, 0.035]} />
              <meshBasicMaterial color={defect === 'BAD CODE' || defect === 'OVERPRINT' ? '#ef4444' : '#ffffff'} />
            </mesh>
            {defect === 'OPEN CARTON' && (
              <mesh position={[-0.08, 0.065, 0.014]} rotation={[0.55, 0, 0]}>
                <boxGeometry args={[0.16, 0.012, 0.08]} />
                <meshStandardMaterial color="#e8d8b8" roughness={0.8} />
              </mesh>
            )}
            {defect === 'DAMAGED' && (
              <mesh position={[-0.06, 0.02, 0.018]} rotation={[0, 0, -0.4]}>
                <boxGeometry args={[0.1, 0.012, 0.03]} />
                <meshBasicMaterial color="#dc2626" />
              </mesh>
            )}
            <Text position={[0, -0.069, 0.018]} fontSize={0.016} color="#0f172a" fontWeight="bold" maxWidth={0.28} textAlign="center">
              {defect}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

const BmrBprDesk: React.FC = () => (
  <group position={[4.35, 0.74, 3.25]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[1.3, 0.08, 0.72]} />
      <meshStandardMaterial color={MAT.stainless} roughness={0.54} metalness={0.4} />
    </mesh>
    <mesh position={[0, -0.32, 0]}>
      <boxGeometry args={[1.14, 0.58, 0.58]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.62} metalness={0.26} />
    </mesh>
    <group position={[-0.34, 0.09, -0.04]} rotation={[0, 0.08, 0]}>
      <mesh>
        <boxGeometry args={[0.38, 0.02, 0.52]} />
        <meshStandardMaterial color="#fefce8" roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.026, -0.21]}>
        <boxGeometry args={[0.2, 0.04, 0.04]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} metalness={0.35} />
      </mesh>
      {['Line clearance', 'Carton verified', 'Leaflet verified', 'Code checked', 'Reject reconciled', 'Material balance', 'BMR/BPR completed'].map((line, index) => (
        <Text key={line} position={[-0.16, 0.033, -0.13 + index * 0.055]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.015} color={index < 5 ? '#166534' : '#92400e'} anchorX="left">
          {line}
        </Text>
      ))}
    </group>
    <group position={[0.25, 0.08, -0.08]}>
      <mesh>
        <boxGeometry args={[0.32, 0.04, 0.46]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.78} />
      </mesh>
      <Text position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.026} color="#1d4ed8" fontWeight="bold" maxWidth={0.28} textAlign="center">
        SOP
        {'\n'}PACKING
      </Text>
    </group>
    <mesh position={[0.48, 0.13, 0.16]} rotation={[Math.PI / 2, 0.2, 0.7]}>
      <cylinderGeometry args={[0.012, 0.012, 0.34, 10]} />
      <meshStandardMaterial color="#111827" roughness={0.48} />
    </mesh>
    <Label text="BMR / BPR PACK-001 BLST-001 VERIFIED" position={[0, 0.48, 0.4]} width={1.12} />
  </group>
);

const Station: React.FC<{
  x: number;
  label: string;
  width?: number;
  children?: React.ReactNode;
  guard?: boolean;
}> = ({ x, label, width = 1.0, children, guard = false }) => (
  <group position={[x, 0.95, 0]}>
    <RoundedBox args={[width, 0.62, 0.86]} radius={0.035} smoothness={4} castShadow receiveShadow>
      <meshStandardMaterial color={MAT.stainless} roughness={0.58} metalness={0.38} />
    </RoundedBox>
    <mesh position={[0, 0.34, 0]}>
      <boxGeometry args={[width, 0.04, 0.9]} />
      <meshStandardMaterial color={MAT.darkTrim} roughness={0.55} metalness={0.35} />
    </mesh>
    {guard && (
      <mesh position={[0, 0.58, 0.42]} renderOrder={60}>
        <planeGeometry args={[width - 0.08, 0.58]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    )}
    <Label text={label} position={[0, 0.72, 0.47]} width={Math.max(0.64, width * 0.72)} />
    {children}
  </group>
);

const SecondaryPackingLine: React.FC = () => {
  const { status, trainingMode, currentStep } = useSecondaryPackingStore();
  const flowRef = useRef<THREE.Group>(null);
  const pusherRef = useRef<THREE.Group>(null);
  const cutterRef = useRef<THREE.Group>(null);
  const running = status === 'RUNNING' || trainingMode === 'ACTIVE' || currentStep === 'PRODUCTION';

  useFrame((state, delta) => {
    if (!running) return;
    if (flowRef.current) {
      flowRef.current.children.forEach((child) => {
        child.position.x += delta * 0.55;
        if (child.position.x > 5.2) child.position.x = -5.2;
      });
    }
    if (pusherRef.current) pusherRef.current.position.z = -0.24 + Math.sin(state.clock.elapsedTime * 2.3) * 0.16;
    if (cutterRef.current) cutterRef.current.position.y = 0.28 + Math.max(0, Math.sin(state.clock.elapsedTime * 2.8)) * 0.12;
  });

  return (
    <group position={[0, 0, -0.6]}>
      <mesh position={[0, 0.62, 0]} receiveShadow>
        <boxGeometry args={[10.6, 0.08, 0.56]} />
        <meshStandardMaterial color={MAT.belt} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.69, 0.31]}>
        <boxGeometry args={[10.8, 0.08, 0.04]} />
        <meshStandardMaterial color={MAT.stainlessLight} roughness={0.44} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.69, -0.31]}>
        <boxGeometry args={[10.8, 0.08, 0.04]} />
        <meshStandardMaterial color={MAT.stainlessLight} roughness={0.44} metalness={0.42} />
      </mesh>

      <Station x={-4.65} label="BLISTER INFEED" width={1.1}>
        <mesh position={[-0.2, 0.6, 0]}>
          <boxGeometry args={[0.54, 0.08, 0.34]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.46} roughness={0.25} />
        </mesh>
      </Station>

      <Station x={-3.35} label="INSPECTION" width={0.95}>
        <mesh position={[0, 0.68, 0]}>
          <boxGeometry args={[0.52, 0.04, 0.36]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.75} />
        </mesh>
      </Station>

      <Station x={-2.05} label="LEAFLET" width={0.9}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[0, 0.55 + i * 0.015, -0.18]}>
            <boxGeometry args={[0.35, 0.008, 0.22]} />
            <meshStandardMaterial color={MAT.leaflet} roughness={0.8} />
          </mesh>
        ))}
      </Station>

      <Station x={-0.85} label="CARTON FEED" width={0.95}>
        {Array.from({ length: 11 }).map((_, i) => (
          <mesh key={i} position={[0.08, 0.55 + i * 0.012, -0.18]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.36, 0.008, 0.23]} />
            <meshStandardMaterial color={MAT.carton} roughness={0.72} />
          </mesh>
        ))}
      </Station>

      <Station x={0.45} label="CARTONING" width={1.25} guard>
        <group ref={pusherRef} position={[-0.25, 0.62, -0.22]}>
          <mesh>
            <boxGeometry args={[0.42, 0.08, 0.08]} />
            <meshStandardMaterial color={MAT.darkTrim} roughness={0.55} />
          </mesh>
        </group>
      </Station>

      <Station x={1.8} label="CODING" width={0.95}>
        <mesh position={[0, 0.64, 0.18]}>
          <boxGeometry args={[0.16, 0.32, 0.16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.42, 0.13]}>
          <cylinderGeometry args={[0.018, 0.018, 0.08, 12]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </Station>

      <Station x={3.0} label="CHECKWEIGHER" width={1.1}>
        <mesh position={[0, 0.54, 0]}>
          <boxGeometry args={[0.64, 0.04, 0.42]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.5} metalness={0.25} />
        </mesh>
        <group position={[0.15, 0.82, 0.38]}>
          <mesh>
            <planeGeometry args={[0.42, 0.18]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <Text position={[0, 0, 0.01]} fontSize={0.04} color="#86efac" fontWeight="bold">
            248.3 g
          </Text>
        </group>
      </Station>

      <Station x={4.25} label="TUCK / SEAL" width={1.0}>
        <group ref={cutterRef} position={[0, 0.34, 0]}>
          <mesh>
            <boxGeometry args={[0.58, 0.1, 0.42]} />
            <meshStandardMaterial color={MAT.darkTrim} roughness={0.48} metalness={0.35} />
          </mesh>
        </group>
      </Station>

      <group ref={flowRef}>
        {Array.from({ length: 10 }).map((_, i) => (
          <ConveyorProduct key={i} x={-4.95 + i * 0.95} kind={i < 3 ? 'blister' : 'carton'} reject={i === 7} />
        ))}
      </group>

      <group position={[5.55, 0.48, 1.3]}>
        <mesh>
          <boxGeometry args={[1.0, 0.55, 0.72]} />
          <meshStandardMaterial color={MAT.accepted} roughness={0.7} />
        </mesh>
        <Label text="ACCEPTED" position={[0, 0.4, 0.38]} width={0.62} />
      </group>

      <group position={[5.55, 0.48, -1.2]}>
        <mesh>
          <boxGeometry args={[0.86, 0.5, 0.65]} />
          <meshStandardMaterial color={MAT.reject} roughness={0.7} />
        </mesh>
        <Label text="REJECT" position={[0, 0.36, 0.34]} width={0.5} />
      </group>

      <group position={[2.15, 1.55, 0.9]} rotation={[0, -0.18, 0]}>
        <mesh>
          <planeGeometry args={[0.92, 0.56]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0.19, 0.01]} fontSize={0.05} color={MAT.cyan} fontWeight="bold">
          PACKING HMI
        </Text>
        <Text position={[-0.38, 0.06, 0.01]} fontSize={0.032} color="#ffffff" anchorX="left">
          Status: {status}
        </Text>
        <Text position={[-0.38, -0.04, 0.01]} fontSize={0.032} color="#ffffff" anchorX="left">
          Speed: 60 cpm
        </Text>
        <Text position={[-0.38, -0.14, 0.01]} fontSize={0.032} color="#86efac" anchorX="left">
          Count: 00125
        </Text>
      </group>

      <group position={[0, 1.9, -0.72]}>
        <mesh>
          <cylinderGeometry args={[0.018, 0.018, 0.58, 12]} />
          <meshStandardMaterial color={MAT.darkTrim} />
        </mesh>
        {[
          ['#ef4444', 0.28],
          ['#facc15', 0.13],
          ['#22c55e', -0.02],
        ].map(([color, y]) => (
          <mesh key={color} position={[0, Number(y), 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.1, 16]} />
            <meshStandardMaterial color={color as string} emissive={color as string} emissiveIntensity={color === '#22c55e' ? 0.8 : 0.18} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const MachineNameplate: React.FC<{ text: string; position: [number, number, number]; width?: number }> = ({ text, position, width = 0.58 }) => (
  <group position={position}>
    <mesh>
      <planeGeometry args={[width, 0.09]} />
      <meshStandardMaterial color="#132238" transparent opacity={0.9} />
    </mesh>
    <Text position={[0, 0, 0.01]} fontSize={0.027} color="#ffffff" fontWeight="bold" maxWidth={width - 0.06} textAlign="center">
      {text}
    </Text>
  </group>
);

const AccessDoorRow: React.FC = () => (
  <group position={[0, 0.45, 0.635]}>
    {Array.from({ length: 8 }).map((_, i) => {
      const x = -4.15 + i * 1.18;
      return (
        <group key={i} position={[x, 0, 0]}>
          <RoundedBox args={[0.98, 0.56, 0.026]} radius={0.018} smoothness={3}>
            <meshStandardMaterial color="#c1c9cf" roughness={0.58} metalness={0.4} />
          </RoundedBox>
          <mesh position={[0.39, 0, 0.02]}>
            <boxGeometry args={[0.025, 0.22, 0.025]} />
            <meshStandardMaterial color={MAT.darkTrim} roughness={0.5} metalness={0.45} />
          </mesh>
        </group>
      );
    })}
  </group>
);

const FlatCartonBlank: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <boxGeometry args={[0.34, 0.006, 0.2]} />
      <meshStandardMaterial color={MAT.carton} roughness={0.82} metalness={0} />
    </mesh>
    {[-0.11, 0, 0.11].map((x) => (
      <mesh key={x} position={[x, 0.004, 0]}>
        <boxGeometry args={[0.004, 0.004, 0.2]} />
        <meshBasicMaterial color="#c2aa82" />
      </mesh>
    ))}
  </group>
);

const OpenCarton: React.FC<{ position: [number, number, number]; reject?: boolean }> = ({ position, reject = false }) => (
  <group position={position}>
    <mesh>
      <boxGeometry args={[0.34, 0.16, 0.2]} />
      <meshStandardMaterial color={reject ? '#fecaca' : MAT.carton} roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.095, -0.08]} rotation={[0.55, 0, 0]}>
      <boxGeometry args={[0.34, 0.012, 0.14]} />
      <meshStandardMaterial color={MAT.carton} roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.095, 0.08]} rotation={[-0.55, 0, 0]}>
      <boxGeometry args={[0.34, 0.012, 0.14]} />
      <meshStandardMaterial color={MAT.carton} roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.02, 0.102]}>
      <planeGeometry args={[0.22, 0.08]} />
      <meshBasicMaterial color={reject ? '#ef4444' : '#ffffff'} />
    </mesh>
  </group>
);

const BlisterCard: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh>
      <boxGeometry args={[0.28, 0.012, 0.17]} />
      <meshStandardMaterial color="#dbeafe" transparent opacity={0.72} roughness={0.4} />
    </mesh>
    {[-0.09, 0, 0.09].map((x) => (
      <mesh key={x} position={[x, 0.018, 0]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[0.026, 10, 10]} />
        <meshStandardMaterial color="#fca5a5" roughness={0.72} />
      </mesh>
    ))}
  </group>
);

const GuardPanel: React.FC<{ x: number; width: number }> = ({ x, width }) => (
  <group position={[x, 1.48, 0.39]}>
    <mesh position={[0, 0.46, 0]}>
      <boxGeometry args={[width, 0.025, 0.025]} />
      <meshStandardMaterial color={MAT.darkTrim} roughness={0.55} metalness={0.35} />
    </mesh>
    {[-width / 2, width / 2].map((px) => (
      <mesh key={px} position={[px, 0, 0]}>
        <boxGeometry args={[0.025, 0.92, 0.025]} />
        <meshStandardMaterial color={MAT.darkTrim} roughness={0.55} metalness={0.35} />
      </mesh>
    ))}
    <mesh position={[0, 0, 0.005]} renderOrder={50}>
      <planeGeometry args={[width - 0.05, 0.86]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.09} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

const RealisticCartoningLine: React.FC = () => {
  const { status, trainingMode, currentStep, setStatus } = useSecondaryPackingStore();
  const running = status === 'RUNNING' || trainingMode === 'ACTIVE' || currentStep === 'PRODUCTION';
  const productRef = useRef<THREE.Group>(null);
  const pusherRef = useRef<THREE.Group>(null);
  const openerRef = useRef<THREE.Group>(null);
  const tuckRef = useRef<THREE.Group>(null);
  const codingRef = useRef<THREE.Group>(null);
  const beltRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!running) return;
    const cycle = state.clock.elapsedTime;
    if (productRef.current) {
      productRef.current.children.forEach((child) => {
        child.position.x += delta * 0.62;
        if (child.position.x > 5.05) {
          child.position.x = -5.15;
          child.position.z = 0;
        }
        if (child.userData.reject && child.position.x > 3.35) {
          child.position.z = THREE.MathUtils.lerp(child.position.z, -1.08, delta * 1.6);
        }
      });
    }
    if (pusherRef.current) pusherRef.current.position.z = -0.34 + Math.max(0, Math.sin(cycle * 2.4)) * 0.34;
    if (openerRef.current) openerRef.current.rotation.z = Math.sin(cycle * 1.8) * 0.2;
    if (tuckRef.current) tuckRef.current.rotation.z = Math.sin(cycle * 2.8) * 0.35;
    if (codingRef.current) codingRef.current.position.y = 0.92 - Math.max(0, Math.sin(cycle * 3.1)) * 0.08;
    if (beltRef.current) beltRef.current.position.x = (cycle * 0.08) % 0.18;
  });

  return (
    <group position={[0, 0, -0.55]}>
      {/* One integrated horizontal cartoner base */}
      <RoundedBox args={[10.9, 0.82, 1.32]} radius={0.06} smoothness={6} position={[-0.1, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={MAT.stainless} roughness={0.62} metalness={0.4} />
      </RoundedBox>
      <AccessDoorRow />
      <mesh position={[-0.1, 0.93, 0]}>
        <boxGeometry args={[11.05, 0.08, 1.38]} />
        <meshStandardMaterial color={MAT.darkTrim} roughness={0.55} metalness={0.35} />
      </mesh>

      {/* Main conveyor with visible moving product path */}
      <mesh position={[-0.05, 1.02, 0]}>
        <boxGeometry args={[10.4, 0.07, 0.48]} />
        <meshStandardMaterial color="#2f3942" roughness={0.74} metalness={0.1} />
      </mesh>
      <group ref={beltRef}>
        {Array.from({ length: 22 }).map((_, i) => (
          <mesh key={i} position={[-5.15 + i * 0.5, 1.061, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.22, 0.42]} />
            <meshBasicMaterial color="#1f2937" transparent opacity={0.32} />
          </mesh>
        ))}
      </group>
      <mesh position={[-0.05, 1.12, 0.29]}>
        <boxGeometry args={[10.5, 0.08, 0.035]} />
        <meshStandardMaterial color={MAT.stainlessLight} roughness={0.48} metalness={0.42} />
      </mesh>
      <mesh position={[-0.05, 1.12, -0.29]}>
        <boxGeometry args={[10.5, 0.08, 0.035]} />
        <meshStandardMaterial color={MAT.stainlessLight} roughness={0.48} metalness={0.42} />
      </mesh>

      {/* Guard sections over critical process */}
      <GuardPanel x={-0.6} width={3.5} />
      <GuardPanel x={2.75} width={3.2} />

      {/* 1. Blister infeed */}
      <group position={[-4.85, 1.24, 0]}>
        <mesh position={[-0.2, 0.04, 0]}>
          <boxGeometry args={[0.78, 0.08, 0.44]} />
          <meshStandardMaterial color="#e0f2fe" transparent opacity={0.52} roughness={0.32} />
        </mesh>
        {[-0.2, 0.05, 0.3].map((x) => <BlisterCard key={x} position={[x, 0.1, 0]} />)}
        <MachineNameplate text="BLISTER INFEED" position={[0, 0.48, 0.46]} width={0.75} />
      </group>

      {/* 2. Visual inspection / IPC camera */}
      <group position={[-3.5, 1.24, 0]}>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.64, 0.04, 0.38]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.75} />
        </mesh>
        <mesh position={[0, 0.55, 0.18]}>
          <boxGeometry args={[0.06, 0.56, 0.06]} />
          <meshStandardMaterial color={MAT.darkTrim} />
        </mesh>
        <mesh position={[0, 0.3, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.055, 0.12, 16]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <MachineNameplate text="INSPECTION" position={[0, 0.68, 0.46]} />
      </group>

      {/* 3. Leaflet feeder */}
      <group position={[-2.25, 1.24, -0.12]}>
        <mesh position={[0, 0.34, -0.08]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[0.46, 0.08, 0.8]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.55} />
        </mesh>
        {Array.from({ length: 11 }).map((_, i) => (
          <mesh key={i} position={[0, 0.24 + i * 0.017, -0.09]} rotation={[0.42, 0, 0]}>
            <boxGeometry args={[0.4, 0.004, 0.25]} />
            <meshStandardMaterial color={MAT.leaflet} roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[0, 0.1, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.42, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.55} />
        </mesh>
        <MachineNameplate text="LEAFLET" position={[0, 0.82, 0.49]} width={0.5} />
      </group>

      {/* 4. Carton magazine */}
      <group position={[-1.1, 1.24, -0.12]}>
        <group position={[0, 0.35, -0.06]} rotation={[0.48, 0, 0]}>
          <mesh position={[0.24, 0, 0]}>
            <boxGeometry args={[0.025, 0.95, 0.04]} />
            <meshStandardMaterial color={MAT.darkTrim} />
          </mesh>
          <mesh position={[-0.24, 0, 0]}>
            <boxGeometry args={[0.025, 0.95, 0.04]} />
            <meshStandardMaterial color={MAT.darkTrim} />
          </mesh>
          {Array.from({ length: 14 }).map((_, i) => (
            <FlatCartonBlank key={i} position={[0, -0.38 + i * 0.015, 0.07]} />
          ))}
        </group>
        <MachineNameplate text="CARTON FEED" position={[0, 0.88, 0.49]} width={0.65} />
      </group>

      {/* 5. Carton opening / erector */}
      <group position={[0.05, 1.24, 0]}>
        <group ref={openerRef}>
          <mesh position={[-0.08, 0.28, 0.16]}>
            <cylinderGeometry args={[0.028, 0.028, 0.28, 12]} />
            <meshStandardMaterial color={MAT.darkTrim} />
          </mesh>
          {[-0.06, 0.06].map((x) => (
            <mesh key={x} position={[x, 0.11, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 0.025, 12]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
          ))}
        </group>
        <OpenCarton position={[0.16, 0.08, 0]} />
        <MachineNameplate text="CARTON OPENING" position={[0, 0.7, 0.49]} width={0.82} />
      </group>

      {/* 6. Product insertion pusher */}
      <group position={[1.1, 1.24, 0]}>
        <group ref={pusherRef} position={[-0.2, 0.1, -0.34]}>
          <mesh>
            <boxGeometry args={[0.54, 0.08, 0.08]} />
            <meshStandardMaterial color={MAT.darkTrim} roughness={0.55} />
          </mesh>
          <mesh position={[0.34, 0, 0]}>
            <boxGeometry args={[0.14, 0.05, 0.38]} />
            <meshStandardMaterial color={MAT.stainlessLight} roughness={0.48} metalness={0.4} />
          </mesh>
        </group>
        <BlisterCard position={[-0.18, 0.11, -0.08]} />
        <MachineNameplate text="INSERTION" position={[0, 0.7, 0.49]} />
      </group>

      {/* 7. Coding / batch printing */}
      <group position={[2.15, 1.24, 0]}>
        <group ref={codingRef} position={[0, 0.92, 0.1]}>
          <mesh>
            <boxGeometry args={[0.22, 0.24, 0.18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.16, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.08, 10]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </group>
        <MachineNameplate text="CODING" position={[0, 0.7, 0.49]} width={0.5} />
      </group>

      {/* 8. Checkweigher */}
      <group position={[3.25, 1.24, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.74, 0.055, 0.43]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.54} metalness={0.25} />
        </mesh>
        <group position={[0.18, 0.38, 0.35]} rotation={[-0.18, 0, 0]}>
          <mesh>
            <planeGeometry args={[0.42, 0.2]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <Text position={[0, 0.02, 0.01]} fontSize={0.04} color="#86efac" fontWeight="bold">
            {running ? '248.4 g' : '248.3 g'}
          </Text>
        </group>
        <mesh position={[0.36, 0.16, -0.42]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.08, 0.24, 0.42]} />
          <meshStandardMaterial color="#ef4444" roughness={0.55} />
        </mesh>
        <MachineNameplate text="CHECKWEIGHER" position={[0, 0.7, 0.49]} width={0.72} />
      </group>

      {/* 9. Tuck / seal */}
      <group position={[4.35, 1.24, 0]}>
        <group ref={tuckRef} position={[0, 0.18, 0]}>
          <mesh position={[-0.18, 0, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.08, 0.42, 0.08]} />
            <meshStandardMaterial color={MAT.darkTrim} />
          </mesh>
          <mesh position={[0.18, 0, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.08, 0.42, 0.08]} />
            <meshStandardMaterial color={MAT.darkTrim} />
          </mesh>
        </group>
        <MachineNameplate text="TUCK / SEAL" position={[0, 0.7, 0.49]} width={0.62} />
      </group>

      {/* Product stream */}
      <group ref={productRef}>
        {Array.from({ length: 10 }).map((_, i) => {
          const reject = i === 7;
          return (
            <group key={i} position={[-5.0 + i * 0.9, 0, 0]} userData={{ reject }}>
              {i < 3 ? <BlisterCard position={[0, 1.1, 0]} /> : <OpenCarton position={[0, 1.12, 0]} reject={reject} />}
            </group>
          );
        })}
      </group>

      {/* Output areas */}
      <group position={[5.55, 0.55, 1.28]}>
        <mesh>
          <boxGeometry args={[1.1, 0.62, 0.76]} />
          <meshStandardMaterial color={MAT.accepted} roughness={0.72} />
        </mesh>
        <MachineNameplate text="ACCEPTED" position={[0, 0.48, 0.4]} width={0.6} />
        {[[-0.22, 0.34, 0.02], [0.08, 0.43, -0.05], [0.25, 0.52, 0.1]].map((p, i) => (
          <OpenCarton key={i} position={p as [number, number, number]} />
        ))}
      </group>

      <group position={[5.5, 0.48, -1.1]}>
        <mesh>
          <boxGeometry args={[0.86, 0.54, 0.7]} />
          <meshStandardMaterial color="#f4b4b4" roughness={0.76} />
        </mesh>
        <MachineNameplate text="REJECT" position={[0, 0.42, 0.38]} width={0.5} />
      </group>

      {/* HMI mounted on line */}
      <group position={[2.15, 1.8, 0.9]} rotation={[0, -0.16, 0]}>
        <mesh position={[-0.35, -0.28, -0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.7, 12]} />
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.5} />
        </mesh>
        <RoundedBox args={[1.05, 0.68, 0.08]} radius={0.035} smoothness={4}>
          <meshStandardMaterial color={MAT.darkTrim} roughness={0.48} metalness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.03, 0.045]}>
          <planeGeometry args={[0.92, 0.46]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0.23, 0.055]} fontSize={0.048} color={MAT.cyan} fontWeight="bold">
          CARTONER HMI
        </Text>
        <Text position={[-0.39, 0.12, 0.055]} fontSize={0.03} color="#ffffff" anchorX="left">
          Status: {status}
        </Text>
        <Text position={[-0.39, 0.03, 0.055]} fontSize={0.03} color="#ffffff" anchorX="left">
          Speed: 60 cpm
        </Text>
        <Text position={[-0.39, -0.06, 0.055]} fontSize={0.03} color="#86efac" anchorX="left">
          Count: 00125
        </Text>
        <Text position={[-0.39, -0.15, 0.055]} fontSize={0.03} color="#fca5a5" anchorX="left">
          Reject: 001
        </Text>
        {[
          ['START', '#16a34a', -0.28],
          ['STOP', '#dc2626', 0],
          ['RESET', '#64748b', 0.28],
        ].map(([label, color, x]) => (
          <group
            key={label}
            position={[Number(x), -0.27, 0.06]}
            onClick={() => setStatus(label === 'START' ? 'RUNNING' : 'IDLE')}
          >
            <RoundedBox args={[0.22, 0.09, 0.025]} radius={0.018}>
              <meshStandardMaterial color={color as string} roughness={0.52} />
            </RoundedBox>
            <Text position={[0, 0, 0.02]} fontSize={0.019} color="#ffffff" fontWeight="bold">
              {label}
            </Text>
          </group>
        ))}
        <group position={[0.56, -0.24, 0.02]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 18]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
          <mesh position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.032, 18]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.35} />
          </mesh>
        </group>
      </group>

      {/* Stack light */}
      <group position={[0.2, 2.42, -0.5]}>
        <mesh>
          <cylinderGeometry args={[0.018, 0.018, 0.58, 12]} />
          <meshStandardMaterial color={MAT.darkTrim} />
        </mesh>
        {[
          ['#ef4444', 0.28, status === 'ERROR'],
          ['#facc15', 0.13, status === 'IDLE'],
          ['#22c55e', -0.02, running],
        ].map(([color, y, active]) => (
          <mesh key={color as string} position={[0, Number(y), 0]}>
            <cylinderGeometry args={[0.043, 0.043, 0.1, 16]} />
            <meshStandardMaterial color={color as string} emissive={color as string} emissiveIntensity={active ? 0.9 : 0.16} />
          </mesh>
        ))}
      </group>

      <group position={[-3.6, 1.64, -0.7]}>
        <mesh>
          <planeGeometry args={[1.05, 0.2]} />
          <meshStandardMaterial color="#0f172a" transparent opacity={0.86} />
        </mesh>
        <Text position={[0, 0, 0.01]} fontSize={0.032} color="#86efac" fontWeight="bold">
          LINE CLEARANCE OK
        </Text>
      </group>
      <group position={[3.15, 1.64, -0.7]}>
        <mesh>
          <planeGeometry args={[1.05, 0.2]} />
          <meshStandardMaterial color="#0f172a" transparent opacity={0.86} />
        </mesh>
        <Text position={[0, 0, 0.01]} fontSize={0.03} color="#93c5fd" fontWeight="bold">
          CHECKWEIGHER CALIBRATED
        </Text>
      </group>
    </group>
  );
};

const CasePackingArea: React.FC = () => (
  <group position={[5.35, 0.74, 4.78]}>
    {/* Stainless case packing bench with lower cabinet and scale plate. */}
    <mesh castShadow receiveShadow>
      <boxGeometry args={[2.15, 0.08, 1.12]} />
      <meshStandardMaterial color={MAT.stainless} roughness={0.54} metalness={0.4} />
    </mesh>
    <mesh position={[0, -0.38, 0]}>
      <boxGeometry args={[1.92, 0.72, 0.96]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.62} metalness={0.26} />
    </mesh>
    <mesh position={[0, -0.04, 0.49]}>
      <boxGeometry args={[1.66, 0.36, 0.026]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.58} metalness={0.32} />
    </mesh>
    {[-0.52, 0.52].map((x) => (
      <mesh key={`case-handle-${x}`} position={[x, -0.04, 0.512]}>
        <boxGeometry args={[0.04, 0.22, 0.03]} />
        <meshStandardMaterial color="#475569" roughness={0.48} metalness={0.42} />
      </mesh>
    ))}
    {/* Flush check scale and short roller deck used before shipper filling. */}
    <mesh position={[-0.7, 0.055, -0.34]}>
      <boxGeometry args={[0.62, 0.035, 0.4]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.18} />
    </mesh>
    {[-0.2, -0.1, 0, 0.1, 0.2].map((x) => (
      <mesh key={`case-roller-${x}`} position={[x, 0.07, -0.48]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.58, 12]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.38} metalness={0.62} />
      </mesh>
    ))}
    {[-0.9, 0.9].map((x) =>
      [-0.45, 0.45].map((z) => (
        <group key={`case-leg-${x}-${z}`} position={[x, -0.39, z]}>
          <mesh>
            <cylinderGeometry args={[0.026, 0.026, 0.68, 12]} />
            <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.55} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.024, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.58} metalness={0.34} />
          </mesh>
        </group>
      )),
    )}
    <mesh position={[0, -0.21, 0.46]}>
      <boxGeometry args={[1.92, 0.04, 0.06]} />
      <meshStandardMaterial color="#64748b" roughness={0.48} metalness={0.45} />
    </mesh>

    {/* Hollow open shipper carton, built from thin corrugated panels. */}
    <group position={[0.08, 0.085, 0.04]}>
      <mesh position={[0, -0.01, 0]} castShadow>
        <boxGeometry args={[1.12, 0.028, 0.7]} />
        <meshStandardMaterial color="#d8a66b" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.16, 0.36]} castShadow>
        <boxGeometry args={[1.12, 0.34, 0.03]} />
        <meshStandardMaterial color="#d8a66b" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.16, -0.36]} castShadow>
        <boxGeometry args={[1.12, 0.34, 0.03]} />
        <meshStandardMaterial color="#d8a66b" roughness={0.88} />
      </mesh>
      <mesh position={[-0.57, 0.16, 0]} castShadow>
        <boxGeometry args={[0.03, 0.34, 0.7]} />
        <meshStandardMaterial color="#d8a66b" roughness={0.88} />
      </mesh>
      <mesh position={[0.57, 0.16, 0]} castShadow>
        <boxGeometry args={[0.03, 0.34, 0.7]} />
        <meshStandardMaterial color="#d8a66b" roughness={0.88} />
      </mesh>

      <mesh position={[0, 0.32, 0.5]} rotation={[-1.18, 0, 0]}>
        <boxGeometry args={[1.12, 0.02, 0.25]} />
        <meshStandardMaterial color="#e8bd86" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.32, -0.5]} rotation={[1.18, 0, 0]}>
        <boxGeometry args={[1.12, 0.02, 0.25]} />
        <meshStandardMaterial color="#e8bd86" roughness={0.84} />
      </mesh>
      <mesh position={[-0.68, 0.32, 0]} rotation={[0, 0, -1.18]}>
        <boxGeometry args={[0.22, 0.02, 0.7]} />
        <meshStandardMaterial color="#e8bd86" roughness={0.84} />
      </mesh>
      <mesh position={[0.68, 0.32, 0]} rotation={[0, 0, 1.18]}>
        <boxGeometry args={[0.22, 0.02, 0.7]} />
        <meshStandardMaterial color="#e8bd86" roughness={0.84} />
      </mesh>

      {/* Crease/corrugation lines make the carton read as folded cardboard. */}
      {[-0.36, 0, 0.36].map((x) => (
        <mesh key={`shipper-crease-${x}`} position={[x, 0.16, 0.377]}>
          <boxGeometry args={[0.01, 0.28, 0.006]} />
          <meshStandardMaterial color="#c48a52" roughness={0.86} />
        </mesh>
      ))}
      <mesh position={[0, 0.33, 0.365]}>
        <boxGeometry args={[1.05, 0.014, 0.008]} />
        <meshStandardMaterial color="#b97b43" roughness={0.84} />
      </mesh>

      {[[-0.28, 0.105, -0.1], [0.02, 0.12, 0.08], [0.3, 0.105, -0.1], [-0.02, 0.24, -0.07]].map(([x, y, z], i) => (
        <mesh key={`inside-carton-${i}`} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.25, 0.105, 0.18]} />
          <meshStandardMaterial color={MAT.carton} roughness={0.82} />
        </mesh>
      ))}

      <mesh position={[0, 0.15, 0.377]}>
        <planeGeometry args={[0.58, 0.2]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <Text position={[0, 0.18, 0.383]} fontSize={0.026} color="#1e293b" fontWeight="bold">
        FINISHED PACKS
      </Text>
      <Text position={[0, 0.105, 0.383]} fontSize={0.019} color="#92400e" fontWeight="bold">
        HOLD FOR QA
      </Text>
      {[-0.2, -0.12, -0.04, 0.04, 0.12, 0.2].map((x) => (
        <mesh key={`barcode-${x}`} position={[x, 0.045, 0.384]}>
          <boxGeometry args={[0.012, 0.04, 0.004]} />
          <meshBasicMaterial color="#111827" />
        </mesh>
      ))}
    </group>

    {/* Finished cartons staged before insertion into shipper. */}
    {[
      [-0.54, 0.14, 0.14],
      [-0.28, 0.16, 0.18],
      [0.42, 0.12, -0.2],
      [0.42, 0.26, -0.2],
    ].map(([x, y, z], i) => (
      <group key={`fg-carton-${i}`} position={[x, y, z]} rotation={[0, i % 2 ? -0.08 : 0.08, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.16, 0.24]} />
          <meshStandardMaterial color={MAT.carton} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.02, 0.123]}>
          <planeGeometry args={[0.22, 0.08]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <Text position={[0, 0.02, 0.128]} fontSize={0.018} color="#166534" fontWeight="bold">
          OK
        </Text>
      </group>
    ))}

    {/* Tape roll and sealing tool to clarify this is case packing. */}
    <group position={[0.76, 0.09, 0.33]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <torusGeometry args={[0.095, 0.026, 12, 28]} />
        <meshStandardMaterial color="#facc15" roughness={0.58} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.04, 0.04, 0.018, 18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.65} />
      </mesh>
    </group>
    <mesh position={[0.86, 0.09, 0.04]} rotation={[0.2, 0, -0.28]}>
      <boxGeometry args={[0.36, 0.06, 0.1]} />
      <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.25} />
    </mesh>

    <Label text="CASE PACKING / SHIPPER" position={[0, 0.58, 0.6]} width={1.22} />
    <Label text="TRANSFER TO WAREHOUSE" position={[1.08, 0.32, 0.46]} width={1.02} />

    {/* Accepted finished-goods tote beside the bench. */}
    <group position={[1.18, -0.28, -0.28]}>
      <mesh castShadow>
        <boxGeometry args={[0.68, 0.48, 0.78]} />
        <meshStandardMaterial color={MAT.accepted} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[0.72, 0.055, 0.82]} />
        <meshStandardMaterial color="#86efac" roughness={0.7} />
      </mesh>
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 0.34, 0]}>
          <boxGeometry args={[0.24, 0.12, 0.18]} />
          <meshStandardMaterial color={MAT.carton} roughness={0.82} />
        </mesh>
      ))}
    </group>
  </group>
);

const InspectionArea: React.FC = () => (
  <group position={[-5.15, 0.74, 2.45]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[1.68, 0.08, 0.96]} />
      <meshStandardMaterial color={MAT.stainless} roughness={0.5} metalness={0.42} />
    </mesh>
    <mesh position={[0, -0.32, 0]}>
      <boxGeometry args={[1.5, 0.58, 0.78]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.62} metalness={0.28} />
    </mesh>
    <mesh position={[0, -0.05, 0.41]}>
      <boxGeometry args={[1.34, 0.38, 0.025]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.58} metalness={0.32} />
    </mesh>
    <mesh position={[0.52, -0.05, 0.43]}>
      <boxGeometry args={[0.04, 0.22, 0.03]} />
      <meshStandardMaterial color="#475569" roughness={0.48} metalness={0.42} />
    </mesh>

    {/* Inspection light with arm and diffuser */}
    <group position={[0, 0.64, 0.28]}>
      <mesh position={[0, -0.32, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.64, 12]} />
        <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.22, 0.08, 0.26]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.28} />
      </mesh>
      <mesh position={[0, -0.045, 0]}>
        <planeGeometry args={[1.1, 0.2]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.9} roughness={0.36} />
      </mesh>
    </group>

    {/* IPC samples and magnifier */}
    <group position={[0, 0.08, 0]}>
      <ConveyorProduct x={-0.32} kind="blister" />
      <ConveyorProduct x={0.18} kind="carton" />
      <mesh position={[0.56, 0.05, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.07, 0.092, 28]} />
        <meshStandardMaterial color="#1f2937" roughness={0.45} />
      </mesh>
      <mesh position={[0.56, 0.05, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.068, 28]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <mesh position={[0.66, 0.035, -0.08]} rotation={[0.72, 0, -0.55]}>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 10]} />
        <meshStandardMaterial color="#1f2937" roughness={0.45} />
      </mesh>
    </group>

    <Label text="IPC / VISUAL CHECK" position={[0, 0.31, 0.51]} width={0.98} />
  </group>
);

const SupportStagingArea: React.FC = () => (
  <group>
    <group position={[-6.15, 0.5, 4.85]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.28, 0.07, 0.82]} />
        <meshStandardMaterial color={MAT.stainless} roughness={0.58} metalness={0.36} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[1.2, 0.06, 0.78]} />
        <meshStandardMaterial color={MAT.stainless} roughness={0.58} metalness={0.36} />
      </mesh>
      {[-0.56, 0.56].map((x) =>
        [-0.34, 0.34].map((z) => (
          <group key={`${x}-${z}`} position={[x, 0.16, z]}>
            <mesh>
              <cylinderGeometry args={[0.018, 0.018, 0.68, 10]} />
              <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.55} />
            </mesh>
            <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.04, 16]} />
              <meshStandardMaterial color="#111827" roughness={0.55} />
            </mesh>
          </group>
        )),
      )}
      {/* Carton blanks and leaflet stacks */}
      {[-0.34, 0, 0.34].map((x, i) => (
        <group key={x} position={[x, 0.58, -0.06]}>
          {Array.from({ length: 6 }).map((_, j) => (
            <mesh key={j} position={[0, j * 0.012, 0]}>
              <boxGeometry args={[0.28, 0.008, 0.42]} />
              <meshStandardMaterial color={i === 1 ? MAT.leaflet : MAT.carton} roughness={0.82} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0.48, 0.12, 0.28]}>
        <boxGeometry args={[0.34, 0.18, 0.24]} />
        <meshStandardMaterial color={MAT.carton} roughness={0.82} />
      </mesh>
      <Label text="LEAFLET / CARTON STAGING" position={[0, 0.84, 0.44]} width={1.14} />
    </group>

    <group position={[-6.18, 0.42, 4.02]}>
      <mesh castShadow>
        <boxGeometry args={[0.82, 0.64, 0.68]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.88, 0.06, 0.74]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.64} />
      </mesh>
      <mesh position={[0, 0.05, 0.35]}>
        <planeGeometry args={[0.54, 0.28]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <Text position={[0, 0.08, 0.356]} fontSize={0.032} color="#92400e" fontWeight="bold">
        HOLD
      </Text>
      <Text position={[0, 0.0, 0.356]} fontSize={0.024} color="#92400e" fontWeight="bold" maxWidth={0.46} textAlign="center">
        QA QUARANTINE
      </Text>
      <mesh position={[0.25, -0.34, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 14]} />
        <meshStandardMaterial color="#111827" roughness={0.55} />
      </mesh>
      <mesh position={[-0.25, -0.34, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 14]} />
        <meshStandardMaterial color="#111827" roughness={0.55} />
      </mesh>
      <Label text="QUARANTINE BIN" position={[0, 0.58, 0.38]} width={0.86} />
    </group>
  </group>
);

const GmpPanels: React.FC = () => (
  <group>
    <group position={[-ROOM.width / 2 + 0.12, 1.65, 2.2]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[1.52, 0.84, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.2} />
      </mesh>
      <mesh>
        <planeGeometry args={[1.36, 0.68]} />
        <meshStandardMaterial color="#0f172a" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.31, 0.012]}>
        <planeGeometry args={[1.18, 0.018]} />
        <meshBasicMaterial color={MAT.cyan} transparent opacity={0.85} />
      </mesh>
      <Text position={[0, 0.23, 0.014]} fontSize={0.05} color={MAT.cyan} fontWeight="bold">
        GMP NOTICE
      </Text>
      <Text position={[-0.56, 0.04, 0.014]} fontSize={0.028} color="#ffffff" maxWidth={1.08} textAlign="left" anchorX="left">
        1. Verify leaflet and carton identity
        {'\n'}2. Confirm coding and checkweigher
        {'\n'}3. Reconcile reject and batch record
      </Text>
      <mesh position={[0, -0.26, 0.014]}>
        <planeGeometry args={[0.72, 0.1]} />
        <meshBasicMaterial color="#064e3b" />
      </mesh>
      <Text position={[0, -0.26, 0.02]} fontSize={0.03} color="#86efac" fontWeight="bold">
        CLEANED / CALIBRATED
      </Text>
    </group>

    <group position={[ROOM.width / 2 - 0.12, 1.52, 2.35]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh position={[0, 0, -0.018]}>
        <boxGeometry args={[1.34, 0.74, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.68} metalness={0.16} />
      </mesh>
      <mesh>
        <planeGeometry args={[1.2, 0.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.68} />
      </mesh>
      <Text position={[0, 0.23, 0.012]} fontSize={0.042} color="#0f172a" fontWeight="bold">
        ANTI MIX-UP CHECK
      </Text>
      {[
        ['Carton identity', 'VERIFIED'],
        ['Leaflet version', 'APPROVED'],
        ['Batch code', 'PACK-001'],
        ['Reconciliation', 'READY'],
      ].map(([label, value], index) => {
        const y = 0.11 - index * 0.12;
        return (
          <group key={label} position={[0, y, 0.012]}>
            <Text position={[-0.48, 0, 0]} fontSize={0.026} color="#334155" anchorX="left">
              {label}
            </Text>
            <mesh position={[0.36, 0, 0]}>
              <planeGeometry args={[0.38, 0.07]} />
              <meshBasicMaterial color={index === 3 ? '#dbeafe' : '#dcfce7'} />
            </mesh>
            <Text position={[0.36, 0, 0.006]} fontSize={0.021} color={index === 3 ? '#1d4ed8' : '#166534'} fontWeight="bold">
              {value}
            </Text>
          </group>
        );
      })}
    </group>

    <group position={[3.05, 1.54, 3.05]}>
      <mesh position={[0, 0, -0.018]}>
        <boxGeometry args={[1.72, 0.86, 0.045]} />
        <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.16} />
      </mesh>
      <mesh>
        <planeGeometry args={[1.56, 0.72]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.65} />
      </mesh>
      <Text position={[0, 0.31, 0.01]} fontSize={0.042} color="#0f172a" fontWeight="bold">
        RECONCILIATION / BMR
      </Text>
      {[
        ['Material', 'Issued', 'Used', 'Reject', 'Bal'],
        ['Cartons', '500', '496', '1', '3'],
        ['Leaflets', '500', '496', '0', '4'],
      ].map((row, rowIndex) => (
        <group key={row.join('-')} position={[-0.66, 0.18 - rowIndex * 0.1, 0.012]}>
          {row.map((cell, colIndex) => (
            <Text
              key={`${rowIndex}-${colIndex}`}
              position={[colIndex * 0.27, 0, 0]}
              fontSize={rowIndex === 0 ? 0.021 : 0.023}
              color={rowIndex === 0 ? '#475569' : '#0f172a'}
              fontWeight={rowIndex === 0 ? 'bold' : undefined}
              anchorX="left"
            >
              {cell}
            </Text>
          ))}
        </group>
      ))}
      <Text position={[-0.66, -0.16, 0.012]} fontSize={0.024} color="#166534" anchorX="left">
        Line clearance OK | Code verified
      </Text>
      <Text position={[-0.66, -0.25, 0.012]} fontSize={0.024} color="#ca8a04" anchorX="left">
        Reject reconciliation: review before release
      </Text>
      <group position={[0.58, -0.15, 0.03]}>
        <mesh>
          <boxGeometry args={[0.28, 0.36, 0.03]} />
          <meshStandardMaterial color="#fefce8" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.15, 0.02]}>
          <boxGeometry args={[0.16, 0.035, 0.035]} />
          <meshStandardMaterial color="#64748b" roughness={0.55} metalness={0.35} />
        </mesh>
        <Text position={[0, 0.02, 0.033]} fontSize={0.02} color="#334155" fontWeight="bold" maxWidth={0.2} textAlign="center">
          BMR
          {'\n'}PACK-001
        </Text>
      </group>
    </group>
  </group>
);

const CompletionPanel: React.FC<{
  canComplete: boolean;
  status: 'idle' | 'completing' | 'success' | 'error';
  message: string;
  onComplete: () => void;
}> = ({ canComplete, status, message, onComplete }) => (
  <group position={[4.7, 1.35, 4.45]} rotation={[0, Math.PI, 0]}>
    <RoundedBox args={[1.55, 0.68, 0.04]} radius={0.04}>
      <meshStandardMaterial color="#0f172a" transparent opacity={0.88} />
    </RoundedBox>
    <Text position={[0, 0.2, 0.04]} fontSize={0.052} color={MAT.cyan} fontWeight="bold">
      MVP COMPLETION
    </Text>
    <Text position={[0, 0.03, 0.04]} fontSize={0.032} color={canComplete ? '#bbf7d0' : '#fde68a'} maxWidth={1.25} textAlign="center">
      {canComplete ? 'Dokumentasi packing selesai.' : 'Pertahankan completion lama: selesai setelah summary/finished.'}
    </Text>
    <group position={[0, -0.19, 0.05]} onClick={onComplete}>
      <RoundedBox args={[1.25, 0.18, 0.035]} radius={0.025}>
        <meshStandardMaterial color={canComplete ? '#16a34a' : '#64748b'} />
      </RoundedBox>
      <Text position={[0, 0, 0.035]} fontSize={0.034} color="#ffffff" fontWeight="bold">
        {status === 'completing' ? 'MENYIMPAN...' : 'FINISH'}
      </Text>
    </group>
    {message && (
      <Text position={[0, -0.4, 0.04]} fontSize={0.027} color={status === 'error' ? '#fecaca' : '#bfdbfe'} maxWidth={1.3} textAlign="center">
        {message}
      </Text>
    )}
  </group>
);

const SecondaryPackingScene: React.FC = () => {
  const navigate = useNavigate();
  const {
    status,
    currentStep,
    trainingMode,
    trainingChecklist,
    checklist,
    machineSpeed,
    totalCount,
    successCount,
    rejectCount,
    score,
    finalScore,
    selectedRejectReason,
  } = useSecondaryPackingStore();
  const clearanceLabels: Record<keyof typeof checklist, string> = {
    conveyorEmpty: 'Periksa conveyor kosong', tableClean: 'Periksa meja bersih', binEmpty: 'Periksa bin kosong',
    batchRecordReady: 'Periksa batch record', noPreviousMaterial: 'Periksa sisa material sebelumnya',
  };
  const nextClearanceItem = (Object.keys(checklist) as (keyof typeof checklist)[]).find(key => !checklist[key]);
  const mobileCompletionInFlight = useRef(false);
  const mobileCompletionCompleted = useRef(false);
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [checklistExpanded, setChecklistExpanded] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<string | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([]);
  const [completionStatus, setCompletionStatus] = useState<ExitCheckpointStatus>('idle');
  const [completionMessage, setCompletionMessage] = useState('');
  const [blockedReason, setBlockedReason] = useState('');
  const trackedEventsRef = useRef<Set<string>>(new Set());
  const workflowCompleted = status === 'FINISHED' || trainingMode === 'FINISHED' || currentStep === 'SUMMARY';
  const legacyCompletionReady = workflowCompleted;
  const canCompleteScene = legacyCompletionReady;
  const productionStarted = status === 'RUNNING' || status === 'FINISHED' || stepAtLeast(currentStep, 'PRODUCTION');
  const lineClearanceCompleted = trainingChecklist.line_clearance || stepAtLeast(currentStep, 'PRODUCTION') || status === 'FINISHED';
  const blisterInfeedChecked = trainingChecklist.cartoning_process || productionStarted;
  const inspectionChecked = trainingChecklist.manual_inspection || stepAtLeast(currentStep, 'REJECT_ACTION') || workflowCompleted;
  const leafletChecked = trainingChecklist.cartoning_process || productionStarted;
  const cartonFeedChecked = trainingChecklist.cartoning_process || productionStarted;
  const cartonOpeningChecked = trainingChecklist.cartoning_process || productionStarted;
  const insertionChecked = trainingChecklist.cartoning_process || productionStarted;
  const codingChecked = trainingChecklist.coding_vision || productionStarted || workflowCompleted;
  const checkweigherChecked = trainingChecklist.checkweigher_reject || productionStarted || workflowCompleted;
  const tuckSealChecked = stepAtLeast(currentStep, 'DOCUMENTATION') || workflowCompleted;
  const acceptedRejectChecked = trainingChecklist.checkweigher_reject || currentStep === 'REJECT_ACTION' || stepAtLeast(currentStep, 'SUMMARY') || status === 'FINISHED';
  const documentationCompleted = trainingChecklist.documentation || stepAtLeast(currentStep, 'DOCUMENTATION') || status === 'FINISHED';
  const canFinishScene = briefingCompleted && workflowCompleted && reflectionCompleted;
  const totalHotspots = SECONDARY_PACKING_HOTSPOTS.length;
  const missingHotspots = SECONDARY_PACKING_HOTSPOTS
    .filter((hotspot) => !visitedHotspots.includes(hotspot.id))
    .map((hotspot) => hotspot.id);
  const hotspotChecklistCompleted = visitedHotspots.length >= 10;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira terlebih dahulu.'
    : !workflowCompleted
      ? 'Selesaikan proses secondary packing terlebih dahulu.'
      : !reflectionCompleted
        ? 'Jawab reflection dengan benar terlebih dahulu.'
        : '';
  const mobileAction = useMemo(() => {
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Secondary Packing',
        description: 'Secondary Packing selesai. Lanjutkan post-test final untuk menyelesaikan Production Path.',
      };
    }
    if (!briefingCompleted) return { label: 'Selesaikan Briefing', description: 'Selesaikan briefing Vira.' };
    if (!lineClearanceCompleted) return { label: 'Selesaikan Line Clearance', description: 'Verifikasi area, meja, bin, batch record, dan material sisa.' };
    if (!blisterInfeedChecked || !leafletChecked || !cartonFeedChecked || !cartonOpeningChecked || !insertionChecked) {
      return { label: 'Selesaikan Cartoning', description: 'Verifikasi blister infeed, leaflet, carton, opening, dan insertion.' };
    }
    if (!codingChecked || !checkweigherChecked) {
      return { label: 'Selesaikan Coding/Checkweigher', description: 'Verifikasi coding batch, vision, checkweigher, dan reject gate.' };
    }
    if (!acceptedRejectChecked) return { label: 'Selesaikan Reject Control', description: 'Pisahkan accepted dan reject output.' };
    if (!documentationCompleted) return { label: 'Lengkapi Packaging Record', description: 'Lengkapi packaging record dan dokumentasi.' };
    if (!workflowCompleted) return { label: 'Selesaikan Summary', description: 'Tutup workflow secondary packing sampai summary.' };
    if (!reflectionCompleted) return { label: 'Selesaikan Reflection', description: 'Jawab reflection Secondary Packing dengan pilihan benar.' };
    return {
      label: completionStatus === 'saving' ? 'Menyimpan...' : 'Selesaikan Secondary Packing',
      description: 'Selesaikan briefing, line clearance, cartoning, coding, checkweigher, reject handling, packaging record, dan reflection sebelum Post-Test Secondary Packing.',
    };
  }, [
    acceptedRejectChecked,
    blisterInfeedChecked,
    briefingCompleted,
    cartonFeedChecked,
    cartonOpeningChecked,
    checkweigherChecked,
    codingChecked,
    completionStatus,
    documentationCompleted,
    insertionChecked,
    leafletChecked,
    lineClearanceCompleted,
    reflectionCompleted,
    workflowCompleted,
  ]);

  const checklistItems: ChecklistItem[] = [
    { id: 'briefing', label: 'Briefing Vira', completed: briefingCompleted },
    { id: 'line-clearance', label: 'Line Clearance', completed: lineClearanceCompleted },
    { id: 'blister-infeed', label: 'Blister Infeed Checked', completed: blisterInfeedChecked },
    { id: 'materials', label: 'Leaflet & Carton Material Checked', completed: leafletChecked && cartonFeedChecked },
    { id: 'carton-opening', label: 'Carton Opening Ready', completed: cartonOpeningChecked },
    { id: 'insertion', label: 'Insertion Process Running', completed: insertionChecked },
    { id: 'coding', label: 'Coding / Batch Print Checked', completed: codingChecked },
    { id: 'checkweigher', label: 'Checkweigher / Weight Control Checked', completed: checkweigherChecked },
    { id: 'reject-control', label: 'Accepted / Reject Control Checked', completed: acceptedRejectChecked },
    { id: 'documentation', label: 'Packaging Record / Documentation', completed: documentationCompleted },
    { id: 'reflection', label: 'Reflection Completed', completed: reflectionCompleted },
  ];

  const trackOnce = (eventType: string, payload: Record<string, unknown>) => {
    if (trackedEventsRef.current.has(eventType)) return;
    trackedEventsRef.current.add(eventType);
    sessionManager.trackEvent(eventType, payload);
  };

  useEffect(() => {
    useSecondaryPackingStore.getState().resetTraining();
    void ensureSecondaryPackingSession();
    trackOnce('scene_loaded', {
      event_type: 'scene_loaded',
      scene_slug: 'secondary_packing',
      source: 'vrxr',
      training_mode: trainingMode,
    });
  }, []);

  useEffect(() => {
    if (lineClearanceCompleted) {
      trackOnce('secondary_packing_line_clearance_completed', {
        event_type: 'secondary_packing_line_clearance_completed',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
        workflow_status: status,
      });
      trackOnce('secondary_packing.checklist.line_clearance', {
        event_type: 'checklist_item_completed',
        scene_slug: 'secondary_packing',
        checklist_item_id: 'line_clearance',
      });
      trackOnce('secondary_packing.step.line_clearance', {
        event_type: 'step_completed',
        scene_slug: 'secondary_packing',
        step_id: 'line_clearance',
      });
    }
    if (productionStarted) {
      trackOnce('secondary_packing_production_started', {
        event_type: 'secondary_packing_production_started',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
        workflow_status: status,
      });
      trackOnce('secondary_packing.cartoning_started', {
        event_type: 'secondary_packing.cartoning_started',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
        workflow_status: status,
      });
      trackOnce('secondary_packing.machine_state_changed.cartoning', {
        event_type: 'secondary_packing.machine_state_changed',
        scene_slug: 'secondary_packing',
        previous_state: 'READY',
        next_state: 'CARTONING',
      });
      trackOnce('secondary_packing.process_action.cartoning', {
        event_type: 'secondary_packing.process_action',
        scene_slug: 'secondary_packing',
        action: 'cartoning_started',
      });
    }
    if (leafletChecked) {
      trackOnce('secondary_packing.leaflet_checked', {
        event_type: 'secondary_packing.leaflet_checked',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
      });
      trackOnce('secondary_packing.checklist.leaflet_verified', {
        event_type: 'checklist_item_completed',
        scene_slug: 'secondary_packing',
        checklist_item_id: 'leaflet_verified',
      });
    }
    if (cartonFeedChecked) {
      trackOnce('secondary_packing.process_action.carton_verified', {
        event_type: 'secondary_packing.process_action',
        scene_slug: 'secondary_packing',
        action: 'carton_identity_verified',
      });
    }
    if (codingChecked) {
      trackOnce('secondary_packing.coding_checked', {
        event_type: 'secondary_packing.coding_checked',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
      });
      trackOnce('secondary_packing.process_action.coding', {
        event_type: 'secondary_packing.process_action',
        scene_slug: 'secondary_packing',
        action: 'coding_setup_checked',
      });
    }
    if (checkweigherChecked) {
      trackOnce('secondary_packing.inspection_checked', {
        event_type: 'secondary_packing.inspection_checked',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
      });
    }
    if (acceptedRejectChecked) {
      trackOnce('secondary_packing_reject_action_completed', {
        event_type: 'secondary_packing_reject_action_completed',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
        workflow_status: status,
        reject_count: rejectCount,
      });
      trackOnce('secondary_packing.reject_bin_inspected', {
        event_type: 'secondary_packing.reject_bin_inspected',
        scene_slug: 'secondary_packing',
        reject_count: rejectCount,
      });
    }
    if (documentationCompleted) {
      trackOnce('secondary_packing_documentation_completed', {
        event_type: 'secondary_packing_documentation_completed',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
        workflow_status: status,
      });
      trackOnce('secondary_packing.reconciliation_checked', {
        event_type: 'secondary_packing.reconciliation_checked',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
      });
      trackOnce('secondary_packing.ipc_checked', {
        event_type: 'secondary_packing.ipc_checked',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
      });
      trackOnce('secondary_packing.checklist.ipc_bmr_completed', {
        event_type: 'checklist_item_completed',
        scene_slug: 'secondary_packing',
        checklist_item_id: 'ipc_bmr_completed',
      });
      trackOnce('secondary_packing.step.ipc_bmr', {
        event_type: 'step_completed',
        scene_slug: 'secondary_packing',
        step_id: 'ipc_bmr',
      });
    }
    if (workflowCompleted && !reflectionCompleted) {
      trackOnce('secondary_packing.mini_review_opened', {
        event_type: 'mini_review_opened',
        scene_slug: 'secondary_packing',
        workflow_step: currentStep,
      });
    }
  }, [
    lineClearanceCompleted,
    productionStarted,
    leafletChecked,
    cartonFeedChecked,
    codingChecked,
    checkweigherChecked,
    acceptedRejectChecked,
    documentationCompleted,
    workflowCompleted,
    reflectionCompleted,
    currentStep,
    status,
    rejectCount,
  ]);

  const handleStartBriefing = () => {
    setBriefingCompleted(true);
    sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: 'secondary_packing',
      source: 'vira_briefing_panel',
    });
    sessionManager.trackEvent('step_completed', {
      event_type: 'step_completed',
      scene_slug: 'secondary_packing',
      step_id: 'briefing',
    });
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: 'secondary_packing',
    });
    sessionManager.trackEvent('secondary_packing_workflow_started', {
      event_type: 'secondary_packing_workflow_started',
      scene_slug: 'secondary_packing',
      workflow_step: currentStep,
      workflow_status: status,
    });
  };

  const handleReflectionAnswered = (answer: string, isCorrect: boolean) => {
    setReflectionAnswer(answer);
    sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: 'secondary_packing',
      answer,
      is_correct: isCorrect,
    });
    sessionManager.trackEvent('reflection_answered', {
      event_type: 'reflection_answered',
      scene_slug: 'secondary_packing',
      answer,
      is_correct: isCorrect,
    });

    if (!isCorrect) {
      sessionManager.trackEvent('secondary_packing.mini_review_incorrect', {
        event_type: 'secondary_packing.mini_review_incorrect',
        scene_slug: 'secondary_packing',
        answer,
      });
      return;
    }

    setReflectionCompleted(true);
    sessionManager.trackEvent('step_completed', {
      event_type: 'step_completed',
      scene_slug: 'secondary_packing',
      step_id: 'mini_review',
    });
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: 'secondary_packing',
      answer,
    });
  };

  const handleOpenHotspot = async (hotspot: SecondaryPackingHotspot) => {
    const hasSession = await ensureSecondaryPackingSession();
    if (!hasSession) return;
    const inspection = packingInspectionId(hotspot.id);
    if (inspection) useSecondaryPackingStore.getState().visitHotspot(inspection);
    setVisitedHotspots((current) => (
      current.includes(hotspot.id) ? current : [...current, hotspot.id]
    ));

    if (!visitedHotspots.includes(hotspot.id)) {
      await ensureSecondaryPackingSession();
      const payload = {
        scene_slug: 'secondary_packing',
        hotspot_id: hotspot.id,
        hotspot_title: hotspot.title,
        category: hotspot.category,
        source: 'secondary_packing_layout_hotspot',
      };
      sessionManager.trackEvent('hotspot_inspected', {
        event_type: 'hotspot_inspected',
        ...payload,
      });
      sessionManager.trackEvent(`secondary_packing.${hotspot.id}_inspected`, {
        event_type: `secondary_packing.${hotspot.id}_inspected`,
        ...payload,
      });
      sessionManager.trackEvent('hotspot_opened', {
        event_type: 'hotspot_opened',
        ...payload,
      });
    }
  };

  const handleCompleteScene = async () => {
    if (completionStatus === 'saving') return;

    if (!canFinishScene) {
      const reason = completionReason;
      setBlockedReason(reason);
      setCompletionStatus('error');
      sessionManager.trackEvent('completion_blocked_reason', {
        event_type: 'completion_blocked_reason',
        scene_slug: 'secondary_packing',
        reason,
        workflow_step: currentStep,
        workflow_status: status,
        briefing_completed: briefingCompleted,
        workflow_completed: workflowCompleted,
        reflection_completed: reflectionCompleted,
      });
      sessionManager.trackEvent('secondary_packing.warning_triggered', {
        event_type: 'secondary_packing.warning_triggered',
        scene_slug: 'secondary_packing',
        warning_id: 'completion_before_ipc_bmr',
        reason,
        workflow_step: currentStep,
        workflow_status: status,
      });
      return;
    }

    setCompletionStatus('saving');
    setCompletionMessage('Menyimpan progress secondary packing...');

    try {
      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: 'secondary_packing',
        source: 'vrxr',
        completion_type: 'secondary_packing_task_reflection',
        workflow_status: status,
        workflow_step: currentStep,
        score,
        final_score: finalScore,
        visited_hotspots: visitedHotspots,
        visited_hotspot_count: visitedHotspots.length,
        total_hotspots: totalHotspots,
        missing_hotspots: missingHotspots,
        hotspot_checklist_completed: hotspotChecklistCompleted,
      });
      const result = await sessionManager.completeCurrentScene({
        scene_slug: 'secondary_packing',
        source: 'vrxr',
        completion_type: 'secondary_packing_task_reflection',
        briefing_completed: briefingCompleted,
        workflow_completed: workflowCompleted,
        workflow_status: status,
        workflow_step: currentStep,
        training_mode: trainingMode,
        line_clearance_completed: lineClearanceCompleted,
        blister_infeed_checked: blisterInfeedChecked,
        inspection_checked: inspectionChecked,
        leaflet_checked: leafletChecked,
        carton_feed_checked: cartonFeedChecked,
        carton_opening_checked: cartonOpeningChecked,
        insertion_checked: insertionChecked,
        coding_checked: codingChecked,
        checkweigher_checked: checkweigherChecked,
        tuck_seal_checked: tuckSealChecked,
        accepted_reject_checked: acceptedRejectChecked,
        documentation_completed: documentationCompleted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        visited_hotspots: visitedHotspots,
        total_hotspots: totalHotspots,
        missing_hotspots: missingHotspots,
        hotspot_checklist_completed: hotspotChecklistCompleted,
        score,
        reject_count: rejectCount,
        batch_number: null,
        machine_speed: machineSpeed,
        total_count: totalCount,
        success_count: successCount,
        packing_status: status,
        packing_step: currentStep,
        training_checklist: trainingChecklist,
        line_clearance_checklist: checklist,
        selected_reject_reason: selectedRejectReason,
        final_score: finalScore,
      });
      if (!isVerifiedCompletion(result)) { throw new Error('Backend has not verified VR completion.'); }
      setCompletionStatus('success');
      setCompletionMessage('Secondary Packing selesai. Progress tersimpan.');
      setTimeout(() => navigate('/report/production-path'), 900);
    } catch (error) {
      console.error('Failed to complete secondary packing scene', error);
      setCompletionStatus('error');
      setCompletionMessage('Gagal menyimpan progress. Coba lagi.');
    }
  };

  const handleMobileAction = async () => {
    if (mobileCompletionInFlight.current) return;

    if (mobileCompletionCompleted.current || completionStatus === 'success') {
      openPosttest();
      return;
    }

    mobileCompletionInFlight.current = true;
    try {
      if (!briefingCompleted) {
        handleStartBriefing();
        return;
      }
      if (!lineClearanceCompleted) {
        useSecondaryPackingStore.setState((state) => ({
          checklist: {
            ...state.checklist,
            conveyorEmpty: true,
            tableClean: true,
            binEmpty: true,
            batchRecordReady: true,
            noPreviousMaterial: true,
          },
          trainingChecklist: {
            ...state.trainingChecklist,
            line_clearance: true,
          },
          currentStep: 'PRODUCTION',
          trainingMode: 'ACTIVE',
          activeStepIndex: Math.max(state.activeStepIndex, 1),
          viraMessage: 'Line clearance selesai. Lanjut cartoning.',
        }));
        sessionManager.trackEvent('secondary_packing_line_clearance_guided_completed', {
          event_type: 'secondary_packing_line_clearance_guided_completed',
          scene_slug: 'secondary_packing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!blisterInfeedChecked || !leafletChecked || !cartonFeedChecked || !cartonOpeningChecked || !insertionChecked) {
        useSecondaryPackingStore.setState((state) => ({
          status: 'RUNNING',
          trainingMode: 'ACTIVE',
          currentStep: 'PRODUCTION',
          totalCount: Math.max(state.totalCount, 24),
          successCount: Math.max(state.successCount, 22),
          rejectCount: Math.max(state.rejectCount, 2),
          trainingChecklist: {
            ...state.trainingChecklist,
            cartoning_process: true,
          },
          activeStepIndex: Math.max(state.activeStepIndex, 2),
          viraMessage: 'Cartoning berjalan: blister, leaflet, carton, opening, dan insertion diverifikasi.',
        }));
        sessionManager.trackEvent('secondary_packing_cartoning_guided_completed', {
          event_type: 'secondary_packing_cartoning_guided_completed',
          scene_slug: 'secondary_packing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!codingChecked || !checkweigherChecked) {
        useSecondaryPackingStore.setState((state) => ({
          trainingChecklist: {
            ...state.trainingChecklist,
            coding_vision: true,
            checkweigher_reject: true,
          },
          currentStep: 'REJECT_ACTION',
          activeStepIndex: Math.max(state.activeStepIndex, 4),
          selectedRejectReason: state.selectedRejectReason ?? 'WRONG_CODE',
          viraMessage: 'Coding, vision, checkweigher, dan reject gate diverifikasi.',
        }));
        sessionManager.trackEvent('secondary_packing_coding_checkweigher_guided_completed', {
          event_type: 'secondary_packing_coding_checkweigher_guided_completed',
          scene_slug: 'secondary_packing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!acceptedRejectChecked) {
        useSecondaryPackingStore.setState((state) => ({
          trainingChecklist: {
            ...state.trainingChecklist,
            checkweigher_reject: true,
            manual_inspection: true,
          },
          currentStep: 'DOCUMENTATION',
          selectedRejectReason: state.selectedRejectReason ?? 'WRONG_CODE',
          activeStepIndex: Math.max(state.activeStepIndex, 5),
          viraMessage: 'Accepted dan reject output dipisahkan. Lanjut packaging record.',
        }));
        sessionManager.trackEvent('secondary_packing_reject_control_guided_completed', {
          event_type: 'secondary_packing_reject_control_guided_completed',
          scene_slug: 'secondary_packing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!documentationCompleted) {
        useSecondaryPackingStore.setState((state) => ({
          trainingChecklist: {
            ...state.trainingChecklist,
            documentation: true,
            finished_goods: true,
          },
          currentStep: 'DOCUMENTATION',
          status: 'FINISHED',
          activeStepIndex: 6,
          viraMessage: 'Packaging record selesai. Lanjut summary.',
        }));
        sessionManager.trackEvent('secondary_packing_packaging_record_guided_completed', {
          event_type: 'secondary_packing_packaging_record_guided_completed',
          scene_slug: 'secondary_packing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!workflowCompleted) {
        useSecondaryPackingStore.setState((state) => ({
          trainingMode: 'FINISHED',
          status: 'FINISHED',
          currentStep: 'SUMMARY',
          finalScore: {
            compliance: Math.max(state.finalScore.compliance, 100),
            accuracy: Math.max(state.finalScore.accuracy, 100),
            documentation: Math.max(state.finalScore.documentation, 100),
            time: Math.max(state.finalScore.time, 100),
          },
          viraMessage: 'Secondary Packing summary selesai. Lanjut reflection.',
        }));
        sessionManager.trackEvent('secondary_packing_summary_guided_completed', {
          event_type: 'secondary_packing_summary_guided_completed',
          scene_slug: 'secondary_packing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!reflectionCompleted) {
        handleReflectionAnswered('B', true);
        return;
      }

      setCompletionStatus('saving');
      setCompletionMessage('Menyimpan progress secondary packing...');
      const hasSession = await ensureSecondaryPackingSession();
      if (!hasSession) {
        setCompletionStatus('error');
        setBlockedReason('Session Secondary Packing belum siap. Coba buka ulang scene dari Dashboard.');
        return;
      }

      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: 'secondary_packing',
        scene_title: 'Secondary Packing',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        workflow_status: status,
        workflow_step: currentStep,
        total_score: 100,
        visited_hotspots: visitedHotspots,
        visited_hotspot_count: visitedHotspots.length,
        total_hotspots: totalHotspots,
        missing_hotspots: missingHotspots,
        hotspot_checklist_completed: hotspotChecklistCompleted,
        mobile_completion_mode: 'guided_shortcut',
      });
      const result = await sessionManager.completeCurrentScene({
        scene_slug: 'secondary_packing',
        scene_title: 'Secondary Packing',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        total_score: 100,
        briefing_completed: briefingCompleted,
        workflow_completed: workflowCompleted,
        cartoning_completed: blisterInfeedChecked && leafletChecked && cartonFeedChecked && cartonOpeningChecked && insertionChecked,
        coding_completed: codingChecked,
        checkweigher_completed: checkweigherChecked,
        reject_control_completed: acceptedRejectChecked,
        packaging_record_completed: documentationCompleted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        workflow_status: status,
        workflow_step: currentStep,
        training_mode: trainingMode,
        line_clearance_completed: lineClearanceCompleted,
        blister_infeed_checked: blisterInfeedChecked,
        inspection_checked: inspectionChecked,
        leaflet_checked: leafletChecked,
        carton_feed_checked: cartonFeedChecked,
        carton_opening_checked: cartonOpeningChecked,
        insertion_checked: insertionChecked,
        coding_checked: codingChecked,
        checkweigher_checked: checkweigherChecked,
        tuck_seal_checked: tuckSealChecked,
        accepted_reject_checked: acceptedRejectChecked,
        documentation_completed: documentationCompleted,
        visited_hotspots: visitedHotspots,
        visited_hotspot_count: visitedHotspots.length,
        total_hotspots: totalHotspots,
        missing_hotspots: missingHotspots,
        hotspot_checklist_completed: hotspotChecklistCompleted,
        hotspot_completion_source: 'mobile_overlay',
        mobile_completion_mode: 'guided_shortcut',
        reject_count: rejectCount,
        machine_speed: machineSpeed,
        total_count: totalCount,
        success_count: successCount,
        packing_status: status,
        packing_step: currentStep,
        training_checklist: trainingChecklist,
        line_clearance_checklist: checklist,
        selected_reject_reason: selectedRejectReason,
        final_score: finalScore,
        completion_summary: {
          briefingCompleted,
          workflowCompleted,
          cartoningCompleted: blisterInfeedChecked && leafletChecked && cartonFeedChecked && cartonOpeningChecked && insertionChecked,
          codingCompleted: codingChecked,
          checkweigherCompleted: checkweigherChecked,
          rejectControlCompleted: acceptedRejectChecked,
          packagingRecordCompleted: documentationCompleted,
          reflectionCompleted,
          visited_hotspots: visitedHotspots,
          total_hotspots: totalHotspots,
          hotspot_checklist_completed: hotspotChecklistCompleted,
          mobile_completion_mode: 'guided_shortcut',
        },
      });

      if (!isVerifiedCompletion(result)) {
        setCompletionStatus('error');
        setCompletionMessage('Gagal menyimpan progress. Coba lagi.');
        return;
      }

      mobileCompletionCompleted.current = true;
      setBlockedReason('');
      setCompletionStatus('success');
      setCompletionMessage('Secondary Packing selesai. Progress tersimpan.');
    } finally {
      mobileCompletionInFlight.current = false;
    }
  };

  return (
    <>
      <color attach="background" args={['#f8fafc']} />
      <PerspectiveCamera makeDefault position={DEFAULT_SPAWN} fov={60} />
      <Sky sunPosition={[80, 35, 80]} />
      <Environment files="/assets/environment/potsdamer_platz_1k.hdr" />
      <ambientLight intensity={0.9} />
      <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#94a3b8" />
      <directionalLight position={[4, 6, 4]} intensity={1.2} castShadow />

      <Suspense fallback={null}>
        <CleanroomShell />
        <MaterialFlowCues />
        <SecondaryCartonerMachine />
        <InspectionArea />
        <CasePackingArea />
        <IpcOutputBench />
        <DefectLibraryStation />
        <BmrBprDesk />
        <SceneActivityButton id="packing-line-clearance"
          label={nextClearanceItem ? clearanceLabels[nextClearanceItem] : 'Validasi line clearance'}
          position={[-2.2, 1.65, 1.1]}
          onSelect={() => {
            const state = useSecondaryPackingStore.getState();
            if (nextClearanceItem) state.toggleChecklist(nextClearanceItem);
            else state.validateLineClearance();
          }} />
        <SceneActivityButton id="packing-setup" label="Konfirmasi setup carton / leaflet / coding"
          position={[-2.2, 1.35, 1.1]}
          onSelect={() => useSecondaryPackingStore.getState().confirmCartoningSetup()} />
        <SupportStagingArea />
        <GmpPanels />
        <SecondaryPackingKnowledgeHotspots
          visible={showHotspots}
          labelsEnabled
          onHotspotOpen={handleOpenHotspot}
        />
        {!briefingCompleted && (
          <StandardViraBriefingPanel
            title="Vira - Secondary Packing"
            body="Selamat datang di Secondary Packing Room. Di area ini kamu akan mempelajari alur pengemasan sekunder: verifikasi blister, leaflet, carton, coding batch, checkweigher, reject control, tuck/seal, case packing, dan dokumentasi packaging record sesuai CPOB/GMP."
            buttonLabel="MULAI PACKING SEKUNDER"
            onStart={handleStartBriefing}
            position={[-3.05, 1.58, ROOM.length / 2 - 0.34]}
            rotation={[0, Math.PI, 0]}
            variant="standard"
            width={1.52}
            height={0.6}
            fontSize={0.023}
            maxTextWidth={1.32}
            enableGaze
          />
        )}
        <StandardChecklistPanel
          title="PACKING CHECKLIST"
          items={checklistItems}
          isExpanded={checklistExpanded}
          onToggleExpanded={() => setChecklistExpanded((value) => !value)}
          position={[-ROOM.width / 2 + 0.16, 1.32, 0.62]}
          rotation={[0, Math.PI / 2, 0]}
          variant="task"
          width={1.02}
          height={0.78}
          itemMaxWidth={0.86}
          rowGap={0.052}
          actionButtonWidth={0.34}
          collapsedActions={[
            {
              id: 'hotspot-visibility',
              label: showHotspots ? 'HOTSPOT ON' : 'HOTSPOT OFF',
              active: showHotspots,
              onClick: () => setShowHotspots((value) => !value),
            },
          ]}
          expandedActions={[
            {
              id: 'hotspot-visibility',
              label: showHotspots ? 'HIDE HOTSPOT' : 'SHOW HOTSPOT',
              active: showHotspots,
              onClick: () => setShowHotspots((value) => !value),
            },
          ]}
          enableGaze
        />
        {workflowCompleted && !reflectionCompleted && (
          <StandardReflectionPanel
            title="Packing Reflection"
            question="Mengapa pada proses secondary packing perlu dilakukan verifikasi blister, leaflet, carton, coding batch, checkweigher, dan reject reconciliation?"
            options={SECONDARY_PACKING_REFLECTION_OPTIONS}
            correctAnswer="B"
            correctFeedback="Benar. Pada secondary packing, risiko utama adalah mix-up, salah leaflet/carton, coding tidak sesuai, berat tidak sesuai, dan reject tidak tercatat. Verifikasi dan dokumentasi membantu menjaga traceability dan kepatuhan CPOB/GMP."
            wrongFeedback="Belum tepat. Secondary packing tetap membutuhkan verifikasi identitas material, coding, checkweigher, reject control, dan dokumentasi untuk mencegah mix-up serta menjaga traceability."
            onAnswered={handleReflectionAnswered}
            position={[ROOM.width / 2 - 0.16, 1.55, -1.55]}
            rotation={[0, -Math.PI / 2, 0]}
            variant="standard"
            width={1.82}
            height={1.15}
            fontSize={0.029}
            enableGaze
          />
        )}

        <TeleportPoint position={[-0.55, 0, 6.45]} label="ENTRY" size={0.42} />
        <TeleportPoint position={[-1.25, 0, 1.7]} label="CARTON" size={0.42} />
        <TeleportPoint position={[-2.45, 0, 1.7]} label="LEAFLET" size={0.42} />
        <TeleportPoint position={[2.35, 0, 1.72]} label="CODING" size={0.42} />
        <TeleportPoint position={[-5.55, 0, 3.3]} label="IPC" size={0.42} />
        <TeleportPoint position={[5.55, 0, 6.35]} label="EXIT" size={0.42} />

        <ContactShadows position={[0, 0.01, 0.8]} opacity={0.32} scale={18} blur={2.5} far={5} />
      </Suspense>

      <CollisionGuard />
      <StandardExitCheckpointPanel
        title="EXIT CHECKPOINT"
        statusText={canFinishScene ? 'Siap menyelesaikan Secondary Packing' : 'Belum lengkap'}
        reasonText={blockedReason || completionReason}
        canFinish={canFinishScene}
        completionStatus={completionStatus}
        onFinish={handleCompleteScene}
        buttonLabels={{
          ready: 'FINISH',
          disabled: 'BELUM LENGKAP',
          saving: 'MENYIMPAN...',
          success: 'SELESAI',
          error: 'COBA LAGI',
        }}
        position={[4.25, 1.08, ROOM.length / 2 - 0.36]}
        rotation={[0, Math.PI, 0]}
        variant="compact"
        width={1.08}
        height={0.42}
        fontSize={0.032}
        enableGaze
      />

      <MobileSceneCompletionOverlay
        visible
        sceneSlug="secondary_packing"
        title="SECONDARY PACKING MOBILE"
        description={mobileAction.description}
        currentStepLabel={
          completionStatus === 'success'
            ? 'Secondary Packing selesai'
            : canFinishScene
              ? 'Siap complete'
              : completionReason
        }
        primaryLabel={mobileAction.label}
        isSubmitting={completionStatus === 'saving'}
        error={completionStatus === 'error' ? blockedReason || completionReason : undefined}
        onPrimary={handleMobileAction}
        debugInfo={`Step: ${currentStep} | Coding: ${codingChecked ? 'OK' : 'WAIT'} | Reject: ${acceptedRejectChecked ? 'OK' : 'WAIT'} | Record: ${documentationCompleted ? 'OK' : 'WAIT'} | Reflection: ${reflectionCompleted ? 'OK' : 'WAIT'}`}
      />
    </>
  );
};

export default SecondaryPackingScene;
