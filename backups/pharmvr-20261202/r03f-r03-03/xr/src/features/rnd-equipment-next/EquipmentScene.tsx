import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { useEffect, useMemo, useRef, Suspense } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitController } from 'three-stdlib';
import type { EquipmentSpec } from './catalog';
import type { EquipmentRun } from './process';
import coaterUrl from './assets/s11-fluid-bed-coater.glb?url';
import dryerUrl from './assets/s11-spray-dryer.glb?url';
import moldUrl from './assets/s13-mold-chiller-bench.glb?url';

interface SceneProps {
  spec: EquipmentSpec;
  run: EquipmentRun;
  parts: readonly string[];
  inspect(part: string): void;
  fill(cavity: number): void;
}

const originalDirection = new THREE.Vector3(2.4, 1.55, 3.2).normalize();
const originalTarget = new THREE.Vector3(0, .91, 0);
const previewModel = { coater: coaterUrl, dryer: dryerUrl, mold: moldUrl };

function Shell({ spec, run, parts, inspect, fill }: SceneProps) {
  const model = useGLTF(previewModel[spec.kind]);
  const copy = useMemo(() => {
    const next = model.scene.clone(true);
    if (spec.kind === 'mold') {
      next.traverse(node => {
        if (/^cavity-C\d{2}$/.test(node.name)) node.visible = false;
      });
    }
    return next;
  }, [model.scene, spec.kind]);
  const orbit = useRef<OrbitController>(null);
  const camera = useThree(value => value.camera);
  const focus = useMemo(() => {
    const target = run.selectedPart && copy.getObjectByName(run.selectedPart);
    return target ? new THREE.BoxHelper(target, 0x5addc5) : null;
  }, [copy, run.selectedPart]);
  useEffect(() => () => { focus?.dispose(); }, [focus]);

  useEffect(() => {
    if (!orbit.current) return;
    const target = run.selectedPart && copy.getObjectByName(run.selectedPart);
    const bounds = target && new THREE.Box3().setFromObject(target);
    const aim = bounds ? bounds.getCenter(new THREE.Vector3()) : originalTarget;
    const span = bounds ? Math.max(1.1, bounds.getSize(new THREE.Vector3()).length() * 2.1) : 3.8;
    camera.position.copy(aim).addScaledVector(originalDirection, span);
    orbit.current.target.copy(aim);
    orbit.current.update();
  }, [camera, copy, run.selectedPart]);

  useEffect(() => {
    if (spec.kind !== 'mold') return;
    const door = copy.getObjectByName('chiller-door');
    if (door) door.rotation.y = run.phase === 'cooling' ? 0 : -Math.PI / 5;
    focus?.update();
  }, [copy, focus, spec.kind, run.phase]);

  function inspectPart(event: ThreeEvent<MouseEvent>) {
    let object: THREE.Object3D | null = event.object;
    while (object && !parts.includes(object.name)) object = object.parent;
    if (!object) return;
    event.stopPropagation();
    inspect(object.name);
  }

  return <>
    <primitive object={copy} onClick={inspectPart} />
    {focus && <primitive object={focus} />}
    {spec.kind === 'mold' ? <Cavities run={run} fill={fill} /> : <Particles run={run} kind={spec.kind} />}
    <OrbitControls ref={orbit} makeDefault target={originalTarget} minDistance={.6} maxDistance={6} maxPolarAngle={1.56} enablePan enableDamping />
  </>;
}

function Particles({ run, kind }: { run: EquipmentRun; kind: 'coater' | 'dryer' }) {
  const particles = useRef<THREE.InstancedMesh>(null);
  const time = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const levels = { low: .65, medium: 1, high: 1.55 };
  const count = 48;
  const running = run.phase === 'running' && !run.hold;
  const collected = run.phase === 'observed' || run.phase === 'collected' || run.phase === 'complete';

  useFrame((_, delta) => {
    const cloud = particles.current;
    if (!cloud) return;
    if (running && !run.paused) time.current += Math.min(delta, .06) * levels[run.levels.airflow];
    for (let index = 0; index < count; index += 1) {
      const angle = index * 2.399 + time.current * 2;
      const height = (index / count + time.current * .52 * levels[run.levels.feed]) % 1;
      const pileR = .115 * Math.sqrt(index / count);
      if (collected) {
        const x = kind === 'dryer' ? .46 : .00;
        const y = kind === 'dryer' ? .47 : .725;
        dummy.position.set(x + Math.sin(angle) * pileR, y + .032 * (1 - index / count), Math.cos(angle) * pileR);
      } else if (kind === 'coater') {
        const distance = .105 + .20 * Math.sin(height * Math.PI);
        dummy.position.set(Math.cos(angle) * distance, .78 + height * .48, Math.sin(angle) * distance);
      } else {
        dummy.position.set(-.18 + Math.cos(angle) * height * .23, 1.57 - height * .67, Math.sin(angle) * height * .23);
      }
      dummy.scale.setScalar(collected || running || run.hold ? .90 + index % 4 * .08 : 0);
      dummy.updateMatrix();
      cloud.setMatrixAt(index, dummy.matrix);
    }
    cloud.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={particles} args={[undefined, undefined, count]} frustumCulled={false}>
    <sphereGeometry args={[.016, 8, 6]} />
    <meshStandardMaterial color={run.hold ? '#ef9862' : collected ? '#f2cf95' : '#e4d3af'} roughness={.58} />
  </instancedMesh>;
}

function Cavities({ run, fill }: { run: EquipmentRun; fill(index: number): void }) {
  const isOvula = run.equipmentId === 'S13-OVU';
  const shape = useMemo(() => {
    const profile = isOvula ? [[0, -.045], [.019, -.036], [.032, -.011], [.03, .027], [.011, .047], [0, .055]]
      : [[0, -.059], [.024, -.051], [.028, -.032], [.025, .016], [.012, .048], [0, .063]];
    return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 24);
  }, [isOvula]);
  useEffect(() => () => shape.dispose(), [shape]);
  const released = run.phase === 'collected' || run.phase === 'complete';
  return <group>
    {run.cavities.map((value, index) => {
      const x = ((index % 5) - 2) * .126;
      const z = index < 5 ? .069 : .207;
      const place = new THREE.Vector3(x, 1.024, z);
      return <group key={index} position={place}
        onClick={event => { event.stopPropagation(); fill(index); }}>
        <mesh position-y={.002}>
          <boxGeometry args={[.086, .014, .125]} />
          <meshStandardMaterial color={value === 'underfilled' ? '#a75944' : '#293e4f'} metalness={.45} />
        </mesh>
        {value !== 'empty' && <mesh geometry={shape} position-y={released ? .11 : .018} rotation-x={Math.PI / 2}
          scale={value === 'underfilled' ? .68 : 1}>
          <meshStandardMaterial color={value === 'underfilled' ? '#ed9e65' : isOvula ? '#e5c393' : '#eddbb8'} roughness={.56} />
        </mesh>}
      </group>;
    })}
  </group>;
}

export default function EquipmentScene(props: SceneProps) {
  const animate = props.spec.kind !== 'mold' && props.run.phase === 'running' &&
    !props.run.paused && !props.run.hold;
  return <Canvas dpr={[1, 1.25]} frameloop={animate ? 'always' : 'demand'}
    camera={{ position: [2.4, 2.05, 3.2], fov: 40, near: .05, far: 35 }}>
    <color attach="background" args={['#172831']} />
    <fog attach="fog" args={['#172831', 8, 18]} />
    <hemisphereLight args={['#e6f7ff', '#48515b', 2.25]} />
    <directionalLight color="#cde8ff" position={[3, 5, 2]} intensity={2.55} />
    <directionalLight color="#a7f3d4" position={[-2, 2, -3]} intensity={1.3} />
    <gridHelper args={[12, 24, '#577888', '#344954']} position-y={-.013} />
    <mesh rotation-x={-Math.PI / 2} position-y={-.018}>
      <planeGeometry args={[14, 14]} />
      <meshStandardMaterial color="#31434c" roughness={.92} />
    </mesh>
    <mesh position={[0, 1.8, -2.5]}>
      <boxGeometry args={[8.2, 3.5, .08]} />
      <meshStandardMaterial color="#293f4d" roughness={.87} />
    </mesh>
    {[-2.9, -1.5, 1.5, 2.9].map(x => <mesh key={x} position={[x, 1.8, -2.42]}>
      <boxGeometry args={[.05, 3.52, .06]} />
      <meshStandardMaterial color="#567080" />
    </mesh>)}
    <Suspense fallback={null}><Shell {...props} /></Suspense>
  </Canvas>;
}
