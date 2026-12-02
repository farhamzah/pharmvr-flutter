import React, { useMemo } from 'react';
import { cleanroomTheme } from './cleanroomTheme';

interface CleanroomCeilingProps {
  width: number;
  depth: number;
  position?: [number, number, number];
  panelSize?: number;
  showGrid?: boolean;
}

const CleanroomCeiling: React.FC<CleanroomCeilingProps> = ({
  width,
  depth,
  position = [0, 0, 0],
  panelSize = 1.2, // standard 1200x600 or 1200x1200 panels
  showGrid = true,
}) => {
  // We use simple line meshes for grid performance
  const gridLines = useMemo(() => {
    if (!showGrid) return null;
    const lines = [];
    // lines along Z (placed across X)
    for (let x = -width / 2; x <= width / 2; x += panelSize) {
      lines.push(<mesh key={`x-${x}`} position={[x, -0.005, 0]}><boxGeometry args={[0.02, 0.01, depth]} /><meshBasicMaterial color={cleanroomTheme.ceilingGridColor} /></mesh>);
    }
    // lines along X (placed across Z)
    for (let z = -depth / 2; z <= depth / 2; z += panelSize) {
      lines.push(<mesh key={`z-${z}`} position={[0, -0.005, z]}><boxGeometry args={[width, 0.01, 0.02]} /><meshBasicMaterial color={cleanroomTheme.ceilingGridColor} /></mesh>);
    }
    return lines;
  }, [width, depth, panelSize, showGrid]);

  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={cleanroomTheme.ceilingColor} roughness={0.9} />
      </mesh>
      {gridLines}
    </group>
  );
};

export default CleanroomCeiling;
