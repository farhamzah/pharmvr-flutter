// Original procedural sounds. Pitch and loudness are presentation cues, not process measurements.
export interface MachineState {
  running: boolean;
  fault?: boolean;
  speed?: number;
  paused?: boolean;
}

const presets: Record<string, [number, OscillatorType]> = {
  hsg: [68, 'triangle'], fbd: [95, 'sine'], press: [54, 'triangle'],
  dissolution: [63, 'sine'], hplc: [110, 'sine'], uvvis: [140, 'sine'],
  capsule: [76, 'triangle'], coater: [69, 'sine'],
};
let context: AudioContext | undefined;
let bus: GainNode | undefined;
let volume = 0.5;
let muted = false;
let narration = false;
let paused = false;
let air: AudioBuffer | undefined;
const levels = new Map<string, number>();
export const getMachineVolume = () => volume;
const clamp = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
export function distanceGain(metres: number) {
  return 1 / (1 + (Math.max(0, metres - 1) / 3.5) ** 2);
}
function syncBus() {
  if (context && bus) {
    const value = muted || paused || document.hidden ? 0 : volume * (narration ? 0.14 : 1);
    const t = context.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(value, t, 0.023);
  }
}
export function setMachineVolume(value: number) { volume = clamp(value); syncBus(); }
export function setMachineMuted(value: boolean) { muted = value; syncBus(); }
export function setMachinePaused(value: boolean) { paused = value; syncBus(); }
export function setNarration(value: boolean) { narration = value; syncBus(); }
export function unlockMachineAudio() {
  if (!context && typeof AudioContext !== 'undefined') {
    try {
      context = new AudioContext();
      bus = context.createGain();
      bus.gain.value = 0;
      bus.connect(context.destination);
      syncBus();
    } catch { return; }
  }
  if (context?.state === 'suspended') void context.resume().catch(() => {});
}
function tone(frequency: number, gain: number, seconds: number, wave: OscillatorType) {
  if (!context || !bus || context.state !== 'running' || muted || paused || document.hidden || gain <= 0) return;
  const t = context.currentTime;
  const oscillator = context.createOscillator(), envelope = context.createGain();
  oscillator.type = wave;
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.00001, t);
  envelope.gain.exponentialRampToValueAtTime(Math.max(0.00002, gain), t + 0.007);
  envelope.gain.exponentialRampToValueAtTime(0.00001, t + seconds);
  oscillator.connect(envelope).connect(bus);
  oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
  oscillator.start(t);
  oscillator.stop(t + seconds + 0.01);
}
export function machineSoundClick(id: string) {
  tone(780, 0.045 * (levels.get(id) ?? 0), 0.045, 'triangle');
}
function airNoise(ctx: AudioContext) {
  if (air) return air;
  air = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = air.getChannelData(0);
  let seed = 37;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed / 2147483648 - 1;
  }
  return air;
}
export function createMachineVoice(id: string) {
  let source: OscillatorNode | AudioBufferSourceNode | undefined;
  let gain: GainNode | undefined, flow: BiquadFilterNode | undefined;
  let faultLatched = false, nextPulse = 0;
  const stop = () => {
    const previous = source, amplitude = gain, filter = flow;
    source = gain = flow = undefined;
    if (!previous || !amplitude || !context) return;
    const t = context.currentTime;
    amplitude.gain.cancelScheduledValues(t);
    amplitude.gain.setTargetAtTime(0, t, 0.012);
    previous.onended = () => { previous.disconnect(); amplitude.disconnect(); filter?.disconnect(); };
    previous.stop(t + 0.07);
  };
  return {
    sample(state: MachineState, distance: number) {
      const attenuation = distanceGain(distance);
      levels.set(id, attenuation);
      if (!context || !bus || context.state !== 'running') return;
      if (state.paused || paused || document.hidden || muted) { stop(); return; }
      if (state.fault && !faultLatched) tone(600, attenuation * 0.073, 0.24, 'sine');
      faultLatched = Boolean(state.fault);
      if (!state.running || state.fault || attenuation < 0.007) { stop(); return; }
      const speed = clamp(state.speed ?? 0.5), t = context.currentTime;
      const family = id.split('/')[0];
      const [frequency, wave] = presets[family] ?? [72, 'sine'];
      if (!source || !gain) {
        gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(bus);
        if (id === 'fbd') {
          const fan = context.createBufferSource(); fan.buffer = airNoise(context); fan.loop = true;
          flow = context.createBiquadFilter(); flow.type = 'lowpass';
          fan.connect(flow).connect(gain); source = fan;
        } else {
          const motor = context.createOscillator(); motor.type = wave; motor.connect(gain); source = motor;
        }
        source.start(); nextPulse = t;
      }
      if (flow) flow.frequency.setTargetAtTime(280 + speed * 1100, t, 0.12);
      else if ('frequency' in source) source.frequency.setTargetAtTime(frequency * (0.7 + speed * 0.85), t, 0.12);
      gain.gain.setTargetAtTime(attenuation * (id === 'fbd' ? 0.125 : 0.064) * (0.55 + 0.45 * speed), t, 0.085);
      if ((family === 'press' || family === 'capsule' || family === 'hplc') && t >= nextPulse) {
        tone(id === 'hplc' ? 200 : 285, attenuation * 0.027, 0.038, 'triangle'); nextPulse = t + 0.55 - 0.3 * speed;
      }
    },
    dispose() { stop(); levels.delete(id); },
  };
}
