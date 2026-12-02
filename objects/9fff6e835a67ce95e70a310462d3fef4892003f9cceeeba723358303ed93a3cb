import { useLayoutEffect, useRef, type MutableRefObject } from 'react';
import { RoundedBox } from '@react-three/drei';
import { usePresentationFrame as useFrame } from '../../player-resume-r01/usePresentationFrame';
import * as THREE from 'three';

type Vector = [number, number, number];
type Material = JSX.IntrinsicElements['meshStandardMaterial'];
type Part = { at: Vector; size: Vector };

// A small shared roughness texture gives the steel a directional finish with no asset download.
function brushedRoughness() {
  const width = 64, height = 64;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const grain = (Math.imul(y + 1, 2654435761) >>> 26) - 31;
    for (let x = 0; x < width; x++) {
      const value = 147 + grain + Math.round(6 * Math.sin(x / 10 + y));
      const index = (y * width + x) * 4;
      data.set([value, value, value, 255], index);
    }
  }
  const texture = new THREE.DataTexture(data, width, height);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const brushed = { color: '#bac7cb', metalness: .71, roughness: .72, roughnessMap: brushedRoughness(), envMapIntensity: 1.22 };
const machined = { color: '#b8c7ce', metalness: .8, roughness: .28, envMapIntensity: 1.45 };
const gasket = { color: '#263642', metalness: .1, roughness: .71 };
const belt = { color: '#287c68', metalness: .04, roughness: .68 };

function Boxes({ parts, material }: { parts: Part[]; material: Material }) {
  const instance = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!instance.current) return;
    const matrix = new THREE.Matrix4();
    parts.forEach(({ at, size }, index) => {
      matrix.makeScale(...size).setPosition(...at);
      instance.current!.setMatrixAt(index, matrix);
    });
    instance.current.instanceMatrix.needsUpdate = true;
    instance.current.computeBoundingSphere();
  }, [parts]);
  return <instancedMesh ref={instance} args={[undefined, undefined, parts.length]}>
    <boxGeometry />
    <meshStandardMaterial {...material} />
  </instancedMesh>;
}

function Panes({ width, height, centerZ }: { width: number; height: number; centerZ: number }) {
  return <group position={[0, 0, centerZ]}>
    <mesh renderOrder={20} raycast={() => {}}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial color="#a0d3e3" transparent opacity={.155} roughness={.22}
        depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, height * .32, .003]} renderOrder={21} raycast={() => {}}>
      <planeGeometry args={[width, .032]} />
      <meshBasicMaterial color="#e7fbff" transparent opacity={.16} depthWrite={false} />
    </mesh>
  </group>;
}

const servicePanels = Array.from({ length: 5 }, (_, index) => -4.88 + index * 1.35);
const handles: Part[] = servicePanels.flatMap(x => [-.085, .085].map(y => ({
  at: [x + .45, .48 + y, .661], size: [.05, .026, .076],
})));

export function CartonerCabinet() {
  return <group name="SecondaryCartoner.StainlessCabinet">
    <RoundedBox args={[6.84, .84, 1.24]} radius={.028} smoothness={2} position={[-2.15, .49, 0]} castShadow receiveShadow>
      <meshStandardMaterial {...brushed} />
    </RoundedBox>
    <Boxes parts={[
      { at: [-2.15, .082, 0], size: [6.71, .105, 1.13] },
      { at: [-2.15, .858, .626], size: [6.76, .065, .054] },
      ...servicePanels.map((x): Part => ({ at: [x, .48, .623], size: [1.264, .638, .024] })),
    ]} material={gasket} />
    {servicePanels.map(x => <RoundedBox key={x} args={[1.234, .601, .038]} radius={.012} smoothness={2}
      position={[x, .48, .638]} receiveShadow>
      <meshStandardMaterial {...brushed} />
    </RoundedBox>)}
    <Boxes parts={handles} material={machined} />
    <Boxes parts={servicePanels.map(x => ({ at: [x + .45, .48, .706], size: [.042, .195, .038] }))} material={gasket} />
    <Boxes parts={Array.from({ length: 11 }, (_, index) => ({
      at: [.25 + index * .062, .253, .66], size: [.036, .017, .003],
    }))} material={gasket} />
  </group>;
}

const bayEdges = [-5.45, -4.08, -2.73, -1.35, .02, 1.43];
const bays = bayEdges.slice(0, -1).map((left, index) => {
  const right = bayEdges[index + 1];
  return { center: (left + right) / 2, width: right - left - .09 };
});
const guardSkeleton: Part[] = [
  ...bayEdges.flatMap(x => [-.58, .60].map((z): Part => ({ at: [x, 1.74, z], size: [.058, 1.36, .061] }))),
  ...[-.58, .60].map((z): Part => ({ at: [-2.01, 2.416, z], size: [6.96, .091, .112] })),
  ...[bayEdges[0], -2.73, bayEdges[bayEdges.length - 1]].map((x): Part => ({ at: [x, 2.415, .01], size: [.088, .083, 1.27] })),
  { at: [-2.01, 1.095, .60], size: [6.96, .071, .081] },
  { at: [-2.01, 1.095, -.58], size: [6.96, .071, .081] },
];
const guardInserts: Part[] = bays.flatMap(({ center, width }): Part[] => [
  ...[-.5, .5].map(y => ({ at: [center, y, 0] as Vector, size: [width, .052, .058] as Vector })),
  ...[-1, 1].map(edge => ({ at: [center + edge * (width / 2 - .021), 0, 0] as Vector, size: [.045, 1, .055] as Vector })),
]);
const guardHandles: Part[] = bays.flatMap(({ center, width }): Part[] => [
  { at: [center + width * .32, -.036, .061], size: [.043, .192, .048] },
  ...[-.119, .048].map((y): Part => ({ at: [center + width * .32, y, .029], size: [.055, .025, .07] })),
]);

export function CartonerGuard({ closed }: { closed: boolean }) {
  const doors = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (doors.current) doors.current.position.y = THREE.MathUtils.damp(doors.current.position.y, closed ? 1.75 : 2.25, 7, Math.min(delta, .05));
  });
  return <group name="SecondaryCartoner.Guard">
    <Boxes parts={guardSkeleton} material={machined} />
    <RoundedBox args={[6.88, .112, .32]} radius={.016} smoothness={2} position={[-2.01, 2.46, -.435]}>
      <meshStandardMaterial {...brushed} />
    </RoundedBox>
    <mesh position={[-2.01, 2.357, -.37]}>
      <boxGeometry args={[6.63, .027, .052]} />
      <meshBasicMaterial color="#e8faff" />
    </mesh>
    <group ref={doors} position={[0, 1.75, .574]} name="SecondaryCartoner.GuardDoors">
      <Boxes parts={guardInserts} material={machined} />
      <Boxes parts={guardHandles} material={gasket} />
      {bays.map(({ center, width }) => <group key={center} position={[center, 0, 0]}>
        <Panes width={width - .092} height={.95} centerZ={.012} />
      </group>)}
    </group>
    <mesh position={[1.397, 1.188, .647]}>
      <boxGeometry args={[.105, .083, .031]} />
      <meshStandardMaterial color={closed ? '#26775d' : '#e8a321'} roughness={.48} />
    </mesh>
  </group>;
}

const beltSlats: Part[] = Array.from({ length: 22 }, (_, index) => ({
  at: [-5.34 + .485 * index, 1.113, 0], size: [.028, .008, .418],
}));
const conveyorRails: Part[] = [-1, 1].flatMap(side => [
  { at: [-.045, 1.006, side * .57], size: [11.17, .151, .12] },
  { at: [-.045, 1.093, side * .39], size: [11.17, .048, .266] },
  { at: [-.045, 1.169, side * .27], size: [10.96, .037, .036] },
  ...[-5.15, -3.85, -2.54, -1.24, .08, 1.42, 2.74, 4.06, 5.28].map((x): Part => ({
    at: [x, 1.132, side * .286], size: [.033, .112, .044],
  })),
]);
const conveyorLegs: Part[] = [1.73, 3.65, 5.18].flatMap(x => [
  ...[-.48, .48].map(z => ({ at: [x, .51, z] as Vector, size: [.085, .86, .079] as Vector })),
  { at: [x, .28, 0], size: [.065, .062, 1] },
]);
const conveyorFeet: Part[] = [1.73, 3.65, 5.18].flatMap(x => [-.48, .48].map(z => ({
  at: [x, .05, z] as Vector, size: [.147, .06, .142] as Vector,
})));

export function CartonerConveyor({ clock }: { clock: MutableRefObject<number> }) {
  const slats = useRef<THREE.Group>(null);
  useFrame(() => {
    if (slats.current) slats.current.position.x = (clock.current * .54) % .485;
  });
  return <group name="SecondaryCartoner.Conveyor">
    <Boxes parts={[...conveyorRails, ...conveyorLegs]} material={machined} />
    <Boxes parts={conveyorFeet} material={gasket} />
    <RoundedBox args={[11.11, .082, .49]} radius={.027} smoothness={2} position={[-.03, 1.068, 0]}>
      <meshStandardMaterial {...belt} />
    </RoundedBox>
    <group ref={slats} name="SecondaryCartoner.BeltTravel">
      <Boxes parts={beltSlats} material={{ color: '#459685', roughness: .75, metalness: .05 }} />
    </group>
    {[-5.48, 5.43].map(x => <mesh key={x} position={[x, 1.059, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[.059, .059, .59, 16]} />
      <meshStandardMaterial {...machined} />
    </mesh>)}
    <group position={[4.78, .773, .32]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[.145, .145, .295, 18]} /><meshStandardMaterial {...gasket} /></mesh>
      {[-.1, -.05, 0, .05, .1].map(y => <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[.158, .158, .022, 18]} /><meshStandardMaterial {...gasket} />
      </mesh>)}
      <mesh position={[0, .162, 0]}><cylinderGeometry args={[.112, .112, .051, 18]} /><meshStandardMaterial {...machined} /></mesh>
    </group>
  </group>;
}

export function CasePackingCell({ cases }: { cases: number }) {
  return <group name="SecondaryCartoner.CasePacker">
    <RoundedBox args={[2.11, .82, 1.76]} radius={.028} smoothness={2} position={[0, .45, 0]} castShadow>
      <meshStandardMaterial {...brushed} />
    </RoundedBox>
    <Boxes parts={[
      ...[-.991, .991].flatMap(x => [-.813, .813].map((z): Part => ({ at: [x, 1.684, z], size: [.066, 1.668, .066] }))),
      ...[.92, 2.477].flatMap(y => [-.813, .813].map((z): Part => ({ at: [0, y, z], size: [2.09, .135, .093] }))),
      ...[.92, 2.477].flatMap(y => [-.991, .991].map((x): Part => ({ at: [x, y, 0], size: [.085, .135, 1.69] }))),
      { at: [-.052, 2.27, -.19], size: [1.84, .104, .096] },
      { at: [.1, 2.028, -.19], size: [.18, .39, .12] },
      { at: [.10, 1.818, -.19], size: [.39, .042, .21] },
      { at: [-.025, 1.766, -.19], size: [.041, .09, .158] },
      { at: [.23, 1.766, -.19], size: [.041, .09, .158] },
    ]} material={machined} />
    <group position={[0, 1.73, 0]}><Panes width={1.91} height={1.43} centerZ={.819} /></group>
    <group position={[.988, 1.73, 0]} rotation={[0, Math.PI / 2, 0]}><Panes width={1.53} height={1.43} centerZ={0} /></group>
    <Boxes parts={[
      { at: [0, 1.028, 0], size: [2.14, .126, .69] },
      { at: [0, 1.106, 0], size: [2.13, .043, .47] },
    ]} material={belt} />
    <group position={[.1, 1.132, 0]}>
      <RoundedBox args={[.75, .38, .48]} radius={.008} smoothness={1} position={[0, .19, 0]}>
        <meshStandardMaterial color="#b68e60" roughness={.89} />
      </RoundedBox>
      {cases > 0 ? <Boxes parts={[
        { at: [0, .383, 0], size: [.082, .009, .485] },
        { at: [0, .22, .244], size: [.26, .116, .006] },
      ]} material={{ color: '#efe4c8', roughness: .81 }} /> : <>
        {[-1, 1].map(side => <mesh key={side} position={[0, .397, side * .293]} rotation={[side * .29, 0, 0]}>
          <boxGeometry args={[.75, .014, .145]} /><meshStandardMaterial color="#cba475" roughness={.89} />
        </mesh>)}
        <mesh position={[0, .382, 0]}><boxGeometry args={[.72, .011, .447]} /><meshStandardMaterial color="#81603e" roughness={.91} /></mesh>
      </>}
    </group>
    <group position={[.81, 1.72, .88]}>
      <RoundedBox args={[.29, .24, .095]} radius={.021} smoothness={2}><meshStandardMaterial {...gasket} /></RoundedBox>
      <mesh position={[0, .026, .052]}><planeGeometry args={[.195, .112]} /><meshBasicMaterial color={cases > 0 ? '#5ce2a6' : '#4c96c0'} /></mesh>
    </group>
  </group>;
}
