import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';

/**
 * LobbyDeviceInfoPanel — Device support info with accurate hand tracking note.
 */

const DEVICE_ROWS = [
    {
        icon: '💻',
        label: 'Desktop',
        desc: 'WASD + Mouse Drag + Shift Run',
        color: '#38bdf8',
    },
    {
        icon: '📱',
        label: 'Mobile',
        desc: 'Touch Look + Joystick + Tap',
        color: '#22c55e',
    },
    {
        icon: '👓',
        label: 'Cardboard',
        desc: 'Gaze Pointer + 3s Dwell',
        color: '#f59e0b',
    },
    {
        icon: '🥽',
        label: 'Meta Quest',
        desc: 'Controller Ray — Recommended',
        color: '#a78bfa',
    },
    {
        icon: '🤲',
        label: 'Hand Track',
        desc: 'Experimental — Gaze fallback',
        color: '#64748b',
    },
];

export const LobbyDeviceInfoPanel: React.FC<{
    position?: [number, number, number];
    rotation?: [number, number, number];
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => (
    <group position={position} rotation={rotation}>
        <RoundedBox args={[2.4, 2.6, 0.06]} radius={0.045}>
            <meshStandardMaterial color="#07111f" roughness={0.34} metalness={0.16} emissive="#082f49" emissiveIntensity={0.06} />
        </RoundedBox>

        <Text position={[0, 1.1, 0.055]} fontSize={0.1} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
            DEVICE SUPPORT
        </Text>
        <mesh position={[0, 0.98, 0.055]}>
            <planeGeometry args={[2.1, 0.007]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.78} />
        </mesh>

        {DEVICE_ROWS.map((row, i) => (
            <group key={row.label} position={[0, 0.68 - i * 0.42, 0.04]}>
                {/* Color dot */}
                <mesh position={[-1.0, 0.04, 0]}>
                    <circleGeometry args={[0.04, 16]} />
                    <meshBasicMaterial color={row.color} />
                </mesh>
                <Text position={[-0.85, 0.06, 0]} fontSize={0.085} color="#e2e8f0" anchorX="left" fontWeight="bold">
                    {row.icon} {row.label}
                </Text>
                <Text position={[-0.85, -0.1, 0]} fontSize={0.065} color="#64748b" anchorX="left">
                    {row.desc}
                </Text>
            </group>
        ))}
    </group>
);
