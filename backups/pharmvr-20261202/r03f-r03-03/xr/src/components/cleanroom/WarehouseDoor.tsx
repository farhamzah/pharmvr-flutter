/**
 * WarehouseDoor — Industrial Warehouse/Dock Door
 * 
 * Heavy-duty door for warehouse and logistics areas:
 * Raw Material Warehouse, Finished Goods, Receiving Dock,
 * Quarantine/Rejected storage.
 * 
 * Visual character:
 * - Industrial, NOT cleanroom
 * - Metal/dark blue tones
 * - Rolling/sliding/double dock types
 * - Safety bollards (yellow-black)
 * - Large signage
 * - Area status indicators
 * 
 * Usage:
 *   <WarehouseDoor
 *     position={[5, 0, -3]}
 *     label="RECEIVING DOCK"
 *     doorType="rolling"
 *     status="receiving"
 *     hasBollard
 *   />
 */

import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';

export type WarehouseDoorType = 'rolling' | 'sliding' | 'double';
export type WarehouseStatus = 'receiving' | 'available' | 'restricted' | 'quarantine';

interface WarehouseDoorProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  label: string;
  subLabel?: string;
  width?: number;
  height?: number;
  doorType?: WarehouseDoorType;
  status?: WarehouseStatus;
  hasBollard?: boolean;
  onInteract?: () => void;
}

const STATUS_CONFIG: Record<WarehouseStatus, { color: string; label: string }> = {
  receiving: { color: '#38bdf8', label: 'RECEIVING' },
  available: { color: '#22c55e', label: 'AVAILABLE' },
  restricted: { color: '#ef4444', label: 'RESTRICTED' },
  quarantine: { color: '#f59e0b', label: 'QUARANTINE' },
};

/** Safety bollard — yellow-black striped post */
function Bollard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base plate */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} />
      </mesh>
      {/* Post */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.85, 12]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} />
      </mesh>
      {/* Black stripes */}
      {[0.2, 0.45, 0.7].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.06, 12]} />
          <meshStandardMaterial color="#1c1917" roughness={0.5} />
        </mesh>
      ))}
      {/* Reflective top cap */}
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.065, 0.06, 0.03, 12]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

const WarehouseDoor: React.FC<WarehouseDoorProps> = ({
  position,
  rotation = [0, 0, 0],
  label,
  subLabel,
  width = 2.8,
  height = 3.2,
  doorType = 'rolling',
  status = 'available',
  hasBollard = false,
  onInteract,
}) => {
  const [hovered, setHovered] = useState(false);
  const { color: statusColor, label: statusLabel } = STATUS_CONFIG[status];

  const handleClick = () => {
    if (onInteract && status !== 'restricted') onInteract();
  };

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
    >
      {/* ── Heavy Frame ─── industrial steel ── */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width + 0.2, height + 0.1, 0.15]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* ── Door Surface ── */}
      {doorType === 'rolling' ? (
        /* Rolling shutter — horizontal ridges */
        <group position={[0, height / 2, 0.06]}>
          <mesh>
            <boxGeometry args={[width - 0.04, height - 0.08, 0.04]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Horizontal ridges */}
          {Array.from({ length: Math.floor(height / 0.15) }).map((_, i) => (
            <mesh key={i} position={[0, -height / 2 + 0.1 + i * 0.15, 0.025]}>
              <planeGeometry args={[width - 0.1, 0.005]} />
              <meshBasicMaterial color="#475569" />
            </mesh>
          ))}
          {/* Bottom handle bar */}
          <mesh position={[0, -height / 2 + 0.15, 0.03]}>
            <boxGeometry args={[width * 0.4, 0.06, 0.03]} />
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </mesh>
        </group>
      ) : doorType === 'double' ? (
        /* Double swing doors */
        <group position={[0, height / 2, 0.06]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * (width / 4 + 0.01), 0, 0]}>
              <mesh>
                <boxGeometry args={[width / 2 - 0.06, height - 0.08, 0.04]} />
                <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
              </mesh>
              {/* Kick plate */}
              <mesh position={[0, -height / 2 + 0.3, 0.025]}>
                <planeGeometry args={[width / 2 - 0.12, 0.5]} />
                <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.1} />
              </mesh>
              {/* Push plate / handle */}
              <mesh position={[side * -(width / 4 - 0.15), 0, 0.03]}>
                <boxGeometry args={[0.08, 0.3, 0.015]} />
                <meshStandardMaterial color="#334155" metalness={0.9} />
              </mesh>
            </group>
          ))}
          {/* Center seam */}
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.01, height - 0.1]} />
            <meshBasicMaterial color="#334155" />
          </mesh>
        </group>
      ) : (
        /* Sliding — single panel with track */
        <group position={[0, height / 2, 0.06]}>
          <mesh>
            <boxGeometry args={[width - 0.04, height - 0.08, 0.04]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Top rail */}
          <mesh position={[0, height / 2 - 0.02, 0.03]}>
            <boxGeometry args={[width + 0.4, 0.06, 0.04]} />
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </mesh>
          {/* Vertical handle */}
          <mesh position={[width / 2 - 0.2, 0, 0.04]}>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.9} />
          </mesh>
        </group>
      )}

      {/* ── Safety Stripe ─── yellow-black at bottom ── */}
      <group position={[0, 0.04, 0.08]}>
        <mesh>
          <planeGeometry args={[width + 0.15, 0.08]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
        {Array.from({ length: Math.ceil(width / 0.2) }).map((_, i) => (
          <mesh key={i} position={[-width / 2 + i * 0.2 + 0.05, 0, 0.001]}>
            <planeGeometry args={[0.08, 0.08]} />
            <meshBasicMaterial color="#1c1917" />
          </mesh>
        ))}
      </group>

      {/* ── Large Signage ── */}
      <group position={[0, height + 0.25, 0.08]}>
        <RoundedBox args={[width * 0.8, 0.4, 0.03]} radius={0.02}>
          <meshStandardMaterial color="#1e3a8a" />
        </RoundedBox>
        <Text position={[0, 0.06, 0.02]} fontSize={0.1} color="#ffffff" fontWeight="bold">
          {label}
        </Text>
        {subLabel && (
          <Text position={[0, -0.08, 0.02]} fontSize={0.05} color="#94a3b8">
            {subLabel}
          </Text>
        )}
      </group>

      {/* ── Status Panel ── */}
      <group position={[width / 2 + 0.2, height * 0.6, 0.06]}>
        <RoundedBox args={[0.28, 0.14, 0.02]} radius={0.01}>
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </RoundedBox>
        <mesh position={[-0.08, 0, 0.015]}>
          <circleGeometry args={[0.015, 16]} />
          <meshBasicMaterial color={statusColor} />
        </mesh>
        <Text position={[0.03, 0, 0.015]} fontSize={0.022} color={statusColor} fontWeight="bold" anchorX="left">
          {statusLabel}
        </Text>
      </group>

      {/* ── Bollards ── */}
      {hasBollard && (
        <>
          <Bollard position={[-width / 2 - 0.25, 0, 0.4]} />
          <Bollard position={[width / 2 + 0.25, 0, 0.4]} />
        </>
      )}
    </group>
  );
};

export default WarehouseDoor;
