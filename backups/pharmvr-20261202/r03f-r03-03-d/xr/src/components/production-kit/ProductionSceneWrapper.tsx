import React from 'react';
import { Environment, OrbitControls, PerspectiveCamera, Sky } from '@react-three/drei';
import { useXR } from '@react-three/xr';

type ProductionSceneWrapperProps = {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  enableOrbitControls?: boolean;
  background?: string;
  environmentFile?: string;
};

export const ProductionSceneWrapper: React.FC<ProductionSceneWrapperProps> = ({
  children,
  cameraPosition = [0, 1.65, 5.2],
  cameraTarget = [0, 1.35, 0],
  enableOrbitControls = false,
  background = '#edf3f7',
  environmentFile,
}) => {
  const { isPresenting } = useXR();

  return (
    <>
      <color attach="background" args={[background]} />
      <Sky sunPosition={[80, 24, 80]} />
      {environmentFile ? <Environment files={environmentFile} /> : <Environment preset="city" />}
      <ambientLight intensity={0.9} />
      <hemisphereLight intensity={0.45} color="#ffffff" groundColor="#94a3b8" />
      <directionalLight position={[4, 7, 4]} intensity={0.85} castShadow />
      <PerspectiveCamera makeDefault position={cameraPosition} fov={60} />
      {/* OrbitControls is opt-in for dev/demo inspection only. */}
      {!isPresenting && enableOrbitControls && (
        <OrbitControls
          makeDefault
          target={cameraTarget}
          minDistance={2.2}
          maxDistance={8}
          maxPolarAngle={Math.PI / 2.05}
        />
      )}
      {children}
    </>
  );
};

export default ProductionSceneWrapper;
