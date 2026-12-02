import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import { useMemo, useRef, useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';

export type LobbyInputMode =
  | 'desktop'
  | 'mobile'
  | 'headset-controller'
  | 'headset-gaze'
  | 'cardboard-gaze';

const hasTouchScreen = () =>
  typeof navigator !== 'undefined' &&
  (navigator.maxTouchPoints > 0 ||
    (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches === true));

export function useLobbyInputMode(): LobbyInputMode {
  const platform = useAppStore(state => state.platform);
  const isVRActive = useAppStore(state => state.isVRActive);
  const { isPresenting } = useXR();
  const { gl } = useThree();
  const [hasTrackedPointer, setHasTrackedPointer] = useState(false);
  const trackedPointerRef = useRef(false);

  useFrame(() => {
    const session = gl.xr.getSession();
    const nextHasTrackedPointer = Boolean(
      session && Array.from(session.inputSources).some(source => source.targetRayMode === 'tracked-pointer')
    );

    if (trackedPointerRef.current !== nextHasTrackedPointer) {
      trackedPointerRef.current = nextHasTrackedPointer;
      setHasTrackedPointer(nextHasTrackedPointer);
    }
  });

  return useMemo(() => {
    const inImmersiveXR = isVRActive || isPresenting;

    if (inImmersiveXR && hasTrackedPointer) {
      return 'headset-controller';
    }

    if (inImmersiveXR) {
      return 'headset-gaze';
    }

    if (platform === 'cardboard') {
      return 'cardboard-gaze';
    }

    if (platform === 'mobile' || hasTouchScreen()) {
      return 'mobile';
    }

    return 'desktop';
  }, [hasTrackedPointer, isPresenting, isVRActive, platform]);
}

export const ALL_LOBBY_INPUT_MODES: LobbyInputMode[] = [
  'desktop',
  'mobile',
  'headset-controller',
  'headset-gaze',
  'cardboard-gaze',
];
