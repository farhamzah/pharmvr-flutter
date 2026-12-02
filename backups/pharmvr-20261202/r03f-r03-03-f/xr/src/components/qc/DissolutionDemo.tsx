import {RoundedBox, Text} from '@react-three/drei';
import {useEffect, useMemo, useRef, type RefObject} from 'react';
import {LatheGeometry, MathUtils, Path, Shape, ShapeGeometry, Vector2, type Group, type Mesh} from 'three';
import {usePresentationFrame} from '../../features/player-resume-r01/usePresentationFrame';

export const dissolutionStations = [-.4, -.24, -.08, .08, .24, .4];

export type DissolutionDemo = {
  powered: boolean;
  sample: boolean;
  sampleUsed: boolean;
  running: boolean;
  paused: boolean;
  onCommand?: (command: 'load' | 'start' | 'stop') => void;
};

function roundedVessel(radius: number, bottom: number, height: number, flared = false) {
  const profile = Array.from({length: 9}, (_, i) => {
    const angle = i * Math.PI / 16;
    return new Vector2(radius * Math.sin(angle), bottom + radius * (1 - Math.cos(angle)));
  });
  if (flared) profile.push(new Vector2(radius, height - .017), new Vector2(radius + .004, height - .005));
  profile.push(new Vector2(flared ? radius + .005 : radius, height));
  return new LatheGeometry(profile, 36);
}

function vesselCover() {
  const disk = new Shape();
  disk.absarc(0, 0, .075, 0, 2 * Math.PI, false);
  const spindle = new Path(), dosingPort = new Path();
  spindle.absarc(0, 0, .012, 0, 2 * Math.PI, true);
  dosingPort.absarc(.031, -.032, .017, 0, 2 * Math.PI, true);
  disk.holes.push(spindle, dosingPort);
  return new ShapeGeometry(disk, 32);
}

export function DissolutionWaterBath() {
  return (
    <group name="QC.Demo.Dissolution.Bath">
      <RoundedBox args={[1.028, .019, .331]} position={[0, .078, 0]} radius={.006} smoothness={2}>
        <meshStandardMaterial color="#3d5966" roughness={.46} metalness={.34} />
      </RoundedBox>
      <mesh position={[0, .206, -.162]}>
        <boxGeometry args={[1.014, .249, .006]} />
        <meshStandardMaterial color="#507286" roughness={.62} metalness={.22} />
      </mesh>
      <mesh position={[0, .206, .162]} renderOrder={5}>
        <boxGeometry args={[1.012, .252, .006]} />
        <meshStandardMaterial color="#abddec" transparent opacity={.10} roughness={.19} depthWrite={false} />
      </mesh>
      <mesh position={[0, .319, .159]} renderOrder={6}>
        <boxGeometry args={[1.004, .003, .001]} />
        <meshBasicMaterial color="#88c1d0" transparent opacity={.59} depthWrite={false} />
      </mesh>
      {[-.509, .509].map(x => (
        <group key={x}>
          <mesh position={[x, .206, 0]} renderOrder={4}>
            <boxGeometry args={[.007, .254, .325]} />
            <meshStandardMaterial color="#a4cddd" transparent opacity={.24} roughness={.25} depthWrite={false} />
          </mesh>
          <mesh position={[x, .333, 0]}>
            <boxGeometry args={[.012, .010, .322]} />
            <meshStandardMaterial color="#799aa8" metalness={.35} roughness={.35} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, .333, .162]}>
        <boxGeometry args={[1.022, .008, .011]} />
        <meshStandardMaterial color="#809daa" metalness={.31} roughness={.30} />
      </mesh>
      <mesh position={[.46, .104, .172]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[.012, .015, .025, 16]} />
        <meshStandardMaterial color="#9eb0b9" roughness={.27} metalness={.6} />
      </mesh>
    </group>
  );
}

export function DissolutionVessels({demo, paddles}: {demo: DissolutionDemo; paddles: RefObject<Group>}) {
  const [glass, medium, cover] = useMemo(() => [
    roundedVessel(.071, .166, .449, true),
    roundedVessel(.067, .171, .369),
    vesselCover(),
  ], []);
  useEffect(() => () => { glass.dispose(); medium.dispose(); cover.dispose(); }, [glass, medium, cover]);
  const tablets = useRef<(Mesh | null)[]>([]);
  const menisci = useRef<(Mesh | null)[]>([]);
  const animation = useRef({sample: false, used: false, dose: 0, stirred: 0});

  usePresentationFrame((_, delta) => {
    if (demo.paused || document.hidden) return;
    const time = animation.current;
    if (!demo.sample || !time.sample || (time.used && !demo.sampleUsed)) {
      time.dose = 0;
      time.stirred = 0;
    }
    time.sample = demo.sample;
    time.used = demo.sampleUsed;

    const dt = Math.min(delta, .075);
    if (demo.sample) time.dose = Math.min(.68, time.dose + dt);
    if (demo.running && time.dose >= .68) time.stirred += dt;
    const fall = time.dose / .68;
    const release = MathUtils.smoothstep(time.stirred, .9, 11);
    const angle = (time.stirred * 4.2) % (2 * Math.PI);

    paddles.current?.children.forEach((paddle, i) => { paddle.rotation.y = angle + i * .39; });
    tablets.current.forEach(tablet => {
      if (!tablet) return;
      const remaining = 1 - release;
      tablet.position.set(MathUtils.lerp(.031, .009, fall), MathUtils.lerp(.478, .179 + .0025 * remaining, fall * fall), MathUtils.lerp(.032, .014, fall));
      tablet.scale.set(remaining, .25 + .75 * remaining, remaining);
      tablet.visible = remaining > .035;
    });
    menisci.current.forEach((surface, i) => {
      if (surface) surface.scale.setScalar(1 + Math.sin(angle * 2 + i * .33) * .012 * MathUtils.smoothstep(time.stirred, 0, .4));
    });
  });

  return (
    <group name="QC.Demo.Dissolution.Vessels">
      {dissolutionStations.map((x, i) => (
        <group key={x} position={[x, 0, 0]} name={'QC.Demo.Dissolution.Vessel.' + (i + 1)}>
          <mesh geometry={glass} renderOrder={3} name="GlassVessel">
            <meshPhysicalMaterial color="#d0f1fa" transparent opacity={.22} roughness={.13} metalness={.05} clearcoat={.48} depthWrite={false} />
          </mesh>
          <mesh geometry={medium} renderOrder={1} name="DissolutionMedium">
            <meshStandardMaterial color="#88bdd0" transparent opacity={.15} roughness={.28} depthWrite={false} />
          </mesh>
          <mesh ref={node => { menisci.current[i] = node; }} position={[0, .369, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
            <torusGeometry args={[.066, .0015, 6, 32]} />
            <meshBasicMaterial color="#b6e0e8" transparent opacity={.77} depthWrite={false} />
          </mesh>
          <mesh position={[0, .449, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[.075, .0038, 8, 36]} />
            <meshStandardMaterial color="#b8dce6" roughness={.28} metalness={.25} />
          </mesh>
          <mesh geometry={cover} position={[0, .452, 0]} rotation={[-Math.PI / 2, 0, 0]} name="VesselCover">
            <meshStandardMaterial color="#567581" roughness={.45} metalness={.24} />
          </mesh>
          <mesh position={[.031, .453, .032]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[.017, .0017, 6, 20]} />
            <meshStandardMaterial color="#b5c5cb" roughness={.32} metalness={.41} />
          </mesh>
          {[.298, .329, .36].map((y, mark) => (
            <mesh key={y} position={[.033, y, .064]} renderOrder={4}>
              <boxGeometry args={[mark === 2 ? .017 : .011, .0016, .001]} />
              <meshBasicMaterial color="#c2e3ed" transparent opacity={.78} />
            </mesh>
          ))}
          {demo.sample && (
            <mesh ref={node => { tablets.current[i] = node; }} position={[.031, .478, .032]} name="Tablet">
              <cylinderGeometry args={[.0135, .0135, .005, 20]} />
              <meshStandardMaterial color="#fff0cb" roughness={.65} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function DissolutionControls({demo}: {demo: DissolutionDemo}) {
  const canLoad = demo.powered && !demo.running && (!demo.sample || demo.sampleUsed);
  const canStart = demo.powered && demo.sample && !demo.sampleUsed && !demo.running;
  const status = !demo.powered ? 'DAYA MATI'
    : demo.running ? 'DISOLUSI BERJALAN'
    : demo.sampleUsed ? 'GANTI SAMPEL'
    : demo.sample ? 'TABLET SIAP' : 'ISI TABLET';
  const buttons = [
    {command: 'load', label: 'ISI', active: canLoad, color: '#87b7c8'},
    {command: 'start', label: 'START', active: canStart, color: '#67c9a0'},
    {command: 'stop', label: 'STOP', active: demo.running, color: '#e58176'},
  ] as const;

  return (
    <group position={[.23, .081, .235]} name="QC.Demo.Dissolution.Controls">
      <RoundedBox args={[.568, .132, .025]} radius={.013} smoothness={3}>
        <meshStandardMaterial color="#243943" metalness={.26} roughness={.47} />
      </RoundedBox>
      <RoundedBox args={[.276, .092, .005]} position={[-.123, 0, .016]} radius={.006} smoothness={2}>
        <meshBasicMaterial color="#101f2c" />
      </RoundedBox>
      <Text position={[-.242, .022, .02]} fontSize={.013} color="#a7cad9" anchorX="left" fontWeight="bold">SIMULASI DISOLUSI</Text>
      <Text position={[-.242, -.015, .02]} fontSize={.014} color={demo.powered ? '#8ee3c5' : '#9faeb8'} anchorX="left" fontWeight="bold">{status}</Text>
      {buttons.map((button, i) => (
        <group key={button.command} position={[.017 + i * .086, 0, .019]} name={'QC.Demo.Dissolution.' + button.label}>
          <RoundedBox args={[.076, .051, .013]} radius={.008} smoothness={2}
            onClick={button.active && !demo.paused && demo.onCommand ? event => {
              event.stopPropagation();
              demo.onCommand?.(button.command);
            } : undefined}>
            <meshStandardMaterial color={button.active ? button.color : '#536770'} roughness={.49} />
          </RoundedBox>
          <Text position={[0, 0, .009]} fontSize={.014} color={button.active ? '#142e38' : '#d2dce1'} fontWeight="bold">{button.label}</Text>
        </group>
      ))}
    </group>
  );
}

