import React from 'react';
import CleanroomFloor from './CleanroomFloor';
import CleanroomCeiling from './CleanroomCeiling';
import CovedCorner from './CovedCorner';
import { cleanroomTheme } from './cleanroomTheme';

interface CleanroomEnvironmentKitProps {
  width: number;
  depth: number;
  height?: number;
  position?: [number, number, number];
  showCovedCorner?: boolean;
  showCeilingGrid?: boolean;
}

const CleanroomEnvironmentKit: React.FC<CleanroomEnvironmentKitProps> = ({
  width,
  depth,
  height = 3.2,
  position = [0, 0, 0],
  showCovedCorner = true,
  showCeilingGrid = true,
}) => {
  return (
    <group position={position}>
      {/* Floor */}
      <CleanroomFloor width={width} depth={depth} color={cleanroomTheme.floorColor} />
      
      {/* Ceiling */}
      <CleanroomCeiling width={width} depth={depth} position={[0, height, 0]} showGrid={showCeilingGrid} />
      
      {/* Coved Corners (Floor-Wall) */}
      {showCovedCorner && (
        <>
          <CovedCorner length={width} position={[0, 0, -depth/2]} rotation={[0, Math.PI/2, 0]} color={cleanroomTheme.covedCornerColor} />
          <CovedCorner length={width} position={[0, 0, depth/2]} rotation={[0, -Math.PI/2, 0]} color={cleanroomTheme.covedCornerColor} />
          <CovedCorner length={depth} position={[-width/2, 0, 0]} rotation={[0, 0, 0]} color={cleanroomTheme.covedCornerColor} />
          <CovedCorner length={depth} position={[width/2, 0, 0]} rotation={[0, Math.PI, 0]} color={cleanroomTheme.covedCornerColor} />
          
          {/* Ceiling-Wall Coving */}
          <CovedCorner length={width} position={[0, height, -depth/2]} rotation={[Math.PI, Math.PI/2, 0]} color={cleanroomTheme.covedCornerColor} />
          <CovedCorner length={width} position={[0, height, depth/2]} rotation={[Math.PI, -Math.PI/2, 0]} color={cleanroomTheme.covedCornerColor} />
          <CovedCorner length={depth} position={[-width/2, height, 0]} rotation={[Math.PI, 0, 0]} color={cleanroomTheme.covedCornerColor} />
          <CovedCorner length={depth} position={[width/2, height, 0]} rotation={[Math.PI, Math.PI, 0]} color={cleanroomTheme.covedCornerColor} />
        </>
      )}
    </group>
  );
};
export default CleanroomEnvironmentKit;
