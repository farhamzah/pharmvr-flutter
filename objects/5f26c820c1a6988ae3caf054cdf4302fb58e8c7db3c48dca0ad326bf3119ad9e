import React from 'react';
import { Plane, Text } from '@react-three/drei';

interface PosterProps {
  position: [number, number, number];
  title: string;
  icon: string;
  color: string;
  subtitle: string;
}

function SafetyPoster({ position, title, icon, color, subtitle }: PosterProps) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* Background */}
      <Plane args={[1.2, 1.6]}>
        <meshStandardMaterial color={color} />
      </Plane>
      
      {/* Border/Frame */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.25, 1.65]} />
        <meshBasicMaterial color="white" />
      </mesh>
      
      {/* Icon */}
      <Text
        position={[0, 0.3, 0.01]}
        fontSize={0.4}
        color="white"
      >
        {icon}
      </Text>
      
      {/* Title */}
      <Text
        position={[0, -0.2, 0.01]}
        fontSize={0.06}
        color="white"
        fontWeight="bold"
        maxWidth={1.0}
        textAlign="center"
      >
        {title}
      </Text>
      
      {/* Subtitle */}
      <Text
        position={[0, -0.5, 0.01]}
        fontSize={0.035}
        color="white"
        maxWidth={1.0}
        textAlign="center"
      >
        {subtitle}
      </Text>
    </group>
  );
}

export function SafetyPosterWall() {
  const posters = [
    {
      title: "GUNAKAN APD YANG SESUAI",
      icon: "🦺",
      color: "#2563eb", // Blue
      subtitle: "Pastikan APD bersih dan sesuai prosedur CPOB"
    },
    {
      title: "CUCI TANGAN SEBELUM MASUK",
      icon: "🧴",
      color: "#16a34a", // Green
      subtitle: "Gunakan sabun antiseptik selama 20 detik"
    },
    {
      title: "DILARANG MAKAN DAN MINUM",
      icon: "🚫",
      color: "#dc2626", // Red
      subtitle: "Hindari kontaminasi area produksi"
    },
    {
      title: "PINTU DARURAT",
      icon: "🚪",
      color: "#15803d", // Green
      subtitle: "Kenali jalur evakuasi di sekitar Anda"
    }
  ];

  return (
    <group>
      {posters.map((p, i) => (
        <SafetyPoster 
          key={i} 
          position={[-5.9, 1.75, -2.4 + i * 1.6]} 
          {...p} 
        />
      ))}
    </group>
  );
}
