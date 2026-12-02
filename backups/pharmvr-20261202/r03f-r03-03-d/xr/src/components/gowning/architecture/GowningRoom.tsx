import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useGowningStore } from '../../../stores/useGowningStore';

export const GOWNING_ROOM = { W: 10, D: 11, H: 3.8 };

export function GowningRoom() {
  const currentStep = useGowningStore((s) => s.currentStep);

  const W = GOWNING_ROOM.W;
  const D = GOWNING_ROOM.D;
  const H = GOWNING_ROOM.H;

  return (
    <group>
      {/* ===== FLOOR ===== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#c8d0d8" roughness={0.4} />
      </mesh>

      {/* ===== CEILING ===== */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#e4e9ed" />
      </mesh>

      {/* ===== WALLS ===== */}
      {/* Back wall (entry side, -Z) */}
      <mesh position={[0, H / 2, -D / 2]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color="#f0f4f7" side={THREE.DoubleSide} />
      </mesh>
      {/* Front wall (exit side, +Z) */}
      <mesh position={[0, H / 2, D / 2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color="#f0f4f7" side={THREE.DoubleSide} />
      </mesh>
      {/* Left wall (-X) */}
      <mesh position={[-W / 2, H / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[D, H]} />
        <meshStandardMaterial color="#f0f4f7" side={THREE.DoubleSide} />
      </mesh>
      {/* Right wall (+X) */}
      <mesh position={[W / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[D, H]} />
        <meshStandardMaterial color="#f0f4f7" side={THREE.DoubleSide} />
      </mesh>

      {/* ===== BLUE ACCENT STRIP (all walls at 2.5m) ===== */}
      <mesh position={[0, 2.5, -D / 2 + 0.001]}>
        <planeGeometry args={[W, 0.05]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>
      <mesh position={[0, 2.5, D / 2 - 0.001]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W, 0.05]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>
      <mesh position={[-W / 2 + 0.001, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[D, 0.05]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>
      <mesh position={[W / 2 - 0.001, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[D, 0.05]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>

      {/* ===== T-BAR CEILING GRID ===== */}
      {[-3, 0, 3].map((x) => (
        <mesh key={`tbar-x-${x}`} position={[x, H - 0.01, 0]}>
          <boxGeometry args={[0.03, 0.02, D]} />
          <meshStandardMaterial color="#d0d5da" />
        </mesh>
      ))}
      {[-4, -2, 0, 2, 4].map((z) => (
        <mesh key={`tbar-z-${z}`} position={[0, H - 0.01, z]}>
          <boxGeometry args={[W, 0.02, 0.03]} />
          <meshStandardMaterial color="#d0d5da" />
        </mesh>
      ))}

      {/* ===== LED PANELS (3x2 grid) ===== */}
      {[-3, 0, 3].map((x) =>
        [-2.5, 2.5].map((z) => (
          <group key={`led-${x}-${z}`} position={[x, H - 0.03, z]}>
            <mesh>
              <boxGeometry args={[1.2, 0.03, 0.6]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
            </mesh>
          </group>
        ))
      )}

      {/* ===== HVAC DIFFUSERS (4 corners) ===== */}
      {[
        [-W / 2 + 1, D / 2 - 1],
        [W / 2 - 1, D / 2 - 1],
        [-W / 2 + 1, -D / 2 + 1],
        [W / 2 - 1, -D / 2 + 1],
      ].map(([x, z], i) => (
        <mesh key={`hvac-${i}`} position={[x, H - 0.02, z]}>
          <boxGeometry args={[0.6, 0.02, 0.6]} />
          <meshStandardMaterial color="#b0b8c0" metalness={0.4} roughness={0.6} />
        </mesh>
      ))}

      {/* ===== ZONE 1: ENTRY (z=-5.5) ===== */}
      {/* Entry door frame */}
      <group position={[0, 0, -D / 2]}>
        {/* Door frame */}
        <mesh position={[0, 1.1, 0.05]}>
          <boxGeometry args={[1.1, 2.2, 0.08]} />
          <meshStandardMaterial color="#4a5568" metalness={0.5} roughness={0.4} />
        </mesh>
        {/* Door panel */}
        <mesh position={[0, 1.1, 0.1]}>
          <boxGeometry args={[0.9, 2.0, 0.05]} />
          <meshStandardMaterial color="#c8d4de" roughness={0.3} />
        </mesh>
        {/* Frosted glass insert */}
        <mesh position={[0, 1.4, 0.13]}>
          <boxGeometry args={[0.6, 1.0, 0.01]} />
          <meshStandardMaterial color="#e0eaf0" transparent opacity={0.5} roughness={0.1} />
        </mesh>
        {/* Door handle */}
        <mesh position={[0.35, 1.0, 0.15]}>
          <boxGeometry args={[0.12, 0.04, 0.04]} />
          <meshStandardMaterial color="#b8c2c8" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Door signage */}
        <RoundedBox args={[0.5, 0.15, 0.01]} position={[0, 2.0, 0.12]} radius={0.02}>
          <meshStandardMaterial color="#1e3a5f" />
        </RoundedBox>
        <Text
          position={[0, 2.0, 0.14]}
          fontSize={0.06}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
        >
          FROM HYGIENE
        </Text>
      </group>

      {/* Room title signage */}
      <group position={[0, 3.2, -D / 2 + 0.02]}>
        <RoundedBox args={[2.5, 0.4, 0.03]} radius={0.02}>
          <meshStandardMaterial color="#1e3a5f" />
        </RoundedBox>
        <Text
          position={[0, 0, 0.02]}
          fontSize={0.15}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          GOWNING ROOM
        </Text>
      </group>

      {/* ===== ZONE 2: SHOE CHANGE (z=-2.5) ===== */}
      {/* Step-over bench */}
      <group position={[0, 0, -2.5]}>
        {/* Bench seat */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[2.5, 0.06, 0.5]} />
          <meshStandardMaterial color="#b8c2c8" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Bench legs */}
        {[-1.1, -0.4, 0.4, 1.1].map((x) => (
          <mesh key={`bench-leg-${x}`} position={[x, 0.22, 0]}>
            <boxGeometry args={[0.04, 0.44, 0.04]} />
            <meshStandardMaterial color="#c5ccd0" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {/* Divider strip on bench */}
        <mesh position={[0, 0.49, 0]}>
          <boxGeometry args={[0.02, 0.02, 0.5]} />
          <meshStandardMaterial color="#1e3a8a" />
        </mesh>
      </group>

      {/* Dirty shoe rack (left of bench) */}
      <group position={[-3.5, 0, -2.5]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.2, 1.0, 0.5]} />
          <meshStandardMaterial color="#c5ccd0" metalness={0.5} roughness={0.5} />
        </mesh>
        {/* Shelf dividers */}
        {[0.15, 0.35, 0.55, 0.75].map((y) => (
          <mesh key={`dirty-shelf-${y}`} position={[0, y, 0]}>
            <boxGeometry args={[1.15, 0.02, 0.45]} />
            <meshStandardMaterial color="#b8c2c8" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
        {/* Dirty label */}
        <RoundedBox args={[0.6, 0.15, 0.01]} position={[0, 1.1, 0.26]} radius={0.02}>
          <meshStandardMaterial color="#dc2626" />
        </RoundedBox>
        <Text
          position={[0, 1.1, 0.28]}
          fontSize={0.06}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          DIRTY SIDE
        </Text>
      </group>

      {/* Clean shoe rack (right of bench) */}
      <group position={[3.5, 0, -2.5]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.2, 1.0, 0.5]} />
          <meshStandardMaterial color="#c5ccd0" metalness={0.5} roughness={0.5} />
        </mesh>
        {[0.15, 0.35, 0.55, 0.75].map((y) => (
          <mesh key={`clean-shelf-${y}`} position={[0, y, 0]}>
            <boxGeometry args={[1.15, 0.02, 0.45]} />
            <meshStandardMaterial color="#b8c2c8" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
        {/* Clean label */}
        <RoundedBox args={[0.6, 0.15, 0.01]} position={[0, 1.1, 0.26]} radius={0.02}>
          <meshStandardMaterial color="#16a34a" />
        </RoundedBox>
        <Text
          position={[0, 1.1, 0.28]}
          fontSize={0.06}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          CLEAN SIDE
        </Text>
      </group>

      {/* ===== ZONE 3: HAND HYGIENE (z=-0.5) - Left wall ===== */}
      <group position={[-W / 2 + 0.3, 0, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        {/* Counter — stainless satin */}
        <mesh position={[0, 0.44, -0.12]}>
          <boxGeometry args={[1.2, 0.88, 0.45]} />
          <meshStandardMaterial color="#c5ccd0" roughness={0.55} metalness={0.5} />
        </mesh>
        {/* Counter top */}
        <mesh position={[0, 0.89, -0.12]}>
          <boxGeometry args={[1.22, 0.02, 0.47]} />
          <meshStandardMaterial color="#b0b8be" roughness={0.35} metalness={0.6} />
        </mesh>
        {/* Basin rim */}
        <mesh position={[0, 0.88, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.16, 0.015, 12, 24]} />
          <meshStandardMaterial color="#b0b8be" roughness={0.3} metalness={0.65} />
        </mesh>
        {/* Basin bowl */}
        <mesh position={[0, 0.72, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.15, 0.16, 24, 1, true]} />
          <meshStandardMaterial color="#9aa3a8" roughness={0.4} metalness={0.6} side={THREE.FrontSide} />
        </mesh>
        {/* Basin bottom */}
        <mesh position={[0, 0.64, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.1, 24]} />
          <meshStandardMaterial color="#7a858c" roughness={0.5} metalness={0.6} />
        </mesh>
        {/* Backsplash */}
        <mesh position={[0, 1.35, -0.34]}>
          <boxGeometry args={[1.2, 0.9, 0.03]} />
          <meshStandardMaterial color="#e8ecef" roughness={0.5} />
        </mesh>
        {/* Faucet — chrome gooseneck */}
        <mesh position={[0, 0.9, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 0.015, 16]} />
          <meshStandardMaterial color="#c5ccd0" roughness={0.12} metalness={0.85} />
        </mesh>
        <mesh position={[0, 1.06, -0.25]}>
          <cylinderGeometry args={[0.01, 0.012, 0.24, 12]} />
          <meshStandardMaterial color="#c5ccd0" roughness={0.12} metalness={0.85} />
        </mesh>
        <mesh position={[0, 1.16, -0.15]} rotation={[0.8, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.12, 12]} />
          <meshStandardMaterial color="#c5ccd0" roughness={0.12} metalness={0.85} />
        </mesh>
        {/* Sensor eye */}
        <mesh position={[0, 0.95, -0.22]}>
          <boxGeometry args={[0.018, 0.01, 0.008]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        {/* Soap dispenser — white with blue window */}
        <group position={[-0.4, 1.25, -0.32]}>
          <mesh>
            <boxGeometry args={[0.09, 0.2, 0.07]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.02, 0.037]}>
            <boxGeometry args={[0.05, 0.08, 0.005]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.55} />
          </mesh>
          <mesh position={[0, -0.11, 0.025]}>
            <cylinderGeometry args={[0.008, 0.006, 0.02, 8]} />
            <meshStandardMaterial color="#9aa3a8" roughness={0.2} metalness={0.8} />
          </mesh>
          <Text position={[0, -0.14, 0.04]} fontSize={0.028} color="#0ea5e9" fontWeight="bold" anchorX="center" rotation={[0, Math.PI, 0]}>SOAP</Text>
        </group>
        {/* Sanitizer dispenser — white with green window */}
        <group position={[0.4, 1.25, -0.32]}>
          <mesh>
            <boxGeometry args={[0.09, 0.22, 0.07]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.02, 0.037]}>
            <boxGeometry args={[0.05, 0.1, 0.005]} />
            <meshStandardMaterial color="#86efac" transparent opacity={0.55} />
          </mesh>
          <mesh position={[0, -0.12, 0.025]}>
            <cylinderGeometry args={[0.008, 0.006, 0.02, 8]} />
            <meshStandardMaterial color="#9aa3a8" roughness={0.2} metalness={0.8} />
          </mesh>
          <Text position={[0, -0.16, 0.04]} fontSize={0.025} color="#22c55e" fontWeight="bold" anchorX="center" rotation={[0, Math.PI, 0]}>SANITIZER</Text>
        </group>
        {/* Paper towel dispenser */}
        <group position={[-0.4, 1.25, 0.1]}>
          <mesh>
            <boxGeometry args={[0.22, 0.28, 0.1]} />
            <meshStandardMaterial color="#e5e7eb" roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh position={[0, -0.08, 0.052]}>
            <boxGeometry args={[0.16, 0.03, 0.005]} />
            <meshStandardMaterial color="#4a5568" roughness={0.6} />
          </mesh>
          <Text position={[0, 0.18, 0.055]} fontSize={0.025} color="#6b7280" anchorX="center">PAPER TOWEL</Text>
        </group>
        {/* Label — counter-rotated so it reads correctly from inside room */}
        <Text position={[0, 1.85, -0.32]} fontSize={0.06} color="#38bdf8" fontWeight="bold" anchorX="center" rotation={[0, Math.PI, 0]}>HAND WASH</Text>
      </group>

      {/* ===== ZONE 4: PPE STORAGE (z=1.75) - Right wall ===== */}
      <group position={[W / 2 - 0.4, 0, 1.75]}>
        {/* Cabinet body */}
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[0.6, 2.2, 1.4]} />
          <meshStandardMaterial color="#e8edf2" roughness={0.3} />
        </mesh>
        {/* Glass doors (left) */}
        <mesh position={[-0.05, 1.2, 0.71]}>
          <boxGeometry args={[0.28, 2.0, 0.02]} />
          <meshStandardMaterial color="#c8e0f0" transparent opacity={0.4} roughness={0.1} />
        </mesh>
        {/* Glass doors (right) */}
        <mesh position={[0.05, 1.2, 0.71]}>
          <boxGeometry args={[0.28, 2.0, 0.02]} />
          <meshStandardMaterial color="#c8e0f0" transparent opacity={0.4} roughness={0.1} />
        </mesh>
        {/* Door handles */}
        <mesh position={[-0.12, 1.2, 0.73]}>
          <boxGeometry args={[0.02, 0.15, 0.02]} />
          <meshStandardMaterial color="#b8c2c8" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.12, 1.2, 0.73]}>
          <boxGeometry args={[0.02, 0.15, 0.02]} />
          <meshStandardMaterial color="#b8c2c8" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Shelves */}
        {[0.4, 0.8, 1.2, 1.6, 2.0].map((y) => (
          <mesh key={`cab-shelf-${y}`} position={[0, y, 0]}>
            <boxGeometry args={[0.55, 0.02, 1.35]} />
            <meshStandardMaterial color="#d0d8e0" roughness={0.3} />
          </mesh>
        ))}
        {/* Cabinet label */}
        <RoundedBox args={[0.5, 0.15, 0.01]} position={[0, 2.4, 0.71]} radius={0.02}>
          <meshStandardMaterial color="#1e3a5f" />
        </RoundedBox>
        <Text
          position={[0, 2.4, 0.72]}
          fontSize={0.05}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
        >
          PPE STORAGE
        </Text>
      </group>

      {/* ===== ZONE 5: FINAL CHECK (z=4.0) ===== */}
      {/* Full-body mirror on left wall */}
      <group position={[-W / 2 + 0.05, 0, 4.0]}>
        {/* Mirror frame */}
        <mesh position={[0, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.8, 2.0, 0.05]} />
          <meshStandardMaterial color="#4a5568" metalness={0.3} roughness={0.5} />
        </mesh>
        {/* Mirror surface */}
        <mesh position={[0.03, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.7, 1.85]} />
          <meshStandardMaterial color="#d8e8f8" metalness={0.9} roughness={0.05} />
        </mesh>
        {/* Mirror label */}
        <Text
          position={[0.04, 2.55, 0]}
          fontSize={0.05}
          color="#1e3a5f"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI / 2, 0]}
        >
          FINAL CHECK
        </Text>
      </group>

      {/* GMP Checklist on left wall near mirror */}
      <group position={[-W / 2 + 0.02, 1.5, 3.0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.5, 0.7, 0.02]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        <Text
          position={[0.02, 0.25, 0]}
          fontSize={0.04}
          color="#1e3a5f"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI / 2, 0]}
          fontWeight="bold"
        >
          GMP CHECKLIST
        </Text>
        <Text
          position={[0.02, 0.1, 0]}
          fontSize={0.03}
          color="#374151"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI / 2, 0]}
        >
          Hair cover secured
        </Text>
        <Text
          position={[0.02, 0.02, 0]}
          fontSize={0.03}
          color="#374151"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI / 2, 0]}
        >
          Mask fitted properly
        </Text>
        <Text
          position={[0.02, -0.06, 0]}
          fontSize={0.03}
          color="#374151"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI / 2, 0]}
        >
          Gown fully closed
        </Text>
        <Text
          position={[0.02, -0.14, 0]}
          fontSize={0.03}
          color="#374151"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI / 2, 0]}
        >
          Gloves over cuffs
        </Text>
        <Text
          position={[0.02, -0.22, 0]}
          fontSize={0.03}
          color="#374151"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI / 2, 0]}
        >
          No exposed skin
        </Text>
      </group>

      {/* Sticky mat before exit */}
      <mesh position={[0, 0.005, 4.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 0.8]} />
        <meshStandardMaterial color="#2563eb" roughness={0.8} transparent opacity={0.7} />
      </mesh>
      <Text
        position={[0, 0.02, 4.5]}
        fontSize={0.06}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        rotation={[-Math.PI / 2, 0, 0]}
      >
        STICKY MAT
      </Text>

      {/* Exit door to Airlock */}
      <group position={[0, 0, D / 2]}>
        {/* Door frame */}
        <mesh position={[0, 1.1, -0.05]}>
          <boxGeometry args={[1.1, 2.2, 0.08]} />
          <meshStandardMaterial color="#4a5568" metalness={0.5} roughness={0.4} />
        </mesh>
        {/* Door panel */}
        <mesh position={[0, 1.1, -0.1]}>
          <boxGeometry args={[0.9, 2.0, 0.05]} />
          <meshStandardMaterial color="#c8d4de" roughness={0.3} />
        </mesh>
        {/* Frosted glass insert */}
        <mesh position={[0, 1.4, -0.13]}>
          <boxGeometry args={[0.6, 1.0, 0.01]} />
          <meshStandardMaterial color="#e0eaf0" transparent opacity={0.5} roughness={0.1} />
        </mesh>
        {/* Door handle */}
        <mesh position={[-0.35, 1.0, -0.15]}>
          <boxGeometry args={[0.12, 0.04, 0.04]} />
          <meshStandardMaterial color="#b8c2c8" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Access scanner */}
        <mesh position={[0.7, 1.2, -0.05]}>
          <boxGeometry args={[0.15, 0.2, 0.04]} />
          <meshStandardMaterial color="#1f2937" roughness={0.3} />
        </mesh>
        {/* Scanner screen */}
        <mesh position={[0.7, 1.2, -0.065]}>
          <boxGeometry args={[0.1, 0.1, 0.01]} />
          <meshStandardMaterial color="#111827" emissive="#1e40af" emissiveIntensity={0.3} />
        </mesh>
        {/* Green status light */}
        <mesh position={[0.7, 1.35, -0.06]}>
          <sphereGeometry args={[0.02, 16, 16]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
        </mesh>
        {/* Exit door signage */}
        <RoundedBox args={[0.6, 0.15, 0.01]} position={[0, 2.0, -0.12]} radius={0.02}>
          <meshStandardMaterial color="#1e3a5f" />
        </RoundedBox>
        <Text
          position={[0, 2.0, -0.14]}
          fontSize={0.06}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
          rotation={[0, Math.PI, 0]}
        >
          TO AIRLOCK
        </Text>
      </group>
    </group>
  );
}
