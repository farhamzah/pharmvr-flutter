import { useMemo } from 'react';
import * as THREE from 'three';
import { Text, RoundedBox, useTexture } from '@react-three/drei';

type FeatureBackdropProps = {
    position?: [number, number, number];
};

export default function FeatureBackdrop({ 
    position = [0, 1.55, -5.0]
}: FeatureBackdropProps) {
    // Load branding texture
    const logoTexture = useTexture('/assets/logo.png');
    
    // Calculate aspect ratio for logo
    const aspect = logoTexture.image ? logoTexture.image.width / logoTexture.image.height : 1;
    const logoWidth = 0.95; // Mengecilkan sedikit (dari 1.05 ke 0.95)
    const logoHeight = logoWidth / aspect;

    // --- ARCHITECTURAL DIMENSIONS ---
    const columns = 7;
    const rows = 4;
    const outerWallWidth = 6.8;
    const outerWallHeight = 3.25;
    const centerFeatureWidth = 5.6;
    const centerFeatureHeight = 2.85;

    // Premium white stone palette (Pharmaceutical Clean)
    const stonePalette = [
        '#e8ecef', '#dde2e6', '#d4d9de',
        '#ccd2d7', '#e2e6ea', '#f0f2f4',
        '#d8dde2', '#e5e9ec'
    ];

    // Procedural Stone Tiles with natural variations
    const tiles = useMemo(() => {
        const temp = [];
        const colW = centerFeatureWidth / columns;
        const rowH = centerFeatureHeight / rows;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < columns; c++) {
                const zOffset = (Math.random() - 0.5) * 0.008;
                const tiltX = (Math.random() - 0.5) * 0.002;
                const tiltY = (Math.random() - 0.5) * 0.002;
                const color = stonePalette[Math.floor(Math.random() * stonePalette.length)];

                temp.push({
                    pos: [(c - (columns - 1) / 2) * colW, (r - (rows - 1) / 2) * rowH, zOffset],
                    rot: [tiltX, tiltY, 0],
                    size: [colW - 0.012, rowH - 0.012, 0.04],
                    color
                });
            }
        }
        return temp;
    }, []);

    return (
        <group position={position}>
            {/* 1. OUTER BASE STRUCTURE — White Clinical */}
            <mesh position={[0, 0, -0.1]} receiveShadow>
                <boxGeometry args={[outerWallWidth, outerWallHeight, 0.1]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
            </mesh>

            {/* 2. RECESSED CENTER AREA — Light Stone Panel */}
            <group position={[0, 0, -0.02]}>
                <mesh position={[0, 0, -0.03]}>
                    <planeGeometry args={[centerFeatureWidth + 0.02, centerFeatureHeight + 0.02]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.8} />
                </mesh>

                {tiles.map((tile, i) => (
                    <mesh key={i} position={tile.pos as any} rotation={tile.rot as any} castShadow receiveShadow>
                        <boxGeometry args={tile.size as any} />
                        <meshStandardMaterial color={tile.color} roughness={0.75} metalness={0.02} />
                    </mesh>
                ))}

                {/* Accent Lines — Pharmaceutical Blue */}
                <mesh position={[0, centerFeatureHeight / 2 - 0.01, 0.045]}>
                    <planeGeometry args={[centerFeatureWidth, 0.012]} />
                    <meshBasicMaterial color="#0369a1" transparent opacity={0.7} />
                </mesh>
                <mesh position={[0, -(centerFeatureHeight / 2 - 0.01), 0.045]}>
                    <planeGeometry args={[centerFeatureWidth, 0.012]} />
                    <meshBasicMaterial color="#059669" transparent opacity={0.7} />
                </mesh>
            </group>

            {/* 3. ARCHITECTURAL SIDE COLUMNS — White */}
            <RoundedBox args={[0.42, outerWallHeight + 0.05, 0.16]} radius={0.04} position={[-(outerWallWidth / 2 - 0.21), 0, 0.02]} castShadow receiveShadow>
                <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </RoundedBox>
            <RoundedBox args={[0.42, outerWallHeight + 0.05, 0.16]} radius={0.04} position={[outerWallWidth / 2 - 0.21, 0, 0.02]} castShadow receiveShadow>
                <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </RoundedBox>

            {/* 4. TOP & BOTTOM TRIMS — Steel Blue */}
            <RoundedBox args={[centerFeatureWidth + 0.1, 0.08, 0.06]} radius={0.01} position={[0, outerWallHeight / 2 - 0.04, 0.08]} castShadow>
                <meshStandardMaterial color="#0369a1" roughness={0.4} />
            </RoundedBox>
            <RoundedBox args={[centerFeatureWidth + 0.1, 0.08, 0.06]} radius={0.01} position={[0, -(outerWallHeight / 2 - 0.04), 0.08]} castShadow>
                <meshStandardMaterial color="#0369a1" roughness={0.4} />
            </RoundedBox>

            {/* 5. BRANDING FOCAL POINT */}
            <group position={[0, 0.1, 0]}>
                {/* Halo cincin subtle */}
                <group position={[0, 0.38, 0.09]}>
                    <mesh>
                        <circleGeometry args={[0.78, 64]} />
                        <meshBasicMaterial color="#dbeafe" transparent opacity={0.12} depthWrite={false} />
                    </mesh>
                    <mesh>
                        <torusGeometry args={[0.75, 0.005, 16, 64]} />
                        <meshBasicMaterial color="#0369a1" transparent opacity={0.4} depthWrite={false} />
                    </mesh>
                </group>

                {/* Logo */}
                <mesh position={[0, 0.38, 0.13]}>
                    <planeGeometry args={[logoWidth, logoHeight]} />
                    <meshBasicMaterial map={logoTexture} transparent opacity={1} toneMapped={false} />
                </mesh>

                {/* PHARMVR TITLE — 3D/Timbul Effect using layering */}
                <group position={[0, -0.22, 0.14]}>
                    {/* Shadow Layer (Timbul Bottom) */}
                    <Text
                        position={[0.008, -0.008, -0.01]}
                        fontSize={0.35}
                        color="#0f172a"
                        anchorX="center"
                        anchorY="middle"
                        fontWeight="bold"
                        letterSpacing={0.01}
                        fillOpacity={0.4}
                    >
                        PharmVR
                    </Text>
                    {/* Main Text */}
                    <Text
                        fontSize={0.35}
                        color="#0369a1"
                        anchorX="center"
                        anchorY="middle"
                        fontWeight="bold"
                        letterSpacing={0.01}
                    >
                        PharmVR
                    </Text>
                </group>

                {/* TAGLINE — Short International & 3D Effect */}
                <group position={[0, -0.48, 0.14]}>
                    {/* Shadow Layer */}
                    <Text
                        position={[0.002, -0.002, -0.005]}
                        fontSize={0.075}
                        color="#000000"
                        anchorX="center"
                        anchorY="middle"
                        letterSpacing={0.15}
                        fontWeight="bold"
                        fillOpacity={0.3}
                    >
                        PRECISION • QUALITY • COMPLIANCE
                    </Text>
                    {/* Main Text */}
                    <Text
                        fontSize={0.075}
                        color="#1e3a5f"
                        anchorX="center"
                        anchorY="middle"
                        letterSpacing={0.15}
                        fontWeight="bold"
                    >
                        FUTURE OF PHARMACEUTICAL TRAINING
                    </Text>
                </group>


            </group>

            {/* Spotlight — Natural White */}
            <spotLight position={[0, 3, 5]} target-position={[0, 0.5, 0]} intensity={0.6} angle={0.5} penumbra={1} color="#f0f9ff" />
        </group>
    );
}
