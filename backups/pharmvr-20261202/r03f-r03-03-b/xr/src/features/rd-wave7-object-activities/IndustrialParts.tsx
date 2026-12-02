import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D, type InstancedMesh } from 'three';
import type { PracticeRun } from '../rd-wave6-activities/practiceRun';
import type { Readings } from '../rd-wave6-activities/activityTypes';
import { Round, Solid, ToolTag, type Point } from './ToolModels';

export const steel = '#afc2c8';
export const metalShadow = '#617b86';
export const frame = '#243e4a';
export const seal = '#172f3a';
export const teal = '#318b9b';
export const warm = '#d8ad69';
export const glass = '#95d8df';
export const front: Point = [Math.PI / 2, 0, 0];
export const across: Point = [0, 0, Math.PI / 2];

export function numberReading(facts: Readings, key: string, fallback = 0): number {
  const value = facts[key];
  return typeof value === 'number' ? value : fallback;
}

export function machineState(run: PracticeRun | undefined) {
  const observations = run?.observations ?? [];
  const latest = observations[observations.length - 1];
  let index = observations.length - 1;
  while (index >= 0 && observations[index].outcome !== 'recorded') index--;
  const recorded = observations[index];
  return {
    facts: run?.facts ?? {}, operation: recorded?.operation ?? '', sequence: recorded?.sequence ?? 0,
    held: run?.phase === 'held', corrected: latest?.outcome === 'corrected',
  };
}

export function Cycle({ step, paused, paint, seconds = 2.4, repeat = false }: {
  step: number; paused: boolean; paint: (phase: number) => void; seconds?: number; repeat?: boolean;
}) {
  const elapsed = useRef(0);
  const renderCurrent = useRef(paint);
  renderCurrent.current = paint;
  useLayoutEffect(() => {
    elapsed.current = 0;
    renderCurrent.current(0);
  }, [step]);
  useFrame((_, delta) => {
    if (!step || paused || (!repeat && elapsed.current >= seconds)) return;
    const next = elapsed.current + Math.min(delta, .055);
    elapsed.current = repeat ? next : Math.min(seconds, next);
    renderCurrent.current(elapsed.current / seconds);
  });
  return null;
}

export function Fastener({ at, radius = .012 }: { at: Point; radius?: number }) {
  return <mesh position={at} rotation={front}>
    <cylinderGeometry args={[radius, radius, .010, 6]} />
    <meshStandardMaterial color="#849ba5" metalness={.78} roughness={.34} />
  </mesh>;
}

export function Flange({ at, radius, tube = .009, vertical = false, color = steel }: {
  at: Point; radius: number; tube?: number; vertical?: boolean; color?: string;
}) {
  return <mesh position={at} rotation={vertical ? [0, 0, 0] : front}>
    <torusGeometry args={[radius, tube, 7, 24]} />
    <meshStandardMaterial color={color} metalness={.68} roughness={.31} />
  </mesh>;
}

export function Cutaway({ at, radius, bottom = radius, height, rotation, color = steel, half = Math.PI }: {
  at: Point; radius: number; bottom?: number; height: number; rotation?: Point; color?: string; half?: number;
}) {
  return <mesh position={at} rotation={rotation}>
    <cylinderGeometry args={[radius, bottom, height, 28, 1, true, (Math.PI * 2 - half) / 2, half]} />
    <meshStandardMaterial color={color} metalness={.67} roughness={.36} side={2} />
  </mesh>;
}

export function Conduit({ from, to, radius = .013, color = steel }: { from: Point; to: Point; radius?: number; color?: string }) {
  const x = to[0] - from[0], y = to[1] - from[1], z = to[2] - from[2];
  const length = Math.hypot(x, y, z);
  const tilt = Math.atan2(Math.hypot(x, z), y);
  const rotation = Math.atan2(x, z);
  const at: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  return <group position={at} rotation={[0, rotation, 0]}>
    <Round at={[0, 0, 0]} rotation={[tilt, 0, 0]} radius={radius} height={length} color={color} />
  </group>;
}

export function Panel({ at, status, active }: { at: Point; status: string; active: boolean }) {
  return <group position={at} name="RD.Industrial.HMI">
    <Solid at={[0, 0, 0]} size={[.144, .088, .041]} color={frame} />
    <Solid at={[0, .01, .023]} size={[.123, .042, .008]} color={active ? '#287d87' : '#24444f'} />
    <group position={[0, .011, .029]} scale={[.46, .32, 1]}><ToolTag at={[0, 0, 0]} text={status} width={.24} active={active} /></group>
    {['#52c19a', '#edb365', '#b96360'].map((color, i) =>
      <Round key={color} at={[(i - 1) * .028, -.031, .027]} radius={.008} height={.006} rotation={front} color={color} />)}
  </group>;
}

export function CapsulePiece({ part, at = [0, 0, 0], color, size = 1 }: { part: 'cap' | 'body'; at?: Point; color: string; size?: number }) {
  const cap = part === 'cap';
  const radius = cap ? .0185 : .0169;
  return <group position={at} scale={size}>
    <mesh position={[0, cap ? .015 : -.020, 0]}>
      <cylinderGeometry args={[radius, radius, cap ? .027 : .038, 13, 1, true]} />
      <meshStandardMaterial color={color} roughness={.31} side={2} />
    </mesh>
    <mesh position={[0, cap ? .0285 : -.039, 0]}>
      <sphereGeometry args={[radius, 13, 8, 0, Math.PI * 2, cap ? 0 : Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color={color} roughness={.31} />
    </mesh>
  </group>;
}

export type ParticlePose = {
  x: number; y: number; z: number; size?: number; tint?: number; visible?: boolean;
};

export function Stream({ name, count, radius, color, endColor = color, playback, speed = 1, pose }: {
  name: string; count: number; radius: number; color: string; endColor?: string;
  playback: 'run' | 'freeze' | 'rest'; speed?: number;
  pose: (unit: number, index: number, idle: boolean) => ParticlePose;
}) {
  const batch = useRef<InstancedMesh>(null);
  const transform = useRef(new Object3D());
  const palette = useRef({ start: new Color(), end: new Color(), result: new Color() });
  const phase = useRef({ time: 0, frame: 0, painted: false });
  const previous = useRef({ playback, speed, pose, color, endColor });
  useFrame((_, delta) => {
    const mesh = batch.current;
    if (!mesh) return;
    const clock = phase.current;
    const old = previous.current;
    const changed = !clock.painted || old.playback !== playback || old.pose !== pose || old.color !== color || old.endColor !== endColor || old.speed !== speed;
    if (playback === 'run') {
      clock.frame += Math.min(delta, .055);
      if (!changed && clock.frame < 1 / 30) return;
      clock.time = (clock.time + clock.frame * speed) % 1;
    } else if (!changed) return;
    clock.frame = 0;
    clock.painted = true;
    previous.current = { playback, speed, pose, color, endColor };
    const object = transform.current;
    const colors = palette.current;
    colors.start.set(color);
    colors.end.set(endColor);
    for (let index = 0; index < count; index++) {
      const point = pose((clock.time + index * .61803398875) % 1, index, playback === 'rest');
      object.position.set(point.x, point.y, point.z);
      object.scale.setScalar(point.visible === false ? .0001 : (point.size ?? 1));
      object.updateMatrix();
      mesh.setMatrixAt(index, object.matrix);
      if (endColor !== color || mesh.instanceColor) mesh.setColorAt(index, colors.result.copy(colors.start).lerp(colors.end, point.tint ?? 0));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return <instancedMesh name={name} ref={batch} args={[undefined, undefined, count]} frustumCulled={false} raycast={() => {}}>
    <sphereGeometry args={[radius, 8, 6]} />
    <meshStandardMaterial color={endColor === color ? color : '#ffffff'} roughness={.56} />
  </instancedMesh>;
}
