import { Suspense, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import { useAppStore } from '../../stores/useAppStore';
import InstrumentWorld from './InstrumentWorld';
import Architecture from './Architecture';
import Equipment from './Equipment';
import Navigation, { QCTravelStops } from './Navigation';
import { QCWorkstations } from './Workstations';
import QCGazeReticle from './QCGazeReticle';
import { CardboardPresentation, LocalControllerRays } from './PremiumXRReference';
import { useQCComplexStore } from './store';
import { PremiumEnvironment } from './PremiumKit';
import { ROOMS } from './layout';

function LocalLight() {
  const room = useQCComplexStore(s => s.room), r = ROOMS.find(r => r.id === room);
  return <pointLight position={[r?.station.x ?? -9, 2.95, r?.station.z ?? (room === 'factory' ? 11 : 0)]} intensity={14} color="#f2f6ee" distance={13} decay={2} />;
}
/** Preview asset readiness only; never grants backend registry/pretest/START authority. */
function VisualReady() {
  const frames = useRef(0), { gl } = useThree();
  useFrame(() => {
    if (frames.current >= 2) return;
    if (gl.info.render.calls > 0 && Number.isFinite(gl.info.render.triangles) && gl.info.render.triangles > 0) frames.current++; else frames.current = 0;
    if (frames.current === 2) useQCComplexStore.setState({ visualReady: true });
  });
  useEffect(() => () => useQCComplexStore.setState({ visualReady: false }), []);
  return null;
}

function PresentationBridge() {
  const { isPresenting } = useXR(), platform = useAppStore(s => s.platform);
  useEffect(() => { useAppStore.getState().setVRActive(isPresenting); }, [isPresenting]);
  useEffect(() => { const previous = useQCComplexStore.getState().cardboard; useQCComplexStore.setState({ cardboard: platform === 'cardboard', ...(platform === 'cardboard' ? { gaze: true } : previous ? { gaze: false } : {}) }); }, [platform]);
  return null;
}
/** Content only: never creates a nested Canvas or XR provider. Host mode leaves ALL motion and pointer ownership to the host. */
export default function QCComplexScene({ movementOwner = 'host' }: { movementOwner?: 'qc' | 'host' }) {
  const focused = useQCComplexStore(s => s.focus !== null);
  return <><PremiumEnvironment /><ambientLight intensity={.4} /><hemisphereLight args={['#f0f6f7', '#708b97', .75]} /><directionalLight position={[3, 4, 5]} intensity={1.15} /><LocalLight /><Suspense fallback={null}><group visible={!focused}><Architecture /><Equipment /><QCWorkstations /></group><InstrumentWorld/><VisualReady /></Suspense>{!focused && <QCTravelStops />}
    {movementOwner === 'qc' && <><Navigation /><PresentationBridge /><LocalControllerRays /><QCGazeReticle /><CardboardPresentation /></>}
  </>;
}
