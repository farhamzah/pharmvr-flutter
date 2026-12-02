import React, { useEffect, useRef } from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import * as THREE from 'three';

/**
 * LobbyLockedToast — 3D toast notification for locked scene attempts.
 * Replaces the browser alert() with a non-blocking 3D message.
 * Auto-fades after 2.5 seconds.
 */
export const LobbyLockedToast: React.FC<{
    message: string;
    visible: boolean;
    position?: [number, number, number];
}> = ({ message, visible, position = [0, 2.8, 0] }) => {
    const groupRef = useRef<THREE.Group>(null);
    const opacity = useRef(0);
    const timer = useRef(0);

    useEffect(() => {
        if (visible) {
            opacity.current = 1;
            timer.current = 0;
        }
    }, [visible]);

    useFrame((_, delta) => {
        if (!groupRef.current) return;
        if (visible || opacity.current > 0) {
            timer.current += delta;
            if (timer.current > 2.0) {
                opacity.current = Math.max(0, opacity.current - delta * 2);
            }
            groupRef.current.visible = opacity.current > 0.01;
        } else {
            groupRef.current.visible = false;
        }
    });

    return (
        <group ref={groupRef} position={position} visible={false}>
            <RoundedBox args={[3.2, 0.5, 0.04]} radius={0.03}>
                <meshStandardMaterial color="#7f1d1d" roughness={0.5} transparent opacity={0.92} />
            </RoundedBox>
            <Text position={[0, 0.06, 0.025]} fontSize={0.1} color="#fca5a5" fontWeight="bold" anchorX="center">
                🔒 Scene Terkunci
            </Text>
            <Text position={[0, -0.1, 0.025]} fontSize={0.065} color="#fecaca" anchorX="center" maxWidth={3.0}>
                {message}
            </Text>
        </group>
    );
};
