/**
 * VRInfoPanel — In-VR Information Panel
 * 
 * A floating panel that displays CPOB/GMP information when a hotspot is active.
 * Positioned near the camera for readability in VR.
 * Fires HOTSPOT_COMPLETED when user clicks "Saya Mengerti".
 * 
 * Usage:
 *   <VRInfoPanel
 *     hotspotId="pressure-gauge-01"
 *     sceneId="production-corridor"
 *     title="Pressure Cascade"
 *     description="Tekanan antar ruang produksi harus..."
 *     cpobRelevance="CPOB Bab 3: Bangunan dan Fasilitas"
 *     riskIfIgnored="Kontaminasi silang antar kelas ruang"
 *   />
 */

import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../stores/useAppStore';
import { TrackingEvents } from '../../core/events/trackingService';

interface VRInfoPanelProps {
  hotspotId: string;
  sceneId: string;
  title: string;
  description: string;
  cpobRelevance: string;
  riskIfIgnored: string;
  position?: [number, number, number];
}

const VRInfoPanel: React.FC<VRInfoPanelProps> = ({
  hotspotId,
  sceneId,
  title,
  description,
  cpobRelevance,
  riskIfIgnored,
  position = [0, 1.6, -1.5],
}) => {
  const { activeHotspot, setActiveHotspot } = useAppStore();

  // Only render when this hotspot is active
  if (activeHotspot !== hotspotId) return null;

  const handleDismiss = () => {
    TrackingEvents.hotspotCompleted(sceneId, hotspotId);
    setActiveHotspot(null);
  };

  return (
    <group position={position}>
      {/* Background panel */}
      <RoundedBox args={[1.4, 1.0, 0.04]} radius={0.03} castShadow>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.95} roughness={0.3} />
      </RoundedBox>

      {/* Header bar */}
      <mesh position={[0, 0.42, 0.025]}>
        <planeGeometry args={[1.35, 0.12]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>
      <Text position={[0, 0.42, 0.03]} fontSize={0.05} color="#ffffff" fontWeight="bold">
        {title}
      </Text>

      {/* Description */}
      <Text
        position={[-0.62, 0.22, 0.03]}
        fontSize={0.03}
        color="#e2e8f0"
        anchorX="left"
        maxWidth={1.2}
        textAlign="left"
      >
        {description}
      </Text>

      {/* CPOB Relevance */}
      <mesh position={[0, -0.02, 0.025]}>
        <planeGeometry args={[1.3, 0.002]} />
        <meshBasicMaterial color="#334155" />
      </mesh>
      <Text
        position={[-0.62, -0.08, 0.03]}
        fontSize={0.025}
        color="#38bdf8"
        anchorX="left"
        fontWeight="bold"
      >
        📋 Relevansi CPOB:
      </Text>
      <Text
        position={[-0.62, -0.12, 0.03]}
        fontSize={0.025}
        color="#94a3b8"
        anchorX="left"
        maxWidth={1.2}
      >
        {cpobRelevance}
      </Text>

      {/* Risk if Ignored */}
      <Text
        position={[-0.62, -0.2, 0.03]}
        fontSize={0.025}
        color="#f87171"
        anchorX="left"
        fontWeight="bold"
      >
        ⚠️ Risiko jika diabaikan:
      </Text>
      <Text
        position={[-0.62, -0.24, 0.03]}
        fontSize={0.025}
        color="#fca5a5"
        anchorX="left"
        maxWidth={1.2}
      >
        {riskIfIgnored}
      </Text>

      {/* Dismiss button */}
      <group
        position={[0, -0.38, 0.03]}
        onClick={handleDismiss}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}
      >
        <RoundedBox args={[0.5, 0.1, 0.02]} radius={0.02}>
          <meshStandardMaterial color="#22c55e" />
        </RoundedBox>
        <Text position={[0, 0, 0.015]} fontSize={0.03} color="#ffffff" fontWeight="bold">
          ✓ Saya Mengerti
        </Text>
      </group>
    </group>
  );
};

export default VRInfoPanel;
