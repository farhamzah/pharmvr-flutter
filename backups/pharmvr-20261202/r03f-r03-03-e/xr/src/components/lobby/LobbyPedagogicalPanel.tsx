import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

/**
 * LobbyPedagogicalPanel — TPACK, CAMIL, and Cognitive Apprenticeship framework panel.
 * Informational only. Relevant for academic presentation / disertasi.
 */

type Framework = {
    id: string;
    title: string;
    subtitle: string;
    color: string;
    points: string[];
};

const FRAMEWORKS: Framework[] = [
    {
        id: 'tpack',
        title: 'TPACK',
        subtitle: 'Technology + Pedagogy + Content',
        color: '#0ea5e9',
        points: [
            'TK: WebXR, 3D scene, session tracking',
            'PK: Guided workflow, reflection, checklist',
            'CK: CPOB/GMP, proses produksi tablet',
        ],
    },
    {
        id: 'camil',
        title: 'CAMIL',
        subtitle: 'Immersive Learning Model',
        color: '#22c55e',
        points: [
            'Presence: lingkungan produksi realistis',
            'Agency: mahasiswa mengendalikan alur',
            'Cognitive Load: info bertahap per station',
        ],
    },
    {
        id: 'ca',
        title: 'Cognitive Apprenticeship',
        subtitle: 'Situated Learning Framework',
        color: '#a78bfa',
        points: [
            'Modeling: Vira mendemonstrasikan proses',
            'Coaching: feedback & hint per langkah',
            'Reflection: pertanyaan CPOB di akhir scene',
        ],
    },
];

export const LobbyPedagogicalPanel: React.FC<{
    position?: [number, number, number];
    rotation?: [number, number, number];
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => {
    const [activeId, setActiveId] = useState<string | null>(null);
    const active = FRAMEWORKS.find(f => f.id === activeId) ?? null;

    return (
        <group position={position} rotation={rotation}>
            {/* Panel background */}
            <RoundedBox args={[3.6, 3.0, 0.07]} radius={0.05}>
                <meshStandardMaterial color="#07111f" roughness={0.34} metalness={0.16} emissive="#082f49" emissiveIntensity={0.06} />
            </RoundedBox>

            {/* Title */}
            <Text position={[0, 1.3, 0.055]} fontSize={0.12} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
                LEARNING FRAMEWORK
            </Text>
            <mesh position={[0, 1.18, 0.055]}>
                <planeGeometry args={[3.2, 0.008]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
            </mesh>
            <Text position={[0, 1.06, 0.04]} fontSize={0.065} color="#64748b" anchorX="center">
                Klik framework untuk detail
            </Text>

            {/* Framework buttons */}
            {FRAMEWORKS.map((fw, i) => {
                const isActive = activeId === fw.id;
                const y = 0.62 - i * 0.52;
                return (
                    <group key={fw.id} position={[0, y, 0.04]}>
                        <UnifiedInteractable id={`learning-framework-${fw.id}`} label={fw.title} onSelect={() => setActiveId(isActive ? null : fw.id)} dwellMs={3000}>
                                <RoundedBox args={[3.2, 0.42, 0.025]} radius={0.025}>
                                    <meshStandardMaterial
                                        color={isActive ? fw.color : '#1e293b'}
                                        roughness={0.5}
                                        emissive={isActive ? fw.color : '#000000'}
                                        emissiveIntensity={isActive ? 0.15 : 0}
                                    />
                                </RoundedBox>
                                {/* Color dot */}
                                <mesh position={[-1.45, 0.06, 0.018]}>
                                    <circleGeometry args={[0.06, 16]} />
                                    <meshBasicMaterial color={fw.color} />
                                </mesh>
                                <Text position={[-1.25, 0.08, 0.018]} fontSize={0.1} color="#ffffff" fontWeight="bold" anchorX="left">
                                    {fw.title}
                                </Text>
                                <Text position={[-1.25, -0.1, 0.018]} fontSize={0.065} color="#94a3b8" anchorX="left" maxWidth={2.8}>
                                    {fw.subtitle}
                                </Text>
                        </UnifiedInteractable>
                    </group>
                );
            })}

            {/* Detail panel */}
            <group position={[0, -1.1, 0.04]}>
                <RoundedBox args={[3.2, 0.72, 0.02]} radius={0.02}>
                    <meshStandardMaterial color="#0a1628" roughness={0.6} />
                </RoundedBox>
                {active ? (
                    <>
                        <Text position={[-1.45, 0.24, 0.015]} fontSize={0.085} color={active.color} fontWeight="bold" anchorX="left">
                            {active.title}
                        </Text>
                        {active.points.map((pt, i) => (
                            <Text
                                key={i}
                                position={[-1.45, 0.06 - i * 0.18, 0.015]}
                                fontSize={0.068}
                                color="#e2e8f0"
                                anchorX="left"
                                maxWidth={3.0}
                            >
                                • {pt}
                            </Text>
                        ))}
                    </>
                ) : (
                    <Text position={[0, 0, 0.015]} fontSize={0.075} color="#475569" anchorX="center" anchorY="middle">
                        Pilih framework di atas untuk detail.
                    </Text>
                )}
            </group>
        </group>
    );
};
