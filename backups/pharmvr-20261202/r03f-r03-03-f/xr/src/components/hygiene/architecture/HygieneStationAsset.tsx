import { useHygieneStore } from '../../../stores/useHygieneStore';
import { useHygieneAsset } from './hygieneAsset';
import { HYGIENE_STATION as S, HYGIENE_ACTION_ANCHORS as A } from './stationLayout';

/** Only approved Design B is mounted. Procedure state owns the water stream. */
export function HygieneStationAsset() {
  const model = useHygieneAsset();
  const waterRunning = useHygieneStore(s => s.waterRunning);
  const bottom = S.floorHeight + 0.026;
  const length = A.water[1] - bottom;
  return <group name="HygieneStation.DesignB" position={S.origin} rotation={[0, S.rotationY, 0]}>
    <primitive object={model} dispose={null} />
    {waterRunning && <mesh position={[A.water[0], bottom + length / 2, A.water[2]]}>
      <cylinderGeometry args={[0.004, 0.006, length, 10]} />
      <meshStandardMaterial color="#b0d5dd" transparent opacity={0.58} roughness={0.16} />
    </mesh>}
  </group>;
}
