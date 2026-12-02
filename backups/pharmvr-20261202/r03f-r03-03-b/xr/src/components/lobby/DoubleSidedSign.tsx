import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/**
 * DoubleSidedSign — renders a sign readable from both front and back.
 *
 * The back face text is mirrored on the X axis so it reads correctly
 * when viewed from behind (not reversed/mirrored).
 */
export const DoubleSidedSign: React.FC<{
    text: string;
    subText?: string;
    position?: [number, number, number];
    rotation?: [number, number, number];
    width?: number;
    height?: number;
    bgColor?: string;
    textColor?: string;
    subTextColor?: string;
    fontSize?: number;
    subFontSize?: number;
}> = ({
    text,
    subText,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    width = 2.0,
    height = 0.45,
    bgColor = '#0f172a',
    textColor = '#38bdf8',
    subTextColor = '#94a3b8',
    fontSize = 0.1,
    subFontSize = 0.065,
}) => {
        const depth = 0.04;
        const textZ = depth / 2 + 0.008;

        return (
            <group position={position} rotation={rotation}>
                {/* Sign body */}
                <RoundedBox args={[width, height, depth]} radius={0.025} smoothness={3}>
                    <meshStandardMaterial color={bgColor} roughness={0.45} side={THREE.DoubleSide} />
                </RoundedBox>

                {/* Front face text */}
                <group position={[0, 0, textZ]}>
                    <Text
                        position={[0, subText ? fontSize * 0.4 : 0, 0]}
                        fontSize={fontSize}
                        color={textColor}
                        fontWeight="bold"
                        anchorX="center"
                        anchorY="middle"
                        maxWidth={width - 0.12}
                        textAlign="center"
                    >
                        {text}
                    </Text>
                    {subText && (
                        <Text
                            position={[0, -subFontSize * 0.9, 0]}
                            fontSize={subFontSize}
                            color={subTextColor}
                            anchorX="center"
                            anchorY="middle"
                            maxWidth={width - 0.12}
                            textAlign="center"
                        >
                            {subText}
                        </Text>
                    )}
                </group>

                {/* Back face text — rotated 180° on Y so it reads correctly from behind */}
                <group position={[0, 0, -textZ]} rotation={[0, Math.PI, 0]}>
                    <Text
                        position={[0, subText ? fontSize * 0.4 : 0, 0]}
                        fontSize={fontSize}
                        color={textColor}
                        fontWeight="bold"
                        anchorX="center"
                        anchorY="middle"
                        maxWidth={width - 0.12}
                        textAlign="center"
                    >
                        {text}
                    </Text>
                    {subText && (
                        <Text
                            position={[0, -subFontSize * 0.9, 0]}
                            fontSize={subFontSize}
                            color={subTextColor}
                            anchorX="center"
                            anchorY="middle"
                            maxWidth={width - 0.12}
                            textAlign="center"
                        >
                            {subText}
                        </Text>
                    )}
                </group>
            </group>
        );
    };
