import {turretVisualRadiansPerSecond} from '../props/pressMotion';

export type PressSoundState = Readonly<{status: string; params: Readonly<{turretSpeed: number}>}>;

/** Original synthesized sound, not a recording or validated industrial acoustic model.
 * Twelve soft tooling impacts plus tablet rattle over a seamless four-second loop.
 */
export function createPressMechanicalSamples(sampleRate: number): Float32Array {
  if (!Number.isFinite(sampleRate) || sampleRate < 8000 || sampleRate > 192000) {
    throw new RangeError('Unsupported audio sample rate');
  }
  const samples = new Float32Array(Math.round(sampleRate * 4));
  let seed = 7361, filteredNoise = 0;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    filteredNoise += .12 * (noise - filteredNoise);
    const time = i / sampleRate, strike = (time * 3) % 1 / 3;
    const impact = (1 - Math.exp(-strike * 1600)) * Math.exp(-strike * 48);
    const metal = Math.sin(2 * Math.PI * 330 * strike) + .35 * Math.sin(2 * Math.PI * 790 * strike);
    const rattle = .5 + .5 * Math.sin(2 * Math.PI * 19 * time);
    // Taper the noise at the loop seam; tonal resonances decay before each next strike.
    const seam = Math.min(1, i / (sampleRate * .006), (samples.length - 1 - i) / (sampleRate * .006));
    samples[i] = seam * (.18 * impact * metal + .065 * filteredNoise + .018 * rattle * noise);
  }
  return samples;
}

/** One small local audio graph. No transport, evidence, procedure, or scoring access. */
export function createTabletPressSound(context: AudioContext) {
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const motor = context.createOscillator(), harmonic = context.createOscillator();
  const motorGain = context.createGain(), harmonicGain = context.createGain();
  motor.type = 'sine'; motor.frequency.value = 72; motorGain.gain.value = .105;
  harmonic.type = 'triangle'; harmonic.frequency.value = 144; harmonicGain.gain.value = .024;
  motor.connect(motorGain).connect(master); harmonic.connect(harmonicGain).connect(master);
  const mechanical = context.createBufferSource(), filter = context.createBiquadFilter();
  const samples = createPressMechanicalSamples(context.sampleRate);
  const buffer = context.createBuffer(1, samples.length, context.sampleRate);
  buffer.getChannelData(0).set(samples);
  mechanical.buffer = buffer; mechanical.loop = true;
  filter.type = 'lowpass'; filter.frequency.value = 2600;
  mechanical.connect(filter).connect(master);
  const sources = [motor, harmonic, mechanical];
  const nodes = [...sources, motorGain, harmonicGain, filter, master];
  sources.forEach(source => source.start());
  let disposed = false;
  return {
    update(state: PressSoundState, visible: boolean) {
      if (disposed) return;
      const now = context.currentTime, audible = state.status === 'RUNNING' && visible;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(audible ? .62 : 0, now, audible ? .12 : .015);
      // Cadence follows the retained 36 visual tooling stations, not an industrial claim.
      const strikesPerSecond = turretVisualRadiansPerSecond(state.params.turretSpeed) * 36 / (2 * Math.PI);
      mechanical.playbackRate.setTargetAtTime(strikesPerSecond / 3, now, .1);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setValueAtTime(0, context.currentTime);
      sources.forEach(source => source.stop());
      nodes.forEach(node => node.disconnect());
    },
  };
}

type SoundBindingOptions = {
  gestures: EventTarget;
  visibility: EventTarget;
  isVisible: () => boolean;
  readState: () => PressSoundState;
  subscribe: (listener: () => void) => () => void;
  createContext: () => AudioContext | null;
};

/** Gesture unlock also supports the HMI's XR select callback. One graph per mounted press. */
export function bindTabletPressSound(options: SoundBindingOptions) {
  let context: AudioContext | null = null;
  let sound: ReturnType<typeof createTabletPressSound> | null = null;
  let unlocked = false, disposed = false;
  let suspendTimer: ReturnType<typeof setTimeout> | undefined;
  const sync = () => {
    if (disposed) return;
    clearTimeout(suspendTimer);
    const state = options.readState(), visible = options.isVisible();
    const audible = unlocked && visible && state.status === 'RUNNING';
    if (audible && !context) {
      try {
        context = options.createContext();
        if (context) sound = createTabletPressSound(context);
      } catch {
        void context?.close().catch(() => {}); context = null;
        return; // Audio support/autoplay must never prevent machine operation.
      }
    }
    sound?.update(state, audible);
    if (audible && context?.state === 'suspended') void context.resume().catch(() => {});
    if (!audible && context) suspendTimer = setTimeout(() => {
      if (!disposed && context?.state === 'running') void context.suspend().catch(() => {});
    }, 180);
  };
  const unlock = () => { unlocked = true; sync(); };
  const onGesture = (event: Event) => { if (event.isTrusted) unlock(); };
  options.gestures.addEventListener('pointerdown', onGesture);
  options.gestures.addEventListener('keydown', onGesture);
  options.visibility.addEventListener('visibilitychange', sync);
  const unsubscribe = options.subscribe(sync);
  return {
    unlock,
    dispose() {
      if (disposed) return;
      disposed = true; clearTimeout(suspendTimer); unsubscribe();
      options.gestures.removeEventListener('pointerdown', onGesture);
      options.gestures.removeEventListener('keydown', onGesture);
      options.visibility.removeEventListener('visibilitychange', sync);
      sound?.dispose(); void context?.close().catch(() => {});
    },
  };
}
