import {useEffect, useMemo, useRef, useSyncExternalStore, type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {Object3D, Vector3} from 'three';
import {useRd} from '../rd-complex-r01/store';
import {isPresentationPaused, subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {createMachineVoice, getMachineVolume, setMachineMuted, setMachinePaused, setMachineVolume, setNarration, unlockMachineAudio, type MachineState} from './machineAudio';
export {machineSoundClick} from './machineAudio';

export function useMachineSound(id: string, state: MachineState | (() => MachineState), emitter: RefObject<Object3D | null>) {
  const voice = useMemo(() => createMachineVoice(id), [id]);
  const points = useMemo(() => [new Vector3(), new Vector3()], []);
  const due = useRef(0);
  useEffect(() => () => voice.dispose(), [voice]);
  const current = typeof state === 'function' ? undefined : state;
  useEffect(() => { due.current = 0; }, [current?.running, current?.fault, current?.paused, current?.speed]);
  useFrame(({camera, clock, gl}) => {
    if (clock.elapsedTime < due.current) return;
    due.current = clock.elapsedTime + 0.10;
    if (!emitter.current) { voice.sample({running:false}, Infinity); return; }
    emitter.current.getWorldPosition(points[0]);
    (gl.xr.isPresenting ? gl.xr.getCamera() : camera).getWorldPosition(points[1]);
    voice.sample(typeof state === 'function' ? state() : state, points[0].distanceTo(points[1]));
  });
}

export function useAudioPreferences() {
  useEffect(() => {
    const onGesture = (e: Event) => { if (e.isTrusted) unlockMachineAudio(); };
    const onPause = () => setMachinePaused(isPresentationPaused() || document.hidden || useRd.getState().paused);
    const onSpeech = (e: Event) => setNarration(e.type === 'vira-speak-start');
    const sync = () => { setMachineMuted(useRd.getState().muted); onPause(); };
    const offRd = useRd.subscribe((a,b) => { if (a.muted !== b.muted || a.paused !== b.paused) sync(); });
    const offPause = subscribePresentationPause(onPause);
    sync();
    window.addEventListener('pointerdown',onGesture,true);
    window.addEventListener('keydown',onGesture,true);
    document.addEventListener('visibilitychange',onPause);
    window.addEventListener('vira-speak-start',onSpeech);
    window.addEventListener('vira-speak-end',onSpeech);
    return () => {
      offRd(); offPause(); setMachinePaused(true);
      window.removeEventListener('pointerdown',onGesture,true);
      window.removeEventListener('keydown',onGesture,true);
      document.removeEventListener('visibilitychange',onPause);
      window.removeEventListener('vira-speak-start',onSpeech);
      window.removeEventListener('vira-speak-end',onSpeech);
    };
  }, []);
}
const listeners = new Set<() => void>();
function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
export function useVolumeControl() {
  const value = useSyncExternalStore(subscribe,getMachineVolume);
  return {value, cycle: () => {
    const steps = [0.25, 0.5, 0.75, 1];
    setMachineVolume(steps.find(v => v > getMachineVolume()) ?? steps[0]);
    listeners.forEach(fn => fn());
  }};
}
