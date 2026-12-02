import React from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const products = [
  { name: "Tablet Salut Film", desc: "Perlindungan zat aktif dari lambung." },
  { name: "Kapsul Gelatin", desc: "Pelepasan zat aktif yang optimal." },
  { name: "Cairan Infus IV", desc: "Larutan steril Kelas A (ISO 5)." },
  { name: "Suspensi Oral", desc: "Partikel terdispersi, kocok dahulu." },
  { name: "Suppositoria", desc: "Sediaan rektal, meleleh suhu tubuh." },
  { name: "Transdermal Patch", desc: "Pelepasan obat melalui kulit." },
];

export default function PharmShowcase({ position = [3.8, 0, 3.5], rotation = [0, -Math.PI / 2, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Interior Lighting */}
      <pointLight position={[0, 1.5, 0.1]} intensity={0.5} color="#38bdf8" />
      
      {/* --- CABINET HOLLOW STRUCTURE --- */}
      
      {/* Back Wall */}
      <mesh position={[0, 1, -0.15]}>
        <planeGeometry args={[1.5, 2]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.2} roughness={0.1} />
      </mesh>

      {/* Side Walls */}
      <mesh position={[-0.75, 1, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.3, 2]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0.75, 1, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.3, 2]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>

      {/* Top and Bottom */}
      <mesh position={[0, 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 0.3]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 0.3]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      
      {/* Glass Front (More Transparent) */}
      <mesh position={[0, 1, 0.15]}>
        <planeGeometry args={[1.4, 1.9]} />
        <meshStandardMaterial 
          color="#bae6fd" 
          transparent 
          opacity={0.15} 
          metalness={1} 
          roughness={0} 
        />
      </mesh>

      {/* Interior Shelves (Glass Shelves) */}
      {[0.4, 1, 1.6].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.4, 0.28]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.3} />
        </mesh>
      ))}

      {/* Products and Labels */}
      {products.map((p, i) => {
        const row = Math.floor(i / 2);
        const col = i % 2 === 0 ? -0.35 : 0.35;
        const y = 1.6 - row * 0.6;
        
        return (
          <group key={i} position={[col, y + 0.15, 0]}>
            <ProductModel type={i} />
            
            {/* Label (Floating inside) */}
            <group position={[0, -0.2, 0.05]}>
              <mesh>
                <planeGeometry args={[0.35, 0.12]} />
                <meshStandardMaterial color="#0f172a" transparent opacity={0.8} />
              </mesh>
              <Text position={[0, 0.02, 0.01]} fontSize={0.03} color="#38bdf8" fontWeight="bold">
                {p.name}
              </Text>
              <Text position={[0, -0.03, 0.01]} fontSize={0.025} color="#f8fafc" maxWidth={0.3} textAlign="center">
                {p.desc}
              </Text>
            </group>
          </group>
        );
      })}

      {/* Header */}
      <Text position={[0, 2.15, 0.1]} fontSize={0.12} color="#0369a1" fontWeight="bold">
        PHARMA PRODUCT SHOWCASE
      </Text>
    </group>
  );
}

function ProductModel({ type }: { type: number }) {
  const groupRef = React.useRef<THREE.Group>(null);

  React.useEffect(() => {
    let frameId: number;
    const animate = () => {
      if (groupRef.current) {
        groupRef.current.rotation.y += 0.015;
      }
      frameId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <group ref={groupRef}>
      {type === 0 && ( // Tablet
        <mesh castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.04, 32]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.3} emissive="#fbbf24" emissiveIntensity={0.2} />
        </mesh>
      )}
      {type === 1 && ( // Capsule
        <group scale={0.7}>
          <mesh castShadow position={[0, 0.08, 0]}>
            <capsuleGeometry args={[0.06, 0.15, 4, 16]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
          <mesh castShadow position={[0, -0.08, 0]}>
            <capsuleGeometry args={[0.06, 0.15, 4, 16]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      )}
      {type === 2 && ( // IV Bag
        <group scale={0.8}>
          <mesh castShadow>
            <boxGeometry args={[0.18, 0.28, 0.03]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.6} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.14, 0.22, 0.01]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.4} />
          </mesh>
        </group>
      )}
      {type === 3 && ( // Bottle
        <group scale={0.9}>
          <mesh castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.2, 16]} />
            <meshStandardMaterial color="#ca8a04" transparent opacity={0.8} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.05, 16]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      )}
      {type === 4 && ( // Suppository
        <mesh castShadow rotation={[Math.PI, 0, 0]} scale={1.2}>
          <cylinderGeometry args={[0.04, 0.01, 0.15, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      )}
      {type === 5 && ( // Patch
        <mesh castShadow rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.2, 0.2, 0.005]} />
          <meshStandardMaterial color="#fed7aa" metalness={0.1} />
        </mesh>
      )}
    </group>
  );
}
