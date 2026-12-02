import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Group, Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, Float, Text, useAnimations, useGLTF, RoundedBox } from '@react-three/drei';
import { useAppStore } from '../../stores/useAppStore';

type ViraHologramProps = {
    position?: [number, number, number];
    rotation?: [number, number, number];
    scale?: number;
    userName?: string;
    targetHeight?: number;
    bubbleOffset?: [number, number, number];
    viraMessage?: string | null;
};

/**
 * ViraHologram - Senior Implementation
 * Mengintegrasikan Animasi GLB (Idle, Wave) dan Morph Targets (Blink, Smile).
 */
export default function ViraHologram({
    position = [2.35, 0, -2.95],
    rotation = [0, -0.55, 0],
    scale = 1,
    targetHeight = 1.85,
    bubbleOffset = [0, 2.1, 0],
    userName = 'farhamzah',
    viraMessage: propViraMessage,
}: ViraHologramProps) {
    const rootRef = useRef<Group>(null);
    const avatarRef = useRef<Group>(null);
    const blinkRef = useRef({ nextBlink: 2, duration: 0.12, active: false });

    const gltf = useGLTF('/assets/models/vira_hologram.glb');
    
    // Clone scene untuk independensi instance
    const avatarScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
    const { actions, names } = useAnimations(gltf.animations, avatarRef);

    // Global State untuk Vira Chat
    const setViraChatOpen = useAppStore(state => state.setViraChatOpen);
    const viraMessage = useAppStore(state => state.viraMessage);

    // 1. Logic Transform Otomatis (Scale & Offset)
    const modelTransform = useMemo(() => {
        const box = new THREE.Box3().setFromObject(avatarScene);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const originalHeight = size.y || 1;
        const autoScale = targetHeight / originalHeight;

        return {
            autoScale,
            offset: new THREE.Vector3(
                -center.x * autoScale,
                -box.min.y * autoScale + 0.12, // +0.12 offset dari pedestal
                -center.z * autoScale
            ),
        };
    }, [avatarScene, targetHeight]);

    // 2. Lifecycle Animasi (Wave -> Idle)
    useEffect(() => {
        const idleName = names.find(n => n.toLowerCase().includes('idle')) || names[0];
        const waveName = names.find(n => n.toLowerCase().includes('wave')) || names.find(n => n.toLowerCase().includes('greet'));

        if (waveName && actions[waveName]) {
            // Mainkan lambaian tangan sekali saat mount
            actions[waveName].reset().setLoop(THREE.LoopOnce, 1).fadeIn(0.5).play();
            
            // Transisi ke idle setelah wave selesai
            const waveDuration = actions[waveName].getClip().duration;
            const timer = setTimeout(() => {
                if (idleName && actions[idleName]) {
                    actions[idleName].reset().fadeIn(0.8).play();
                }
            }, (waveDuration - 0.5) * 1000);
            
            return () => clearTimeout(timer);
        } else if (idleName && actions[idleName]) {
            actions[idleName].reset().fadeIn(0.5).play();
        }

        // Setup material hologram
        avatarScene.traverse((child) => {
            if ((child as Mesh).isMesh) {
                const mesh = child as Mesh;
                mesh.castShadow = true;
                mesh.frustumCulled = false;
                if (mesh.material) {
                    const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
                    mat.transparent = true;
                    mat.opacity = 0.95;
                    mat.depthWrite = false;
                    if ('emissive' in mat) {
                        mat.emissive = new THREE.Color('#00d4ff');
                        mat.emissiveIntensity = 0.4; // More glow
                    }
                    mesh.material = mat;
                }
            }
        });

        return () => {
            Object.values(actions).forEach(a => a?.fadeOut(0.5).stop());
        };
    }, [actions, avatarScene, names]);

    // 3. Frame-by-frame Logic (Look-at, Blinking, Floating)
    useFrame(({ clock, camera }) => {
        if (!rootRef.current || !avatarRef.current) return;
        const t = clock.elapsedTime;

        // A. Look-at User (Smooth)
        const targetRotY = Math.atan2(
            camera.position.x - rootRef.current.position.x,
            camera.position.z - rootRef.current.position.z
        );
        rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.05);

        // B. Floating & Breathing
        rootRef.current.position.y = position[1] + Math.sin(t * 1.2) * 0.02;
        avatarRef.current.rotation.x = Math.sin(t * 0.8) * 0.01; // subtle sway

        // C. Procedural Blinking & Smile Morph Targets
        const blinkData = blinkRef.current;
        avatarScene.traverse((child) => {
            const mesh = child as Mesh;
            if (mesh.morphTargetInfluences && mesh.morphTargetDictionary) {
                // Smile (Static subtle)
                const smileIdx = mesh.morphTargetDictionary['MouthSmile'] || mesh.morphTargetDictionary['smile'] || mesh.morphTargetDictionary['Smile'];
                if (smileIdx !== undefined) mesh.morphTargetInfluences[smileIdx] = 0.35;

                // Blinking Logic
                if (t > blinkData.nextBlink) {
                    const progress = (t - blinkData.nextBlink) / blinkData.duration;
                    const influence = Math.sin(progress * Math.PI);
                    
                    const blinkIdx = mesh.morphTargetDictionary['eyeBlinkLeft'] || 
                                    mesh.morphTargetDictionary['eyeBlinkRight'] || 
                                    mesh.morphTargetDictionary['Blink'];
                    
                    if (blinkIdx !== undefined) mesh.morphTargetInfluences[blinkIdx] = influence;

                    if (progress >= 1) {
                        blinkData.nextBlink = t + 3 + Math.random() * 2;
                    }
                }
            }
        });
        // D. Proximity Check for Quick Actions
        const distance = rootRef.current.position.distanceTo(camera.position);
        const isNear = distance < 3.5;
        // Kita bisa menyimpan state isNear di store jika ingin komponen lain bereaksi
    });

    return (
        <group ref={rootRef} position={position} rotation={rotation}>
            <HologramPedestal />
            <Float speed={1.2} rotationIntensity={0.02} floatIntensity={0.05}>
                <group
                    ref={avatarRef}
                    position={[modelTransform.offset.x, modelTransform.offset.y, modelTransform.offset.z]}
                    scale={modelTransform.autoScale * scale}
                >
                    <primitive object={avatarScene} />
                </group>
            </Float>

            {/* Invisible Interactive Hitbox untuk Klik/Gaze */}
            <mesh 
                position={[0, targetHeight / 2, 0]}
                onClick={(e) => { e.stopPropagation(); setViraChatOpen(true); }}
                onPointerDown={(e) => { e.stopPropagation(); setViraChatOpen(true); }}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { document.body.style.cursor = 'default'; }}
                userData={{ interactive: true, onClick: () => setViraChatOpen(true) }}
            >
                <cylinderGeometry args={[0.5, 0.5, targetHeight, 16]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            <HolographicParticles />
            <GreetingBubble viraMessage={propViraMessage || viraMessage} userName={userName} position={bubbleOffset} />
            
            {/* Vira 2.0 Quick Action Buttons — Digeser ke samping kanan (x: 1.3) */}
            <QuickActionButtons position={[1.3, 1.0, 0]} />
        </group>
    );
}

// --- SUB-COMPONENTS ---

function HolographicParticles() {
    const ringCount = 3;
    const rings = useMemo(() => Array.from({ length: ringCount }).map((_, i) => ({
        radius: 0.6 + i * 0.2,
        speed: (i % 2 === 0 ? 1 : -1) * (0.2 + i * 0.1),
        yOffset: i * 0.3
    })), []);
    const refs = useRef<THREE.Group[]>([]);
    
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        refs.current.forEach((ref, i) => {
            if (ref) {
                ref.rotation.y = t * rings[i].speed;
                ref.position.y = rings[i].yOffset + Math.sin(t * 2 + i) * 0.1;
            }
        });
    });

    return (
        <group position={[0, 0.5, 0]}>
            {rings.map((r, i) => (
                <group key={i} ref={el => { if(el) refs.current[i] = el; }}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[r.radius, 0.005, 8, 64]} />
                        <meshBasicMaterial color="#00d4ff" transparent opacity={0.6} />
                    </mesh>
                    {/* Partikel melayang di sepanjang ring */}
                    <mesh position={[r.radius, 0, 0]}>
                        <sphereGeometry args={[0.015, 8, 8]} />
                        <meshBasicMaterial color="#ffffff" />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

function HologramPedestal() {
    const outerRingRef = useRef<THREE.Mesh>(null);
    const innerRingRef = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (outerRingRef.current) outerRingRef.current.rotation.z = clock.elapsedTime * 0.5;
        if (innerRingRef.current) innerRingRef.current.rotation.z = -clock.elapsedTime * 0.3;
    });
    return (
        <group>
            {/* Platform putih premium */}
            <mesh position={[0, 0.04, 0]} receiveShadow>
                <cylinderGeometry args={[0.42, 0.5, 0.1, 64]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.1} metalness={0.3} />
            </mesh>
            {/* Ring accent — Pharmaceutical Blue */}
            <mesh ref={outerRingRef} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.35, 0.008, 16, 100]} />
                <meshStandardMaterial color="#0369a1" emissive="#0369a1" emissiveIntensity={1.5} toneMapped={false} />
            </mesh>
            {/* Ring accent — Medical Green */}
            <mesh ref={innerRingRef} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.28, 0.005, 16, 100]} />
                <meshStandardMaterial color="#059669" emissive="#059669" emissiveIntensity={1.2} toneMapped={false} />
            </mesh>
            {/* Aura lantai lembut */}
            <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.55, 64]} />
                <meshBasicMaterial color="#dbeafe" transparent opacity={0.2} />
            </mesh>
        </group>
    );
}

function GreetingBubble({ userName, position, viraMessage }: { userName: string; position: [number, number, number]; viraMessage: string | null }) {
    return (
        <Billboard position={position}>
            <Float speed={1.5} rotationIntensity={0.03} floatIntensity={0.08}>
                <group>
                    {/* White Card — Clinical Premium */}
                    <mesh>
                        <boxGeometry args={[1.9, 0.65, 0.02]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.05} />
                    </mesh>
                    {/* Blue accent border atas */}
                    <mesh position={[0, 0.315, 0.01]}>
                        <boxGeometry args={[1.9, 0.025, 0.01]} />
                        <meshStandardMaterial color="#0369a1" emissive="#0369a1" emissiveIntensity={0.5} />
                    </mesh>
                    {/* Green accent border bawah */}
                    <mesh position={[0, -0.315, 0.01]}>
                        <boxGeometry args={[1.9, 0.015, 0.01]} />
                        <meshStandardMaterial color="#059669" />
                    </mesh>
                    {/* Accent strip kiri */}
                    <mesh position={[-0.92, 0, 0.01]}>
                        <boxGeometry args={[0.04, 0.56, 0.01]} />
                        <meshStandardMaterial color="#0369a1" emissive="#0369a1" emissiveIntensity={0.3} />
                    </mesh>
                    <Text
                        position={[0, 0, 0.015]}
                        fontSize={0.08}
                        color="#1e3a5f"
                        maxWidth={1.6}
                        textAlign="center"
                        lineHeight={1.4}
                    >
                        {viraMessage || `Halo, ${userName}!\nAku Vira, asisten belajarmu.\nKlik aku buat tanya-tanya ya!`}
                    </Text>
                </group>
            </Float>
        </Billboard>
    );
}

function QuickActionButtons({ position }: { position: [number, number, number] }) {
    const setViraMessage = useAppStore(state => state.setViraMessage);
    const setViraChatOpen = useAppStore(state => state.setViraChatOpen);

    const actions = [
        { label: "🎯 MULAI MISI", color: "#059669", action: () => setViraMessage("Sip! Langsung aja ke Kiosk di sebelah kiri kamu buat mulai simulasi Gowning ya.") },
        { label: "❔ APA ITU CPOB?", color: "#0369a1", action: () => setViraMessage("Gampangnya, CPOB itu standar biar obat yang dibikin kualitasnya oke dan aman buat pasien. Sterilitas itu nomor satu!") },
        { label: "🎮 CARA BERGERAK", color: "#7c3aed", action: () => setViraMessage("Gampang kok! Klik lantai buat pindah tempat, dan klik objek buat interaksi. Cek panel di samping buat detailnya!") },
    ];

    return (
        <Billboard position={position}>
            <group>
                {actions.map((btn, i) => (
                    <group 
                        key={i} 
                        position={[0, -i * 0.16, 0]}
                        onClick={(e) => { e.stopPropagation(); btn.action(); }}
                    >
                        {/* Tombol lebih ramping (lebar 0.9) */}
                        <RoundedBox args={[0.9, 0.12, 0.02]} radius={0.02} smoothness={4}>
                            <meshStandardMaterial color={btn.color} emissive={btn.color} emissiveIntensity={0.2} />
                        </RoundedBox>
                        <Text position={[0, 0, 0.012]} fontSize={0.035} color="white" fontWeight="bold">
                            {btn.label}
                        </Text>
                        
                        {/* Interactive Hitbox */}
                        <mesh 
                            onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                            onPointerOut={() => { document.body.style.cursor = 'default'; }}
                        >
                            <planeGeometry args={[0.9, 0.12]} />
                            <meshBasicMaterial transparent opacity={0} />
                        </mesh>
                    </group>
                ))}
            </group>
        </Billboard>
    );
}

useGLTF.preload('/assets/models/vira_hologram.glb');