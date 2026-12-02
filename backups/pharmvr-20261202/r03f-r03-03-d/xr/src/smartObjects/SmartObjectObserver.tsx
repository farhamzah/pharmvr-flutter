import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import type { InteractionEngine } from '../interaction/InteractionEngine';
import type { ProximityTracker } from './ProximityTracker';

/** Reads the existing learner rig/camera; no second controller or locomotion loop. */
export function SmartObjectObserver({tracker,engine}: {tracker: ProximityTracker; engine?: InteractionEngine}) {
  const {camera} = useThree();
  const {isPresenting,player} = useXR();
  useFrame(() => {
    const position = isPresenting && player ? player.position : camera.position;
    tracker.update({x:position.x,y:position.y,z:position.z},engine?.contexts.current ?? 'WORLD',performance.now());
  });
  useEffect(() => () => tracker.clear(),[tracker]);
  return null;
}
