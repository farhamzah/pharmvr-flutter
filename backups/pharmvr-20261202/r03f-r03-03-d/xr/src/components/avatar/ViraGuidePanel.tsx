/**
 * ViraGuidePanel — Vira AI Guidance Panel
 * 
 * A floating panel that shows messages from Vira, the AI guide.
 * Supports multiple modes for different pedagogical contexts.
 * 
 * Usage:
 *   <ViraGuidePanel message="Selamat datang di Lobby PharmVR!" mode="briefing" />
 *   <ViraGuidePanel message="Perhatikan tekanan ruang!" mode="warning" />
 */

import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';

type ViraMode = 'briefing' | 'hint' | 'warning' | 'reflection' | 'motivation';

interface ViraGuidePanelProps {
  message: string;
  mode: ViraMode;
  position?: [number, number, number];
  visible?: boolean;
}

const MODE_STYLES: Record<ViraMode, { bg: string; accent: string; icon: string; label: string }> = {
  briefing: { bg: '#0f172a', accent: '#38bdf8', icon: '📋', label: 'BRIEFING' },
  hint: { bg: '#1e293b', accent: '#a78bfa', icon: '💡', label: 'HINT' },
  warning: { bg: '#1c1917', accent: '#f59e0b', icon: '⚠️', label: 'PERHATIAN' },
  reflection: { bg: '#0f172a', accent: '#34d399', icon: '🪞', label: 'REFLEKSI' },
  motivation: { bg: '#1e1b4b', accent: '#818cf8', icon: '⭐', label: 'MOTIVASI' },
};

const ViraGuidePanel: React.FC<ViraGuidePanelProps> = ({
  message,
  mode,
  position = [0, 2.2, -2],
  visible = true,
}) => {
  if (!visible) return null;

  const style = MODE_STYLES[mode];

  return (
    <group position={position}>
      {/* Panel background */}
      <RoundedBox args={[1.6, 0.4, 0.03]} radius={0.02}>
        <meshStandardMaterial color={style.bg} transparent opacity={0.92} />
      </RoundedBox>

      {/* Accent line top */}
      <mesh position={[0, 0.18, 0.02]}>
        <planeGeometry args={[1.55, 0.006]} />
        <meshBasicMaterial color={style.accent} />
      </mesh>

      {/* Avatar indicator */}
      <mesh position={[-0.7, 0.08, 0.02]}>
        <circleGeometry args={[0.04, 16]} />
        <meshBasicMaterial color={style.accent} />
      </mesh>
      <Text position={[-0.62, 0.08, 0.025]} fontSize={0.025} color={style.accent} anchorX="left" fontWeight="bold">
        VIRA — {style.label}
      </Text>

      {/* Message */}
      <Text
        position={[-0.72, -0.04, 0.025]}
        fontSize={0.028}
        color="#e2e8f0"
        anchorX="left"
        maxWidth={1.4}
        textAlign="left"
      >
        {style.icon} {message}
      </Text>
    </group>
  );
};

export default ViraGuidePanel;
