import React from 'react';
import CleanroomAirflowVisualizer from './CleanroomAirflowVisualizer';
import CleanroomReturnGrille from './CleanroomReturnGrille';
import CleanroomSupplyDiffuser from './CleanroomSupplyDiffuser';

type CleanroomHVACProps = {
  width?: number;
  depth?: number;
  height?: number;
  showAirflow?: boolean;
};

export const CleanroomHVAC: React.FC<CleanroomHVACProps> = ({
  width = 8,
  depth = 6.4,
  height = 3.8,
  showAirflow = false,
}) => {
  const halfW = width / 2;
  const halfD = depth / 2;
  const supplyY = height - 0.014;
  const rightWallX = halfW - 0.026;
  const leftWallX = -halfW + 0.026;
  const cornerInset = 0.58;
  const rearReturnZ = -halfD + 1.3;
  const supplyA: [number, number, number] = [-halfW + cornerInset, supplyY, -halfD + cornerInset];
  const supplyB: [number, number, number] = [halfW - cornerInset, supplyY, -halfD + cornerInset];
  const returnA: [number, number, number] = [leftWallX, 0.36, rearReturnZ];
  const returnB: [number, number, number] = [rightWallX, 0.36, rearReturnZ];

  return (
    <group>
      <CleanroomSupplyDiffuser
        label=""
        type="hepa"
        position={supplyA}
        showAirflow={showAirflow}
        airflowIntensity="low"
      />
      <CleanroomSupplyDiffuser
        label=""
        type="diffuser"
        position={supplyB}
        showAirflow={showAirflow}
        airflowIntensity="low"
      />

      <CleanroomReturnGrille
        position={returnA}
        wall="left"
        width={0.72}
        height={0.42}
        showAirflow={showAirflow}
      />
      <CleanroomReturnGrille
        position={returnB}
        wall="right"
        width={0.72}
        height={0.42}
        showAirflow={showAirflow}
      />

      <CleanroomAirflowVisualizer from={supplyA} to={returnA} visible={showAirflow} intensity="subtle" />
      <CleanroomAirflowVisualizer from={supplyB} to={returnB} visible={showAirflow} intensity="subtle" />
    </group>
  );
};

export default CleanroomHVAC;
