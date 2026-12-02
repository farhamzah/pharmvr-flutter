import React from 'react';
import { Text } from '@react-three/drei';
import CleanroomFloor from '../../cleanroom/CleanroomFloor';
import CleanroomWall from '../../cleanroom/CleanroomWall';
import CleanroomCeiling from '../../cleanroom/CleanroomCeiling';
import CleanroomLight from '../../cleanroom/CleanroomLight';
import HVACSupply from '../../cleanroom/HVACSupply';
import HVACReturn from '../../cleanroom/HVACReturn';
import CleanroomDoor from '../../cleanroom/CleanroomDoor';
import CleanroomSignage from '../../cleanroom/CleanroomSignage';
import { EnvironmentalMonitoringSet } from '../../common/architecture/EnvironmentalMonitoringSet';
import { StaticSignMount } from '../../production-kit/StaticSignMount';

const ROOM = {
  width: 6,
  length: 5,
  height: 3.2,
};

export const WeighingArchitecture: React.FC<{ isCompleted: boolean }> = ({ isCompleted }) => {
  return (
    <group>
      {/* 1. FLOOR — Reusable */}
      <CleanroomFloor width={ROOM.width} depth={ROOM.length} color="#b9c8cf" />

      {/* 2. CEILING — Reusable */}
      <CleanroomCeiling
        width={ROOM.width}
        depth={ROOM.length}
        position={[0, ROOM.height, 0]}
        showGrid={true}
        panelSize={1.0}
      />

      {/* Ceiling fixtures */}
      <group>
        {/* LED Panels */}
        {[[-1.8, -1.0], [1.8, -1.0], [-1.8, 1.0], [1.8, 1.0]].map((pos, i) => (
          <CleanroomLight
            key={`led-${i}`}
            position={[pos[0], ROOM.height - 0.01, pos[1]]}
            width={1.0}
            length={0.5}
          />
        ))}
        {/* HEPA Diffuser */}
        <HVACSupply
          position={[0, ROOM.height - 0.01, 0]}
          size={0.6}
          label="HEPA FILTER"
        />
        {/* Return Air Grille */}
        <HVACReturn
          position={[0, ROOM.height - 0.01, 2.0]}
          rotation={[-Math.PI / 2, 0, 0]}
          type="return"
          width={0.4}
          height={0.4}
        />
      </group>

      {/* 3. SIDE WALLS — Reusable CleanroomWall */}
      <CleanroomWall
        color="#f8fafc"
        width={ROOM.length}
        height={ROOM.height}
        position={[-ROOM.width / 2, ROOM.height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <CleanroomWall
        color="#f8fafc"
        width={ROOM.length}
        height={ROOM.height}
        position={[ROOM.width / 2, ROOM.height / 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      />

      {/* 4. FRONT & BACK WALLS WITH DOORS — Reusable CleanroomDoor + CleanroomWall */}
      {/* Front entrance */}
      <group>
        <CleanroomWall
          color="#f8fafc"
          width={ROOM.width}
          height={ROOM.height}
          position={[0, ROOM.height / 2, ROOM.length / 2]}
          rotation={[0, Math.PI, 0]}
        />
        <CleanroomDoor
          position={[0, 0, ROOM.length / 2]}
          rotation={[0, Math.PI, 0]}
          label="PERSONNEL ACCESS"
          subLabel="Controlled Entry"
          width={1.1}
          doorType="single"
          hasWindow
          hasHandle
          status="available"
        />
      </group>

      {/* Back wall — exit to mixing */}
      <group>
        <CleanroomWall
          color="#f8fafc"
          width={ROOM.width}
          height={ROOM.height}
          position={[0, ROOM.height / 2, -ROOM.length / 2]}
        />
        <CleanroomDoor
          position={[0, 0, -ROOM.length / 2]}
          label="TO MIXING ROOM"
          subLabel={isCompleted ? 'Access Granted' : 'Complete Weighing First'}
          width={1.1}
          doorType="single"
          hasWindow
          hasHandle
          status={isCompleted ? 'available' : 'restricted'}
        />
      </group>

      {/* Floor coved strips hidden for now: they read as pipe-like white bars on the cleanroom floor. */}

      {/* 6. INSTRUMENTS & SIGNAGE */}
      <EnvironmentalMonitoringSet
        position={[ROOM.width / 2 - 0.01, 1.6, ROOM.length / 2 - 1.2]}
        rotationY={-Math.PI / 2}
        dpValue={15}
        tempValue={22.5}
        rhValue={48}
      />

      {/* Room Identity Signage */}
      <CleanroomSignage
        position={[0, ROOM.height - 0.52, -ROOM.length / 2 + 0.045]}
        title="WEIGHING ROOM"
        subtitle="RUANG TIMBANG"
        type="room"
        width={1.9}
        height={0.42}
      />

      {/* SOP Signage */}
      <group position={[-ROOM.width / 2 + 0.035, 1.96, 0.28]} rotation={[0, Math.PI / 2, 0]}>
        <StaticSignMount
          contractVersion={1}
          shape="plane"
          size={[0.9, 0.36]}
          position={[0.34, -0.08, -0.006]}
          finish={{ model: 'basic', color: '#f8fafc', toneMapped: false }}
        />
        <Text fontSize={0.06} color="#172b3a" anchorX="left" fontWeight="bold">SOP WEIGHING</Text>
        <Text position={[0, -0.1, 0]} fontSize={0.05} color="#263b47" anchorX="left">• Clean As You Go</Text>
        <Text position={[0, -0.18, 0]} fontSize={0.05} color="#263b47" anchorX="left">• Avoid Cross Contamination</Text>
      </group>
    </group>
  );
};
