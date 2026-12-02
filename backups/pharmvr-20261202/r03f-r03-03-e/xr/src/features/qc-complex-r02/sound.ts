import {qcInteractionAllowed} from './hostBoundary';
import { useQCComplexStore } from './store';
let context: AudioContext | null = null;
const activeSources = new Set<AudioBufferSourceNode>();
export function silenceQCAudio() { for (const source of activeSources) { try { source.stop(); } catch {} } activeSources.clear(); }
export const audioEvidence = { footsteps: 0, doors: 0, context: 'locked' };
export async function enableQCAudio() {
  try { context ??= new AudioContext(); await context.resume(); useQCComplexStore.setState({ audioEnabled: true }); audioEvidence.context = context.state; } catch { audioEvidence.context = 'unavailable'; }
}
export function qcSound(kind: 'step' | 'door') {
  const state = useQCComplexStore.getState();
  if (!qcInteractionAllowed() || useQCComplexStore.getState().paused || !context || context.state !== 'running' || !state.audioEnabled || state.muted) return;
  const duration = kind === 'step' ? .10 : .65, length = Math.floor(context.sampleRate * duration), buffer = context.createBuffer(1, length, context.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / length * (kind === 'step' ? 9 : 3));
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
  source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.value = kind === 'step' ? 850 : 1450; gain.gain.value = kind === 'step' ? .12 : .055;
  source.connect(filter).connect(gain).connect(context.destination); activeSources.add(source); source.start(); source.onended = () => { activeSources.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); };
  if (kind === 'step') audioEvidence.footsteps++; else audioEvidence.doors++;
}
