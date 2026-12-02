import { useHygieneAsset } from './hygieneAsset';

/** Compatibility presentation uses the installed GLB subtree, never a substitute mesh. */
export function SensorFaucet(_props: { inspection?: boolean } = {}) {
  const faucet = useHygieneAsset('SensorFaucet');
  return <primitive object={faucet} dispose={null} />;
}
