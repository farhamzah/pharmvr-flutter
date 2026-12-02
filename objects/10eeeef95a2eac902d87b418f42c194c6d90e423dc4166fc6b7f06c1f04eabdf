/**
 * SupportRoomDoor — Office/Lab Support Area Door
 * 
 * Door component for non-production support areas:
 * Training Room, QA Office, PPIC, Engineering, etc.
 * 
 * Visual character:
 * - Premium office/lab style (NOT cleanroom sterile)
 * - Larger glass panels for visibility
 * - Department signage with accent color
 * - Optional access card panel
 * - No magnehelic/interlock by default
 * 
 * Usage:
 *   <SupportRoomDoor
 *     position={[-4, 0, -4]}
 *     label="TRAINING ROOM"
 *     subLabel="CPOB/GMP Learning Area"
 *     hasAccessPanel
 *     status="available"
 *   />
 */

import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';

export type SupportDoorStatus = 'available' | 'locked' | 'restricted';

interface SupportRoomDoorProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  label: string;
  subLabel?: string;
  width?: number;
  height?: number;
  hasGlass?: boolean;
  hasAccessPanel?: boolean;
  status?: SupportDoorStatus;
  onInteract?: () => void;
}

const STATUS_COLORS: Record<SupportDoorStatus, string> = {
  available: '#22c55e',
  locked: '#ef4444',
  restricted: '#f59e0b',
};

const SupportRoomDoor: React.FC<SupportRoomDoorProps> = ({
  position,
  rotation = [0, 0, 0],
  label,
  subLabel,
  width = 1.3,
  height = 2.5,
  hasGlass = true,
  hasAccessPanel = false,
  status = 'available',
  onInteract,
}) => {
  const [hovered, setHovered] = useState(false);
  const statusColor = STATUS_COLORS[status];

  const handleClick = () => {
    if (onInteract && status !== 'locked') onInteract();
  };

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={() => { setHovered(true); document.body.style.cursor = status === 'locked' ? 'not-allowed' : 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
    >
      {/* ── Door Frame ─── premium dark charcoal ── */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width + 0.12, height + 0.08, 0.1]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.2} />
      </mesh>

      {/* ── Door Panel ─── premium off-white ── */}
      <mesh position={[0, height / 2, 0.04]} castShadow>
        <boxGeometry args={[width, height - 0.06, 0.05]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.1} />
      </mesh>

      {/* ── Glass Panel ─── large view window ── */}
      {hasGlass && (
        <group position={[0, height * 0.5, 0.07]}>
          {/* Glass */}
          <mesh>
            <planeGeometry args={[width * 0.7, height * 0.65]} />
            <meshPhysicalMaterial
              color="#e0f2fe"
              transparent
              opacity={0.15}
              transmission={0.9}
              roughness={0.05}
            />
          </mesh>
          {/* Glass frame */}
          <mesh position={[0, 0, -0.005]}>
            <boxGeometry args={[width * 0.72, height * 0.67, 0.01]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* ── Door Handle ─── modern lever style ── */}
      <group position={[width * 0.42, height * 0.43, 0.08]}>
        {/* Escutcheon plate */}
        <RoundedBox args={[0.06, 0.18, 0.015]} radius={0.01}>
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.15} />
        </RoundedBox>
        {/* Lever handle */}
        <mesh position={[-0.02, 0.03, 0.02]} rotation={[0, 0, Math.PI / 12]}>
          <boxGeometry args={[0.14, 0.025, 0.02]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.15} />
        </mesh>
      </group>

      {/* ── Department Signage ─── above door ── */}
      <group position={[0, height + 0.22, 0.06]}>
        {/* Sign background */}
        <RoundedBox args={[width + 0.12, 0.28, 0.025]} radius={0.01}>
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </RoundedBox>
        {/* Accent line */}
        <mesh position={[0, -0.12, 0.015]}>
          <planeGeometry args={[width, 0.006]} />
          <meshBasicMaterial color="#0ea5e9" />
        </mesh>
        {/* Label */}
        <Text position={[0, 0.03, 0.02]} fontSize={0.07} color="#ffffff" fontWeight="bold">
          {label}
        </Text>
        {subLabel && (
          <Text position={[0, -0.05, 0.02]} fontSize={0.035} color="#94a3b8">
            {subLabel}
          </Text>
        )}
      </group>

      {/* ── Status LED ── */}
      <mesh position={[width / 2 + 0.03, height * 0.75, 0.06]}>
        <sphereGeometry args={[0.02, 16, 16]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={hovered ? 2.5 : 1.2}
        />
      </mesh>

      {/* ── Access Card Panel ── */}
      {hasAccessPanel && (
        <group position={[width / 2 + 0.12, height * 0.43, 0.04]}>
          {/* Panel housing */}
          <RoundedBox args={[0.1, 0.18, 0.025]} radius={0.01}>
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </RoundedBox>
          {/* Card icon area */}
          <mesh position={[0, 0.03, 0.015]}>
            <planeGeometry args={[0.06, 0.06]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* LED */}
          <mesh position={[0, -0.05, 0.015]}>
            <circleGeometry args={[0.008, 16]} />
            <meshBasicMaterial color={statusColor} />
          </mesh>
          {/* Label */}
          <Text position={[0, -0.12, 0.01]} fontSize={0.015} color="#64748b">
            TAP CARD
          </Text>
        </group>
      )}

      {/* ── Kick Plate ─── bottom protection ── */}
      <mesh position={[0, 0.14, 0.07]}>
        <planeGeometry args={[width - 0.06, 0.2]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
};

export default SupportRoomDoor;
