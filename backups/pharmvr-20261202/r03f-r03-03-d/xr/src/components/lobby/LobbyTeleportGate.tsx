import React, { useRef } from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useNavigate } from 'react-router-dom';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import * as THREE from 'three';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

/**
 * LobbyTeleportGate — Portal for navigating from Lobby to a target scene.
 * Features a pulsing floor ring and floating label. Safe for VR/Desktop/Mobile.
 */
export const LobbyTeleportGate: React.FC<{
  position: [number, number, number];
  route: string;
  label: string;
  color?: string;
  subtitle?: string;
  disabled?: boolean;
  onBlocked?: () => void;
  onNavigate?: () => void;
}> = ({ position, route, label, color = '#0ea5e9', subtitle, disabled = false, onBlocked, onNavigate }) => {
  const navigate = useNavigate();
  const ringRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.4;
      const s = 1 + Math.sin(t * 3) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.15 + Math.sin(t * 2) * 0.05;
    }
  });

  const handleNavigate = () => {
    if (disabled) {
      onBlocked?.();
      return;
    }
    if (onNavigate) {
      onNavigate();
      return;
    }
    navigate(route);
  };
  const gateColor = disabled ? PHARMA_COLORS.stainlessDark : color;

  return (
    <group position={position}>
      <UnifiedInteractable
        id={`lobby-gate-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
        label={label}
        type="button"
        onSelect={handleNavigate}
        dwellMs={3000}
      >
        {({ hovered, gazeProgress }) => {
          const focused = hovered || gazeProgress > 0;
          return (
        <>
          {/* Floor glow circle */}
          <mesh ref={glowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
            <circleGeometry args={[0.82, 40]} />
            <meshBasicMaterial color={gateColor} transparent opacity={focused ? 0.22 : 0.13} />
          </mesh>

          {/* Outer ring */}
          <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
            <ringGeometry args={[0.6, 0.69, 44, 1, 0, Math.PI * 1.55]} />
            <meshBasicMaterial color={focused ? '#facc15' : gateColor} transparent opacity={disabled ? 0.32 : focused ? 0.92 : 0.74} />
          </mesh>
          {gazeProgress > 0 && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
              <ringGeometry args={[0.75, 0.81, 44, 1, 0, Math.PI * 2 * Math.max(0.001, gazeProgress)]} />
              <meshBasicMaterial color="#facc15" transparent opacity={0.8} />
            </mesh>
          )}

          {/* Inner ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
            <ringGeometry args={[0.34, 0.41, 36]} />
            <meshBasicMaterial color="#ecfeff" transparent opacity={disabled ? 0.18 : 0.34} />
          </mesh>

          {/* Vertical beam */}
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 1.2, 8]} />
            <meshBasicMaterial color={gateColor} transparent opacity={disabled ? 0.12 : 0.25} />
          </mesh>

          {/* Label sign — double-sided */}
          <group position={[0, 1.08, 0]}>
            <RoundedBox args={[1.82, 0.5, 0.035]} radius={0.035}>
              <meshStandardMaterial color="#07111f" transparent opacity={0.92} roughness={0.38} metalness={0.18} emissive={disabled ? '#000000' : gateColor} emissiveIntensity={disabled ? 0 : 0.08} />
            </RoundedBox>
            <mesh position={[0, 0.205, 0.024]}>
              <planeGeometry args={[1.54, 0.01]} />
              <meshBasicMaterial color={gateColor} transparent opacity={disabled ? 0.3 : 0.75} />
            </mesh>
            {/* Front */}
            <Text position={[0, subtitle ? 0.06 : 0, 0.028]} fontSize={0.086} color="#ffffff" fontWeight="bold" maxWidth={1.58} textAlign="center">
              {disabled ? `LOCKED: ${label}` : label}
            </Text>
            {subtitle && (
              <Text position={[0, -0.105, 0.028]} fontSize={0.056} color="#cbd5e1" maxWidth={1.56} textAlign="center">
                {subtitle}
              </Text>
            )}
            {/* Back — readable from behind */}
            <group rotation={[0, Math.PI, 0]}>
              <Text position={[0, subtitle ? 0.06 : 0, 0.028]} fontSize={0.086} color="#ffffff" fontWeight="bold" maxWidth={1.58} textAlign="center">
                {disabled ? `LOCKED: ${label}` : label}
              </Text>
              {subtitle && (
                <Text position={[0, -0.105, 0.028]} fontSize={0.056} color="#cbd5e1" maxWidth={1.56} textAlign="center">
                  {subtitle}
                </Text>
              )}
            </group>
          </group>

          {/* Invisible hitbox */}
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 1.4, 16]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        </>
          );
        }}
      </UnifiedInteractable>
    </group>
  );
};
