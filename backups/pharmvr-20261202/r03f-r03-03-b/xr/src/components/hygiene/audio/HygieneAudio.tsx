import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useHygieneStore } from '../../../stores/useHygieneStore';
import { useSimulationAudioStore } from '../../../stores/useSimulationAudioStore';
import { HYGIENE_STATION as S, HYGIENE_ACTION_ANCHORS as A } from '../architecture/stationLayout';

export type HygieneCue = 'DISPENSER_ACTION' | 'HANDWASH_ACTION' | 'UI_CONFIRM' | 'UI_ERROR';
export const hygieneAudioBus = new EventTarget();
export function playHygieneCue(cue: HygieneCue) {
  hygieneAudioBus.dispatchEvent(new CustomEvent('cue', { detail: cue }));
}

/** Scene-owned, procedural local audio. No fetch, transport, or evidence effect. */
export class HygieneAudioEngine {
  private master: GainNode;
  private room: GainNode;
  private water: GainNode;
  private waterPanner: PannerNode;
  private sources: AudioBufferSourceNode[] = [];
  private disposed = false;

  constructor(readonly context: AudioContext) {
    this.master = context.createGain(); this.master.gain.value = 0;
    this.master.connect(context.destination);
    const roomFilter = context.createBiquadFilter(); roomFilter.type = 'lowpass'; roomFilter.frequency.value = 260;
    this.room = context.createGain(); this.room.gain.value = 0.015;
    this.room.connect(roomFilter); roomFilter.connect(this.master);
    const waterFilter = context.createBiquadFilter(); waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 850; waterFilter.Q.value = 0.5;
    this.water = context.createGain(); this.water.gain.value = 0;
    this.waterPanner = context.createPanner(); this.waterPanner.panningModel = 'HRTF';
    this.waterPanner.distanceModel = 'inverse'; this.waterPanner.refDistance = 1;
    this.waterPanner.maxDistance = 9; this.waterPanner.rolloffFactor = 1.5;
    this.waterPanner.positionX.value = S.origin[0] + A.water[2];
    this.waterPanner.positionY.value = A.water[1]; this.waterPanner.positionZ.value = 0;
    this.water.connect(waterFilter); waterFilter.connect(this.waterPanner); this.waterPanner.connect(this.master);
    const noise = context.createBuffer(1, Math.floor(context.sampleRate * 2), context.sampleRate);
    const channel = noise.getChannelData(0);
    let seed = 61831;
    for (let i = 0; i < channel.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      channel[i] = ((seed >>> 0) / 0xffffffff) * 2 - 1;
    }
    for (const destination of [this.room, this.water]) {
      const source = context.createBufferSource(); source.buffer = noise; source.loop = true;
      source.connect(destination); source.start(); this.sources.push(source);
    }
  }

  configure(volume: number, muted: boolean, waterOn: boolean, visible: boolean) {
    if (this.disposed) return;
    const now = this.context.currentTime;
    this.master.gain.setTargetAtTime(muted || !visible ? 0 : Math.max(0, Math.min(1, volume)), now, 0.05);
    this.water.gain.setTargetAtTime(waterOn ? 0.035 : 0, now, 0.04);
  }

  listener(position: THREE.Vector3, forward: THREE.Vector3, up: THREE.Vector3) {
    const listener = this.context.listener;
    if ('positionX' in listener) {
      listener.positionX.value = position.x; listener.positionY.value = position.y; listener.positionZ.value = position.z;
      listener.forwardX.value = forward.x; listener.forwardY.value = forward.y; listener.forwardZ.value = forward.z;
      listener.upX.value = up.x; listener.upY.value = up.y; listener.upZ.value = up.z;
    }
  }

  cue(kind: HygieneCue) {
    if (this.disposed || this.context.state !== 'running') return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator(); const gain = this.context.createGain();
    const physical = kind === 'DISPENSER_ACTION' || kind === 'HANDWASH_ACTION';
    const panner = physical ? this.context.createPanner() : null;
    if (panner) {
      panner.panningModel = 'HRTF'; panner.refDistance = 1;
      const anchor = kind === 'DISPENSER_ACTION' ? A.soap : A.water;
      panner.positionX.value = S.origin[0] + anchor[2];
      panner.positionY.value = anchor[1]; panner.positionZ.value = -anchor[0];
      gain.connect(panner); panner.connect(this.master);
    } else gain.connect(this.master);
    osc.type = kind === 'HANDWASH_ACTION' ? 'triangle' : 'sine';
    osc.frequency.value = kind === 'UI_ERROR' ? 190 : kind === 'UI_CONFIRM' ? 390 : kind === 'DISPENSER_ACTION' ? 240 : 110;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(physical ? 0.012 : 0.007, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain); osc.start(now); osc.stop(now + 0.18);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); panner?.disconnect(); };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const source of this.sources) { source.stop(); source.disconnect(); }
    this.sources = [];
    this.room.disconnect(); this.water.disconnect(); this.waterPanner.disconnect(); this.master.disconnect();
  }
}

export function HygieneAudioScene() {
  const { gl } = useThree();
  const engine = useRef<HygieneAudioEngine | null>(null);
  const context = useRef<AudioContext | null>(null);
  const position = useRef(new THREE.Vector3());
  const forward = useRef(new THREE.Vector3());
  const up = useRef(new THREE.Vector3());
  const quaternion = useRef(new THREE.Quaternion());
  useEffect(() => {
    let disposed = false;
    const sync = () => {
      const settings = useSimulationAudioStore.getState();
      engine.current?.configure(settings.volume, settings.muted, useHygieneStore.getState().waterRunning, !document.hidden);
    };
    const activate = () => {
      if (disposed || document.hidden) return;
      try {
        if (!context.current) {
          const Constructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!Constructor) { useSimulationAudioStore.getState().setPlayback('unsupported'); return; }
          context.current = new Constructor();
          engine.current = new HygieneAudioEngine(context.current);
        }
        void context.current.resume().then(() => {
          if (!disposed) { useSimulationAudioStore.getState().setPlayback('active'); sync(); }
        }).catch(() => useSimulationAudioStore.getState().setPlayback('blocked'));
      } catch { useSimulationAudioStore.getState().setPlayback('error'); }
    };
    const gesture = (event: Event) => { if (event.isTrusted) activate(); };
    const request = () => activate();
    const cue = (event: Event) => engine.current?.cue((event as CustomEvent<HygieneCue>).detail);
    const visibility = () => { sync(); if (document.hidden) void context.current?.suspend(); };
    window.addEventListener('pointerdown', gesture); window.addEventListener('keydown', gesture);
    window.addEventListener('hygiene-audio-request', request);
    hygieneAudioBus.addEventListener('cue', cue);
    document.addEventListener('visibilitychange', visibility);
    const offHygiene = useHygieneStore.subscribe(sync);
    const offSettings = useSimulationAudioStore.subscribe(sync);
    return () => {
      disposed = true; offHygiene(); offSettings();
      window.removeEventListener('pointerdown', gesture); window.removeEventListener('keydown', gesture);
      window.removeEventListener('hygiene-audio-request', request);
      hygieneAudioBus.removeEventListener('cue', cue);
      document.removeEventListener('visibilitychange', visibility);
      engine.current?.dispose(); engine.current = null;
      if (context.current) void context.current.close().catch(() => {});
      context.current = null;
      useSimulationAudioStore.getState().setPlayback('idle');
      useSimulationAudioStore.getState().setOutputRms(0);
    };
  }, []);
  useFrame(({ camera }) => {
    const audio = engine.current; if (!audio) return;
    const effective = gl.xr.isPresenting ? gl.xr.getCamera() : camera;
    effective.getWorldPosition(position.current);
    effective.getWorldDirection(forward.current);
    up.current.set(0, 1, 0).applyQuaternion(effective.getWorldQuaternion(quaternion.current));
    audio.listener(position.current, forward.current, up.current);
  });
  return null;
}

export function HygieneAudioControls() {
  const { volume, muted, setVolume, toggleMute, playback } = useSimulationAudioStore();
  return <details className="hygiene-audio-controls" data-shell-region="HygieneAudioControls">
    <summary>Audio Hygiene · {muted ? 'Senyap' : `${Math.round(volume * 100)}%`}</summary>
    <button type="button" onClick={() => window.dispatchEvent(new Event('hygiene-audio-request'))}>
      {playback === 'active' ? 'Pulihkan audio' : 'Aktifkan audio'}
    </button>
    <button type="button" onClick={toggleMute} aria-pressed={muted}>{muted ? 'Bunyikan' : 'Senyapkan'}</button>
    <label>Volume <input type="range" min="0" max="100" value={Math.round(volume * 100)}
      onChange={event => setVolume(Number(event.target.value) / 100)} /></label>
    <small>{playback === 'active' ? 'Audio aktif' : playback === 'blocked' ? 'Klik aktifkan audio' : 'Suara menunggu interaksi'}</small>
  </details>;
}
