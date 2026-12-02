import React, { useRef, useState } from 'react';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import StatusBadge from './StatusBadge';
import VRPanel from './VRPanel';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type HotspotPanelPlacement = 'auto' | 'wall' | 'low-wall' | 'ceiling' | 'floor' | 'corner' | 'machine' | 'door';

type HotspotRoomBounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
};

type HotspotPanelSection = {
  label: string;
  text: string;
  accent?: 'cyan' | 'green' | 'yellow' | 'red';
};

type ProductionHotspotProps = {
  id: string;
  sceneId?: string;
  title: string;
  subtitle?: string;
  body?: string;
  cpobNote?: string;
  riskNote?: string;
  cpobAspect?: string;
  shortText?: string;
  riskText?: string;
  sections?: HotspotPanelSection[];
  position: Vector3Tuple;
  panelOffset?: Vector3Tuple;
  panelPlacement?: HotspotPanelPlacement;
  panelNormal?: Vector3Tuple;
  roomCenter?: Vector3Tuple;
  roomBounds?: HotspotRoomBounds;
  panelLayout?: 'default' | 'educational';
  panelScale?: number;
  minScale?: number;
  maxScale?: number;
  clampScale?: boolean;
  faceCamera?: boolean;
  yawOnly?: boolean;
  keepInsideRoom?: boolean;
  compact?: boolean;
  markerScale?: number;
  markerPresentation?: 'default' | 'subtle';
  showConfirmBadge?: boolean;
  activeHotspotId?: string | null;
  visited?: boolean;
  onOpen?: (id: string) => void;
  onActiveChange?: (id: string | null) => void;
};

const DEFAULT_ROOM_CENTER: Vector3Tuple = [0, 1.4, 0];

const DEFAULT_ROOM_BOUNDS: HotspotRoomBounds = {
  minX: -3.2,
  maxX: 3.2,
  minY: 0.75,
  maxY: 2.25,
  minZ: -2.2,
  maxZ: 2.2,
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const normalizeHorizontal = (vector: Vector3Tuple): Vector3Tuple => {
  const length = Math.hypot(vector[0], vector[2]);
  if (length < 0.001) return [0, 0, 1];
  return [vector[0] / length, 0, vector[2] / length];
};

const getInwardDirection = (
  anchor: Vector3Tuple,
  roomCenter: Vector3Tuple,
  panelNormal?: Vector3Tuple,
): Vector3Tuple => {
  if (panelNormal) return normalizeHorizontal(panelNormal);
  return normalizeHorizontal([
    roomCenter[0] - anchor[0],
    0,
    roomCenter[2] - anchor[2],
  ]);
};

const getPlacementOffset = (
  placement: HotspotPanelPlacement,
  anchor: Vector3Tuple,
  roomCenter: Vector3Tuple,
  panelNormal?: Vector3Tuple,
): Vector3Tuple => {
  const inward = getInwardDirection(anchor, roomCenter, panelNormal);
  const push = (distance: number): Vector3Tuple => [
    inward[0] * distance,
    0,
    inward[2] * distance,
  ];

  switch (placement) {
    case 'low-wall': {
      const safePush = push(0.62);
      return [safePush[0], 0.68, safePush[2]];
    }
    case 'ceiling': {
      const safePush = push(1.35);
      return [safePush[0], -0.74, safePush[2]];
    }
    case 'corner': {
      const safePush = push(0.62);
      return [safePush[0], 0.96, safePush[2]];
    }
    case 'wall':
    case 'door':
      {
        const safePush = push(0.5);
        return [safePush[0], clamp(1.45 - anchor[1], -0.18, 0.34), safePush[2]];
      }
    case 'floor': {
      const safePush = push(0.56);
      return [safePush[0], 0.98, safePush[2]];
    }
    case 'machine': {
      const safePush = push(0.58);
      return [safePush[0], clamp(1.42 - anchor[1], -0.24, 0.12), safePush[2]];
    }
    case 'auto':
    default:
      {
        const safePush = push(0.5);
        return [safePush[0], clamp(1.35 - anchor[1], -0.62, 0.76), safePush[2]];
      }
  }
};

const computeSafePanelPosition = (
  anchor: Vector3Tuple,
  placement: HotspotPanelPlacement,
  roomCenter: Vector3Tuple,
  roomBounds: HotspotRoomBounds,
  panelOffset: Vector3Tuple | undefined,
  panelNormal: Vector3Tuple | undefined,
  panelWidth: number,
  panelHeight: number,
  keepInsideRoom: boolean,
): Vector3Tuple => {
  const offset = panelOffset ?? getPlacementOffset(placement, anchor, roomCenter, panelNormal);
  const target: Vector3Tuple = [
    anchor[0] + offset[0],
    anchor[1] + offset[1],
    anchor[2] + offset[2],
  ];

  if (!keepInsideRoom) return offset;

  const horizontalPad = panelWidth / 2 + 0.08;
  const verticalPad = panelHeight / 2 + 0.04;
  const clamped: Vector3Tuple = [
    clamp(target[0], roomBounds.minX + horizontalPad, roomBounds.maxX - horizontalPad),
    clamp(target[1], roomBounds.minY + verticalPad, roomBounds.maxY - verticalPad),
    clamp(target[2], roomBounds.minZ + 0.08, roomBounds.maxZ - 0.08),
  ];

  return [
    clamped[0] - anchor[0],
    clamped[1] - anchor[1],
    clamped[2] - anchor[2],
  ];
};

export const ProductionHotspot: React.FC<ProductionHotspotProps> = ({
  id,
  sceneId,
  title,
  subtitle,
  body,
  cpobNote,
  riskNote,
  cpobAspect,
  shortText,
  riskText,
  sections,
  position,
  panelOffset,
  panelPlacement = 'auto',
  panelNormal,
  roomCenter = DEFAULT_ROOM_CENTER,
  roomBounds = DEFAULT_ROOM_BOUNDS,
  panelLayout = 'default',
  panelScale = 0.94,
  minScale = 0.85,
  maxScale = 1.05,
  clampScale = true,
  faceCamera = true,
  yawOnly = true,
  keepInsideRoom = true,
  compact = true,
  markerScale = 1,
  markerPresentation = 'default',
  showConfirmBadge = true,
  activeHotspotId,
  visited = false,
  onOpen,
  onActiveChange,
}) => {
  const markerRef = useRef<THREE.Group>(null);
  const panelPivotRef = useRef<THREE.Group>(null);
  const panelWorldPosition = useRef(new THREE.Vector3());
  const [internalOpen, setInternalOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isControlled = activeHotspotId !== undefined;
  const open = isControlled ? activeHotspotId === id : internalOpen;

  useFrame(({ clock, camera }) => {
    if (markerRef.current && !open) {
      markerRef.current.position.y = markerPresentation === 'subtle' ? 0 : Math.sin(clock.elapsedTime * 2.2) * 0.035;
    }

    if (!open || !faceCamera || !panelPivotRef.current) return;

    panelPivotRef.current.getWorldPosition(panelWorldPosition.current);
    const dx = camera.position.x - panelWorldPosition.current.x;
    const dz = camera.position.z - panelWorldPosition.current.z;

    if (Math.hypot(dx, dz) < 0.001) return;

    if (yawOnly) {
      // Text and panel faces point along local +Z. This yaw-only calculation
      // keeps the card upright and applies the required 180-degree correction
      // from the previous Billboard behavior, which aimed local -Z at camera.
      panelPivotRef.current.rotation.set(0, Math.atan2(dx, dz), 0);
      return;
    }

    const target = new THREE.Vector3(camera.position.x, panelWorldPosition.current.y, camera.position.z);
    panelPivotRef.current.lookAt(target);
  });

  const handleToggle = () => {
    const nextOpen = !open;
    if (isControlled) {
      onActiveChange?.(nextOpen ? id : null);
    } else {
      setInternalOpen(nextOpen);
    }
    if (nextOpen) onOpen?.(id);
  };
  const displayBody = shortText ?? body ?? '';
  const displayCpob = cpobAspect
    ? `CPOB/GMP - ${cpobAspect}${cpobNote ? `: ${cpobNote}` : ''}`
    : cpobNote ?? '';
  const displayRisk = riskText ?? riskNote ?? '';
  const hasSections = Boolean(sections?.length);
  const isEducational = panelLayout === 'educational';
  const panelWidth = hasSections
    ? (compact ? 0.78 : 1.62)
    : compact ? 1.34 : isEducational ? 1.9 : 1.72;
  const panelHeight = hasSections
    ? (compact ? 0.48 : 1.34)
    : compact ? 0.9 : isEducational ? 1.18 : 1.0;
  const compactSections = compact && hasSections;
  const resolvedPanelOffset = computeSafePanelPosition(
    position,
    panelPlacement,
    roomCenter,
    roomBounds,
    panelOffset,
    panelNormal,
    panelWidth,
    panelHeight,
    keepInsideRoom,
  );
  const resolvedPanelScale = clampScale
    ? clamp(panelScale, minScale, maxScale)
    : panelScale;
  const aspectText = subtitle ?? (cpobAspect ? `CPOB - ${cpobAspect}` : displayCpob || 'CPOB - Visual Review');
  const getSectionAccentColor = (accent: HotspotPanelSection['accent'] = 'cyan') => {
    if (accent === 'green') return vrUiTokens.colors.success;
    if (accent === 'yellow') return vrUiTokens.colors.warning;
    if (accent === 'red') return vrUiTokens.colors.danger;
    return vrUiTokens.colors.cyanAccent;
  };

  return (
    <group position={position}>
      <Interactive
        onSelect={handleToggle}
        onHover={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <Billboard follow>
          <group
            ref={markerRef}
            scale={markerScale}
            onClick={handleToggle}
            onPointerOver={() => {
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHovered(false);
              document.body.style.cursor = 'default';
            }}
            userData={{ interactive: true, onClick: handleToggle }}
          >
            <mesh position={[0, 0, -0.018]}>
              <circleGeometry args={[0.26, 32]} />
              <meshBasicMaterial
                color={markerPresentation === 'subtle' ? '#416772' : '#38bdf8'}
                transparent
                opacity={markerPresentation === 'subtle' ? 0 : 0.045}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 0, -0.012]}>
              <ringGeometry args={[0.19, 0.225, 32]} />
              <meshBasicMaterial
                color={markerPresentation === 'subtle' ? '#a7c0c4' : visited ? '#86efac' : hovered ? '#e0f2fe' : '#7dd3fc'}
                transparent
                opacity={hovered || open ? 0.74 : 0.42}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh>
              <circleGeometry args={[0.13, 28]} />
              <meshStandardMaterial
                color={markerPresentation === 'subtle' ? (hovered ? '#547e86' : '#3f6570') : visited ? '#22c55e' : hovered ? '#38bdf8' : '#0284c7'}
                transparent
                opacity={0.92}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 0, -0.008]}>
              <ringGeometry args={[0.145, 0.17, 28]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.58} side={THREE.DoubleSide} />
            </mesh>
            <Text position={[0, 0.002, 0.018]} fontSize={0.084} color="#ffffff" fontWeight="bold">
              i
            </Text>
            <RoundedBox position={[0, -0.25, 0.014]} args={[0.34, 0.09, 0.018]} radius={0.02}>
              <meshStandardMaterial
                color={visited ? '#14532d' : '#0f172a'}
                transparent
                opacity={hovered || open ? 0.94 : 0.78}
                roughness={0.5}
              />
            </RoundedBox>
            <Text position={[0, -0.25, 0.03]} fontSize={0.035} color={visited ? '#bbf7d0' : '#e0f2fe'} fontWeight="bold">
              {visited ? 'SELESAI' : 'KLIK'}
            </Text>
            {visited && showConfirmBadge && <StatusBadge label="OK" status="ok" size="sm" position={[0, -0.39, 0.016]} />}
          </group>
        </Billboard>
      </Interactive>

      {open && (
        <group ref={panelPivotRef} position={resolvedPanelOffset} scale={resolvedPanelScale}>
            <VRPanel variant="secondary" accent={isEducational ? 'green' : 'cyan'} width={panelWidth} height={panelHeight}>
              {hasSections && (
                <RoundedBox
                  position={[0, 0, -0.032]}
                  args={[panelWidth - 0.034, panelHeight - 0.034, 0.016]}
                  radius={compactSections ? 0.024 : 0.034}
                >
                  <meshStandardMaterial
                    color={vrUiTokens.colors.panelBg}
                    transparent
                    opacity={0.97}
                    roughness={0.58}
                  />
                </RoundedBox>
              )}
              {sceneId && (
                <Text position={[panelWidth / 2 - 0.06, panelHeight / 2 - 0.065, 0]} fontSize={compactSections ? 0.008 : 0.015} color="#93c5fd" anchorX="right" maxWidth={0.24}>
                  {sceneId}
                </Text>
              )}
              <Text
                position={[-panelWidth / 2 + (compactSections ? 0.045 : 0.1), panelHeight / 2 - (compactSections ? 0.055 : 0.13), 0]}
                fontSize={compactSections ? 0.022 : 0.052}
                color={vrUiTokens.colors.textPrimary}
                fontWeight="bold"
                anchorX="left"
                anchorY="top"
                maxWidth={panelWidth - (compactSections ? 0.1 : 0.26)}
                lineHeight={1.02}
              >
                {title}
              </Text>

              <RoundedBox
                position={[-panelWidth / 2 + (compactSections ? 0.23 : 0.46), panelHeight / 2 - (compactSections ? 0.125 : 0.31), -0.004]}
                args={[compactSections ? 0.40 : 0.76, compactSections ? 0.032 : 0.072, 0.014]}
                radius={compactSections ? 0.008 : 0.012}
              >
                <meshStandardMaterial color="#12324a" roughness={0.5} />
              </RoundedBox>
              <Text
                position={[-panelWidth / 2 + (compactSections ? 0.045 : 0.11), panelHeight / 2 - (compactSections ? 0.125 : 0.31), 0.014]}
                fontSize={compactSections ? 0.0105 : 0.021}
                color="#7dd3fc"
                fontWeight="bold"
                anchorX="left"
                maxWidth={compactSections ? 0.38 : 0.7}
              >
                {aspectText}
              </Text>

              {hasSections ? (
                <group>
                  {sections?.map((section, index) => {
                    const isRightColumn = compactSections && index >= 3;
                    const columnIndex = compactSections ? (isRightColumn ? index - 3 : index) : index;
                    const sectionStep = compactSections ? 0.088 : 0.17;
                    const sectionStart = compactSections ? 0.19 : 0.43;
                    const y = panelHeight / 2 - sectionStart - columnIndex * sectionStep;
                    const marginLeft = compactSections ? (isRightColumn ? panelWidth / 2 + 0.012 : 0.045) : 0.1;
                    const textMaxW = compactSections ? 0.325 : panelWidth - 0.22;
                    return (
                      <group key={section.label} position={[-panelWidth / 2 + marginLeft, y, 0]}>
                        <Text
                          fontSize={compactSections ? 0.0105 : 0.021}
                          color={getSectionAccentColor(section.accent)}
                          fontWeight="bold"
                          anchorX="left"
                          anchorY="top"
                          maxWidth={textMaxW}
                        >
                          {section.label}
                        </Text>
                        <Text
                          position={[0, compactSections ? -0.019 : -0.045, 0]}
                          fontSize={compactSections ? 0.0082 : 0.019}
                          color={vrUiTokens.colors.textPrimary}
                          anchorX="left"
                          anchorY="top"
                          maxWidth={textMaxW}
                          lineHeight={compactSections ? 1.05 : 1.16}
                        >
                          {section.text}
                        </Text>
                      </group>
                    );
                  })}
                </group>
              ) : (
                <>
                  <Text position={[-0.56, 0.015, 0]} fontSize={0.024} color="#67e8f9" fontWeight="bold" anchorX="left" anchorY="top" maxWidth={1.12}>
                    Fungsi
                  </Text>
                  <Text
                    position={[-0.56, -0.055, 0]}
                    fontSize={0.028}
                    color={vrUiTokens.colors.textPrimary}
                    anchorX="left"
                    anchorY="top"
                    maxWidth={1.12}
                    lineHeight={1.22}
                  >
                    {displayBody}
                  </Text>

                  <Text position={[-0.56, -0.26, 0]} fontSize={0.024} color="#fbbf24" fontWeight="bold" anchorX="left" anchorY="top" maxWidth={1.12}>
                    Risiko
                  </Text>
                  <Text
                    position={[-0.56, -0.33, 0]}
                    fontSize={0.026}
                    color="#fecaca"
                    anchorX="left"
                    anchorY="top"
                    maxWidth={0.88}
                    lineHeight={1.22}
                  >
                    {displayRisk}
                  </Text>
                </>
              )}

              <Interactive onSelect={handleToggle}>
                <group
                  position={[
                    panelWidth / 2 - (compactSections ? 0.14 : 0.24),
                    -panelHeight / 2 + (compactSections ? 0.045 : 0.12),
                    0,
                  ]}
                  onClick={handleToggle}
                  userData={{ interactive: true, onClick: handleToggle }}
                >
                  <RoundedBox args={compactSections ? [0.16, 0.036, 0.016] : [0.31, 0.082, 0.018]} radius={0.014}>
                    <meshStandardMaterial color="#334155" roughness={0.45} />
                  </RoundedBox>
                  <Text position={[0, 0, 0.018]} fontSize={compactSections ? 0.011 : 0.021} color="#ffffff" fontWeight="bold">
                    CLOSE
                  </Text>
                </group>
              </Interactive>
            </VRPanel>
        </group>
      )}
    </group>
  );
};

export default ProductionHotspot;
