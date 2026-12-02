import React, { useRef } from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import * as THREE from 'three';

/**
 * LobbyDoubleDoor — Premium 3D double sliding glass door.
 * Full depth frame, realistic glass with reflections, kick plates,
 * handles with depth, LED accents, overhead signage.
 */
export const LobbyDoubleDoor: React.FC<{
    position: [number, number, number];
    rotation?: [number, number, number];
    label?: string;
    subLabel?: string;
    color?: string;
}> = ({
    position,
    rotation = [0, 0, 0],
    label = 'MAIN ENTRANCE',
    subLabel = 'PharmVR Training Hub',
    color = '#1e3a8a',
}) => {
        const ledRef1 = useRef<THREE.Mesh>(null);
        const ledRef2 = useRef<THREE.Mesh>(null);

        useFrame(({ clock }) => {
            const t = clock.elapsedTime;
            const pulse = 0.5 + Math.sin(t * 2) * 0.25;
            if (ledRef1.current) (ledRef1.current.material as THREE.MeshBasicMaterial).opacity = pulse;
            if (ledRef2.current) (ledRef2.current.material as THREE.MeshBasicMaterial).opacity = pulse;
        });

        const doorW = 1.05;
        const doorH = 2.4;
        const doorDepth = 0.08;
        const frameT = 0.08;
        const frameDepth = 0.2;
        const totalW = doorW * 2 + frameT * 3;
        const surroundW = totalW + 1.1;
        const surroundH = doorH + 0.95;
        const revealDepth = 0.42;

        return (
            <group position={position} rotation={rotation}>

                {/* ── WALL SURROUND — gives depth context ── */}
                <mesh position={[0, surroundH / 2 - 0.02, -0.38]}>
                    <boxGeometry args={[surroundW + 0.2, surroundH + 0.18, 0.08]} />
                    <meshStandardMaterial color="#eef3f7" roughness={0.74} metalness={0.02} />
                </mesh>

                {/* Architectural portal mass and recessed shadow aperture */}
                <mesh position={[0, surroundH / 2 - 0.02, -0.24]}>
                    <boxGeometry args={[surroundW, surroundH, 0.16]} />
                    <meshStandardMaterial color="#dfe7ee" roughness={0.66} metalness={0.04} />
                </mesh>
                <mesh position={[0, doorH / 2 + 0.02, -0.12]}>
                    <boxGeometry args={[totalW + 0.42, doorH + 0.26, 0.055]} />
                    <meshStandardMaterial color="#07111f" roughness={0.55} metalness={0.12} />
                </mesh>
                <mesh position={[-totalW / 2 - 0.18, doorH / 2, 0.06]}>
                    <boxGeometry args={[0.22, doorH + 0.42, revealDepth]} />
                    <meshStandardMaterial color="#c5d0da" roughness={0.34} metalness={0.42} />
                </mesh>
                <mesh position={[totalW / 2 + 0.18, doorH / 2, 0.06]}>
                    <boxGeometry args={[0.22, doorH + 0.42, revealDepth]} />
                    <meshStandardMaterial color="#c5d0da" roughness={0.34} metalness={0.42} />
                </mesh>
                <mesh position={[0, doorH + 0.18, 0.06]}>
                    <boxGeometry args={[totalW + 0.58, 0.28, revealDepth]} />
                    <meshStandardMaterial color="#c5d0da" roughness={0.34} metalness={0.42} />
                </mesh>
                <mesh position={[-totalW / 2 - 0.045, doorH / 2, 0.285]}>
                    <boxGeometry args={[0.035, doorH + 0.08, 0.02]} />
                    <meshBasicMaterial color="#020617" />
                </mesh>
                <mesh position={[totalW / 2 + 0.045, doorH / 2, 0.285]}>
                    <boxGeometry args={[0.035, doorH + 0.08, 0.02]} />
                    <meshBasicMaterial color="#020617" />
                </mesh>
                <mesh position={[0, doorH + 0.04, 0.285]}>
                    <boxGeometry args={[totalW + 0.08, 0.035, 0.02]} />
                    <meshBasicMaterial color="#020617" />
                </mesh>

                {/* ── OUTER FRAME — thick 3D stainless steel ── */}
                {/* Left jamb */}
                <mesh position={[-totalW / 2 - frameT / 2, doorH / 2, 0]}>
                    <boxGeometry args={[frameT, doorH + 0.15, frameDepth]} />
                    <meshStandardMaterial color="#4a5568" roughness={0.2} metalness={0.8} />
                </mesh>
                {/* Right jamb */}
                <mesh position={[totalW / 2 + frameT / 2, doorH / 2, 0]}>
                    <boxGeometry args={[frameT, doorH + 0.15, frameDepth]} />
                    <meshStandardMaterial color="#4a5568" roughness={0.2} metalness={0.8} />
                </mesh>
                {/* Top header beam */}
                <mesh position={[0, doorH + 0.08, 0]}>
                    <boxGeometry args={[totalW + frameT * 2 + 0.02, 0.15, frameDepth]} />
                    <meshStandardMaterial color="#4a5568" roughness={0.2} metalness={0.8} />
                </mesh>
                {/* Center divider */}
                <mesh position={[0, doorH / 2, 0]}>
                    <boxGeometry args={[frameT * 0.7, doorH, frameDepth * 0.8]} />
                    <meshStandardMaterial color="#4a5568" roughness={0.2} metalness={0.8} />
                </mesh>
                {/* Floor threshold */}
                <mesh position={[0, 0.018, 0.12]}>
                    <boxGeometry args={[totalW + 0.46, 0.036, 0.56]} />
                    <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.7} />
                </mesh>
                <mesh position={[0, 0.045, 0.51]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[totalW + 0.2, 0.46]} />
                    <meshBasicMaterial color={color} transparent opacity={0.1} />
                </mesh>

                {/* ── LEFT DOOR LEAF ── */}
                <group position={[-doorW / 2 - frameT / 2, doorH / 2, 0]}>
                    {/* Door panel body — full 3D depth */}
                    <RoundedBox args={[doorW, doorH, doorDepth]} radius={0.022} smoothness={3}>
                        <meshPhysicalMaterial color="#dbe5ee" roughness={0.24} metalness={0.12} clearcoat={0.42} clearcoatRoughness={0.18} />
                    </RoundedBox>

                    <mesh position={[-doorW / 2 + 0.04, 0, doorDepth / 2 + 0.012]}>
                        <boxGeometry args={[0.03, doorH - 0.14, 0.016]} />
                        <meshStandardMaterial color="#cbd5df" roughness={0.22} metalness={0.5} />
                    </mesh>
                    <mesh position={[doorW / 2 - 0.04, 0, doorDepth / 2 + 0.012]}>
                        <boxGeometry args={[0.03, doorH - 0.14, 0.016]} />
                        <meshStandardMaterial color="#cbd5df" roughness={0.22} metalness={0.5} />
                    </mesh>
                    <mesh position={[0, doorH * 0.06, doorDepth / 2 + 0.016]}>
                        <boxGeometry args={[doorW - 0.18, 0.024, 0.012]} />
                        <meshBasicMaterial color="#0f172a" transparent opacity={0.34} />
                    </mesh>
                    <RoundedBox position={[0, -doorH * 0.29, doorDepth / 2 + 0.012]} args={[doorW - 0.2, 0.42, 0.016]} radius={0.016} smoothness={2}>
                        <meshStandardMaterial color="#e6eef5" roughness={0.28} metalness={0.1} />
                    </RoundedBox>
                    <mesh position={[0, -doorH * 0.46, doorDepth / 2 + 0.026]}>
                        <boxGeometry args={[doorW - 0.24, 0.018, 0.01]} />
                        <meshBasicMaterial color="#dff7ff" transparent opacity={0.36} />
                    </mesh>

                    {/* Glass panel — upper 60%, inset with depth */}
                    <mesh position={[0, doorH * 0.12, 0]}>
                        <boxGeometry args={[doorW - 0.12, doorH * 0.58, doorDepth + 0.01]} />
                        <meshPhysicalMaterial
                            color="#8fb8d4"
                            transparent
                            opacity={0.35}
                            roughness={0.05}
                            metalness={0.1}
                            clearcoat={1.0}
                            clearcoatRoughness={0.05}
                            reflectivity={0.9}
                        />
                    </mesh>

                    {/* Glass frame border — aluminium */}
                    {/* Top */}
                    <mesh position={[0, doorH * 0.12 + doorH * 0.29 + 0.02, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[doorW - 0.08, 0.03, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>
                    {/* Bottom */}
                    <mesh position={[0, doorH * 0.12 - doorH * 0.29 - 0.02, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[doorW - 0.08, 0.03, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>
                    {/* Left */}
                    <mesh position={[-(doorW - 0.12) / 2 - 0.02, doorH * 0.12, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[0.03, doorH * 0.58 + 0.04, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>
                    {/* Right */}
                    <mesh position={[(doorW - 0.12) / 2 + 0.02, doorH * 0.12, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[0.03, doorH * 0.58 + 0.04, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>

                    {/* Kick plate — bottom solid panel */}
                    <mesh position={[0, -doorH / 2 + 0.22, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[doorW - 0.08, 0.4, 0.015]} />
                        <meshStandardMaterial color="#64748b" roughness={0.25} metalness={0.65} />
                    </mesh>

                    {/* Handle — 3D bar with mounting plates */}
                    <group position={[doorW / 2 - 0.12, 0, doorDepth / 2]}>
                        {/* Mounting plates */}
                        <mesh position={[0, 0.08, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
                            <meshStandardMaterial color="#4a5568" roughness={0.15} metalness={0.9} />
                        </mesh>
                        <mesh position={[0, -0.08, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
                            <meshStandardMaterial color="#4a5568" roughness={0.15} metalness={0.9} />
                        </mesh>
                        {/* Handle bar */}
                        <mesh position={[0, 0, 0.035]}>
                            <boxGeometry args={[0.02, 0.22, 0.02]} />
                            <meshStandardMaterial color="#374151" roughness={0.15} metalness={0.9} />
                        </mesh>
                    </group>

                    {/* LED strip — left edge */}
                    <mesh ref={ledRef1} position={[-doorW / 2 + 0.01, 0, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[0.008, doorH * 0.8, 0.005]} />
                        <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
                    </mesh>
                </group>

                {/* ── RIGHT DOOR LEAF ── */}
                <group position={[doorW / 2 + frameT / 2, doorH / 2, 0]}>
                    <RoundedBox args={[doorW, doorH, doorDepth]} radius={0.022} smoothness={3}>
                        <meshPhysicalMaterial color="#dbe5ee" roughness={0.24} metalness={0.12} clearcoat={0.42} clearcoatRoughness={0.18} />
                    </RoundedBox>

                    <mesh position={[-doorW / 2 + 0.04, 0, doorDepth / 2 + 0.012]}>
                        <boxGeometry args={[0.03, doorH - 0.14, 0.016]} />
                        <meshStandardMaterial color="#cbd5df" roughness={0.22} metalness={0.5} />
                    </mesh>
                    <mesh position={[doorW / 2 - 0.04, 0, doorDepth / 2 + 0.012]}>
                        <boxGeometry args={[0.03, doorH - 0.14, 0.016]} />
                        <meshStandardMaterial color="#cbd5df" roughness={0.22} metalness={0.5} />
                    </mesh>
                    <mesh position={[0, doorH * 0.06, doorDepth / 2 + 0.016]}>
                        <boxGeometry args={[doorW - 0.18, 0.024, 0.012]} />
                        <meshBasicMaterial color="#0f172a" transparent opacity={0.34} />
                    </mesh>
                    <RoundedBox position={[0, -doorH * 0.29, doorDepth / 2 + 0.012]} args={[doorW - 0.2, 0.42, 0.016]} radius={0.016} smoothness={2}>
                        <meshStandardMaterial color="#e6eef5" roughness={0.28} metalness={0.1} />
                    </RoundedBox>
                    <mesh position={[0, -doorH * 0.46, doorDepth / 2 + 0.026]}>
                        <boxGeometry args={[doorW - 0.24, 0.018, 0.01]} />
                        <meshBasicMaterial color="#dff7ff" transparent opacity={0.36} />
                    </mesh>

                    {/* Glass panel */}
                    <mesh position={[0, doorH * 0.12, 0]}>
                        <boxGeometry args={[doorW - 0.12, doorH * 0.58, doorDepth + 0.01]} />
                        <meshPhysicalMaterial
                            color="#8fb8d4"
                            transparent
                            opacity={0.35}
                            roughness={0.05}
                            metalness={0.1}
                            clearcoat={1.0}
                            clearcoatRoughness={0.05}
                            reflectivity={0.9}
                        />
                    </mesh>

                    {/* Glass frame border */}
                    <mesh position={[0, doorH * 0.12 + doorH * 0.29 + 0.02, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[doorW - 0.08, 0.03, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>
                    <mesh position={[0, doorH * 0.12 - doorH * 0.29 - 0.02, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[doorW - 0.08, 0.03, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>
                    <mesh position={[-(doorW - 0.12) / 2 - 0.02, doorH * 0.12, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[0.03, doorH * 0.58 + 0.04, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>
                    <mesh position={[(doorW - 0.12) / 2 + 0.02, doorH * 0.12, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[0.03, doorH * 0.58 + 0.04, 0.02]} />
                        <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.7} />
                    </mesh>

                    {/* Kick plate */}
                    <mesh position={[0, -doorH / 2 + 0.22, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[doorW - 0.08, 0.4, 0.015]} />
                        <meshStandardMaterial color="#64748b" roughness={0.25} metalness={0.65} />
                    </mesh>

                    {/* Handle */}
                    <group position={[-doorW / 2 + 0.12, 0, doorDepth / 2]}>
                        <mesh position={[0, 0.08, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
                            <meshStandardMaterial color="#4a5568" roughness={0.15} metalness={0.9} />
                        </mesh>
                        <mesh position={[0, -0.08, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                            <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
                            <meshStandardMaterial color="#4a5568" roughness={0.15} metalness={0.9} />
                        </mesh>
                        <mesh position={[0, 0, 0.035]}>
                            <boxGeometry args={[0.02, 0.22, 0.02]} />
                            <meshStandardMaterial color="#374151" roughness={0.15} metalness={0.9} />
                        </mesh>
                    </group>

                    {/* LED strip — right edge */}
                    <mesh ref={ledRef2} position={[doorW / 2 - 0.01, 0, doorDepth / 2 + 0.005]}>
                        <boxGeometry args={[0.008, doorH * 0.8, 0.005]} />
                        <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
                    </mesh>
                </group>

                {/* ── ACCESS SCANNER ── */}
                <group position={[totalW / 2 + 0.36, 1.1, 0.22]}>
                    <RoundedBox args={[0.18, 0.34, 0.075]} radius={0.02}>
                        <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.4} />
                    </RoundedBox>
                    <mesh position={[0, 0.075, 0.043]}>
                        <planeGeometry args={[0.11, 0.13]} />
                        <meshBasicMaterial color="#0c1a2e" />
                    </mesh>
                    {/* Green indicator */}
                    <mesh position={[0, -0.095, 0.043]}>
                        <planeGeometry args={[0.105, 0.026]} />
                        <meshBasicMaterial color="#22c55e" />
                    </mesh>
                    <mesh position={[0, -0.145, 0.043]}>
                        <planeGeometry args={[0.08, 0.012]} />
                        <meshBasicMaterial color="#38bdf8" transparent opacity={0.72} />
                    </mesh>
                </group>

                {/* ── OVERHEAD SIGNAGE ── */}
                <group position={[0, doorH + 0.38, 0]}>
                    <mesh>
                        <boxGeometry args={[totalW + 0.5, 0.35, 0.08]} />
                        <meshStandardMaterial color="#07111f" roughness={0.38} metalness={0.22} emissive={color} emissiveIntensity={0.08} />
                    </mesh>
                    {/* White accent line */}
                    <mesh position={[0, -0.16, 0.042]}>
                        <boxGeometry args={[totalW + 0.4, 0.015, 0.005]} />
                        <meshBasicMaterial color="#bae6fd" />
                    </mesh>
                    <Text position={[0, 0.05, 0.045]} fontSize={0.1} color="#ffffff" fontWeight="bold" anchorX="center">
                        {label}
                    </Text>
                    <Text position={[0, -0.08, 0.045]} fontSize={0.06} color="#bae6fd" anchorX="center">
                        {subLabel}
                    </Text>
                    {/* Back side text */}
                    <Text position={[0, 0.05, -0.045]} fontSize={0.1} color="#ffffff" fontWeight="bold" anchorX="center" rotation={[0, Math.PI, 0]}>
                        {label}
                    </Text>
                    <Text position={[0, -0.08, -0.045]} fontSize={0.06} color="#bae6fd" anchorX="center" rotation={[0, Math.PI, 0]}>
                        {subLabel}
                    </Text>
                </group>

                {/* ── FLOOR ENTRY MARKER ── */}
                <mesh position={[0, 0.003, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[totalW + 0.2, 0.6]} />
                    <meshBasicMaterial color="#1e3a8a" transparent opacity={0.12} />
                </mesh>
                <mesh position={[0, 0.004, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.5, 0.54, 32]} />
                    <meshBasicMaterial color="#38bdf8" transparent opacity={0.2} />
                </mesh>

                {/* ── Ambient glow from door ── */}
                <pointLight position={[0, doorH / 2, 0.5]} color="#38bdf8" intensity={0.15} distance={3} />
            </group>
        );
    };
