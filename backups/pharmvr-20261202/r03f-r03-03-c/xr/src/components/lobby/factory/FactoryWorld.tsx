import {usePresentationFrame as useFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import {Suspense, useMemo, useRef, type MutableRefObject} from 'react';
import {Environment, RoundedBox} from '@react-three/drei';
import { useLoader} from '@react-three/fiber';
import {Interactive, useXR} from '@react-three/xr';
import * as THREE from 'three';
import {Blocks, CanvasSign, type Block} from '../AtriumPrimitives';
import {AtriumPlant} from '../prototype/AtriumPlant';
import {ViraGLBInner, type ViraRuntimeState} from '../ViraGLB';
import {FactoryDestinationDoor, FactoryDoor} from './FactoryDoor';
import {FactoryCeiling, FactoryFloorLighting, makeFactoryStone} from './FactoryFinishes';
import {FactoryTouchscreen, screenAngle, screenPosition} from './FactoryTouchscreen';
import {RoomContinuation} from '../RoomContinuation';
import RdReceptionContinuation from '../../../features/rd-complex-r01/RdReceptionContinuation';
import {atRoomEntry, closedFactoryDoors, updateDoor, displayBenches, hall, mapDesk, planters, portalHeight, portals, sceneDoorWidth, viraDesk, viraPosition,
  type DoorFrames, type DoorPermit, type Point, type Portal} from './factoryLayout';

type Vec3 = [number, number, number];
const marble = '#e9e1d2';
const joinery = '#aa8865';
const titanium = '#a5abb2';
const navy = '#173555';
const warm = '#ffedc9';

function Slab({at, width, depth, tile}: {at: Vec3; width: number; depth: number; tile: HTMLCanvasElement}) {
  const repeat = useMemo(() => new THREE.Vector2(width / 1.44, depth / 1.44), [width, depth]);
  return <mesh position={at} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[width, depth]}/>
    <meshPhysicalMaterial color="#e8e1da" metalness={.18} roughness={.25} clearcoat={.72} clearcoatRoughness={.24}>
      <canvasTexture attach="map" image={tile} wrapS={THREE.RepeatWrapping} wrapT={THREE.RepeatWrapping}
        repeat={repeat} colorSpace={THREE.SRGBColorSpace} anisotropy={4}/>
    </meshPhysicalMaterial>
  </mesh>;
}

function LightStrip({at, size, color = warm}: {at: Vec3; size: Vec3; color?: string}) {
  return <mesh position={at}><boxGeometry args={size}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>;
}

const wallUnits = [
  {wing: 'north', at: [0, 0, -hall.halfDepth], yaw: 0, width: hall.halfWidth * 2},
  {wing: 'south', at: [0, 0, hall.halfDepth], yaw: Math.PI, width: hall.halfWidth * 2},
  {wing: 'west', at: [-hall.halfWidth, 0, 0], yaw: Math.PI / 2, width: hall.halfDepth * 2},
  {wing: 'east', at: [hall.halfWidth, 0, 0], yaw: -Math.PI / 2, width: hall.halfDepth * 2},
] as const;
function WallEnvelope() {
  return <>{wallUnits.map(({wing, at, yaw, width}) => {
    const openings = portals.filter(portal => portal.wing === wing)
      .map(portal => ({
        center: wing === 'west' ? -portal.z : wing === 'east' ? portal.z : portal.x,
        half: portal.width / 2,
      })).sort((a, b) => a.center - b.center);
    const blocks: Block[] = [], ribs: Block[] = [], cove: Block[] = [], frames: Block[] = [], sconces: Block[] = [];
    let edge = -width / 2;
    for (const cut of [...openings, {center: width / 2, half: 0}]) {
      const end = cut.center - cut.half;
      const span = end - edge;
      const center = (edge + end) / 2;
      if (span > .02) {
        blocks.push({p: [center, portalHeight / 2, -.075], s: [span, portalHeight, .17]});
        ribs.push({p: [center, .106, .049], s: [span, .21, .067]});
        if (span > .54) {
          const half = Math.min(.43, span * .33);
          frames.push({p: [center, 2.42, .042], s: [half * 2 + .08, 4.68, .092]});
          for (let x = center - half; x <= center + half; x += .073) {
            cove.push({p: [x, 2.42, .104], s: [.037, 4.65, .090]});
          }
          ribs.push({p: [center, 1.70, .169], s: [.166, .82, .12]});
          sconces.push({p: [center, 1.70, .24], s: [.076, .70, .021]});
        }
      }
      edge = cut.center + cut.half;
    }
    blocks.push({p: [0, (hall.height + portalHeight) / 2, -.075], s: [width, hall.height - portalHeight, .17]});
    const panels = Math.ceil(width / 1.70);
    for (let i = 0; i < panels; i++) {
      const span = width / panels;
      blocks.push({p: [-width / 2 + span * (i + .5), 4.035, .018], s: [span - .017, 1.33, .046]});
    }
    ribs.push({p: [0, 4.82, .108], s: [width, .23, .30]});
    return <group key={wing} position={[...at]} rotation={[0, yaw, 0]}>
      <Blocks items={blocks} color={marble} roughness={.59}/>
      <Blocks items={ribs} color={titanium} metalness={.62} roughness={.38}/>
      <Blocks items={frames} color="#534435" metalness={.30} roughness={.46}/>
      <Blocks items={cove} color={joinery} roughness={.43} metalness={.22}/>
      {sconces.map(({p, s}, i) => <LightStrip key={i} at={p} size={s}/>)}
      <LightStrip at={[0, 4.69, .191]} size={[width, .035, .09]}/>
    </group>;
  })}</>;
}

function Vestibule({portal, tile, authorized, interactive, opening, activate,connectorPhase,continuation=false,rdPhase,hideInner=false}: {
  portal: Portal; tile: HTMLCanvasElement; authorized: boolean; interactive: boolean;
  opening: () => boolean; activate: () => void;connectorPhase?:()=>number;continuation?:boolean;rdPhase?:()=>number;hideInner?:boolean;
}) {
  const depth = portal.depth, width = portal.width;
  const sideWidth = (width - sceneDoorWidth) / 2 + .14;
  const panels: Block[] = [
    {p: [-width / 2 - .07, 1.58, -depth / 2], s: [.14, 3.18, depth]},
    {p: [width / 2 + .07, 1.58, -depth / 2], s: [.14, 3.18, depth]},
    {p: [0, 3.18, -depth / 2], s: [width + .25, .15, depth]},
    {p: [-sceneDoorWidth / 2 - sideWidth / 2, 1.58, -depth - .09], s: [sideWidth, 3.18, .18]},
    {p: [sceneDoorWidth / 2 + sideWidth / 2, 1.58, -depth - .09], s: [sideWidth, 3.18, .18]},
    {p: [0, 2.89, -depth - .09], s: [sceneDoorWidth, .56, .18]},
  ];
  if(portal.id==='rnd'&&rdPhase)panels.push(
    {p:[-1.43,1.58,-depth+1+.06],s:[.70,3.18,.18]},
    {p:[1.43,1.58,-depth+1+.06],s:[.70,3.18,.18]},
    {p:[0,2.89,-depth+1+.06],s:[sceneDoorWidth,.56,.18]});
  return <group position={[portal.x, 0, portal.z]} rotation={[0, portal.yaw, 0]}>
    <Slab at={[0, 0, -depth / 2]} width={width} depth={depth} tile={tile}/>
    <Blocks items={panels} color="#d1d9db" metalness={.18} roughness={.44}/>
    <Blocks items={[-1, 1].flatMap(side => [
      {p: [side * (width / 2 - .025), .30, -depth / 2], s: [.039, .55, depth - .08]},
      {p: [side * (width / 2 - .027), 2.53, -depth / 2], s: [.04, .31, depth - .08]},
    ])} color="#78909c" metalness={.42} roughness={.33}/>
    {[-1, 1].map(side => <group key={side}>
      <LightStrip at={[side * (width / 2 - .19), 3.087, -depth / 2]} size={[.09, .023, depth - .1]}/>
      <LightStrip at={[side * (width / 2 - .24), .009, -depth / 2]} size={[.043, .01, depth - .18]} color="#82b7d8"/>
    </group>)}
    {!hideInner&&!(continuation&&portal.id==='premium')&&<FactoryDestinationDoor portal={portal} authorized={authorized} interactive={interactive} opening={opening} activate={activate} connectorPhase={connectorPhase} reviewOnly={interactive&&portal.id==='rnd'&&!portal.scene} rdPhase={rdPhase}/>}
    {portal.id==='rnd'&&rdPhase&&<RdReceptionContinuation portal={portal}/>}
    </group>;
}

function OrientationWall({logo}: {logo: THREE.Texture}) {
  const panels = [
    {x: -5.87, title: 'R&D · MUTU & GUDANG', detail: 'R&D  /  QUALITY ASSURANCE  /  QUALITY CONTROL  /  GUDANG', hue: '#173b61'},
    {x: 5.87, title: 'BAGIAN PENUNJANG', detail: 'SECONDARY PACKING  /  ENGINEERING  /  PURCHASING  /  PPIC', hue: '#204264'},
  ];
  return <>
    {[-1, 1].map(side => <group key={side} position={[side * 6.37, 0, -8.245]}>
      <RoundedBox args={[6.80, 4.45, .17]} position={[0, 2.33, 0]} radius={.085} smoothness={3}>
        <meshPhysicalMaterial color="#cdc8bc" metalness={.30} roughness={.31} clearcoat={.48}/>
      </RoundedBox>
      <Blocks items={[-2.91, -1.45, 0, 1.45, 2.91].map(x =>
        ({p: [x, 2.35, .091], s: [.031, 4.23, .048]}))}
        color="#a89a80" metalness={.72} roughness={.31}/>
      <Blocks items={[-3.10, 3.10].flatMap(x => Array.from({length: 6}, (_, i) =>
        ({p: [x + (i - 2.5) * .069, 2.34, .095] as Vec3, s: [.038, 4.34, .096] as Vec3})))}
        color="#917251" metalness={.22} roughness={.38}/>
      <LightStrip at={[0, 4.46, .094]} size={[5.82, .027, .025]} color="#fff1d7"/>
      <LightStrip at={[0, .24, .094]} size={[5.82, .021, .025]} color="#f2dfbf"/>
    </group>)}
    <group position={[-6.56, 4.01, -8.07]}>
      <RoundedBox args={[3.49, .76, .13]} radius={.064} smoothness={3}>
        <meshStandardMaterial color="#153852" metalness={.48} roughness={.32}/>
      </RoundedBox>
      <mesh position={[-1.39, 0, .070]}><planeGeometry args={[.56, .56]}/><meshBasicMaterial map={logo} transparent toneMapped={false}/></mesh>
      <CanvasSign text="PharmVR" sub="VIRTUAL PHARMACEUTICAL FACTORY" width={2.49} height={.58} position={[.22, 0, .071]} bg="#153852"/>
    </group>
    {panels.map(panel => <group key={panel.title} position={[panel.x, 1.90, -8.06]}>
      <RoundedBox args={[3.58, .94, .175]} radius={.079} smoothness={4}>
        <meshPhysicalMaterial color="#a7a08f" metalness={.66} roughness={.33} clearcoat={.24}/>
      </RoundedBox>
      <CanvasSign text={(panel.x < 0 ? '←  ' : '') + panel.title + (panel.x > 0 ? '  →' : '')} sub={panel.detail}
        width={3.36} height={.68} position={[0, 0, .090]} bg={panel.hue}/>
      <LightStrip at={[0, -.388, .095]} size={[3.35, .021, .02]}/>
    </group>)}
  </>;
}

function FloorAccent({at, radii}: {at: Vec3; radii: [number, number]}) {
  return <group position={at} rotation={[-Math.PI / 2, 0, 0]} scale={[radii[0], radii[1], 1]}>
    <mesh><circleGeometry args={[1, 72]}/><meshStandardMaterial color="#9e9181" roughness={.35} metalness={.31}/></mesh>
    <mesh position={[0, 0, .002]}><circleGeometry args={[.93, 72]}/>
      <meshStandardMaterial color="#d7cbb8" roughness={.30} metalness={.22}/></mesh>
    <mesh position={[0, 0, .003]}><ringGeometry args={[.91, .921, 72]}/>
      <meshStandardMaterial color="#917b60" roughness={.28} metalness={.68}/></mesh>
  </group>;
}

function FactoryVira({open, state, nearby, immersive}: {
  open: (immersive?: boolean) => void; state: ViraRuntimeState; nearby: () => boolean; immersive: boolean;
}) {
  const {isPresenting} = useXR();
  const body = useRef<THREE.Group>(null);
  const eye = useRef(new THREE.Vector3());
  useFrame(({camera}, dt) => {
    if (!body.current) return;
    camera.getWorldPosition(eye.current);
    const x = eye.current.x - viraPosition.x, z = eye.current.z - viraPosition.z;
    const target = x * x + z * z < 16 ? Math.atan2(x, z) : viraDesk.yaw;
    const delta = Math.atan2(Math.sin(target - body.current.rotation.y), Math.cos(target - body.current.rotation.y));
    body.current.rotation.y += delta * (1 - Math.exp(-6 * dt));
  });
  return <Interactive onSelect={() => { if (isPresenting && nearby()) open(true); }}>
    <group name="FactoryVira" ref={body} position={[viraPosition.x, 0, viraPosition.z]} rotation={[0, viraDesk.yaw, 0]}
      onClick={event => {
        event.stopPropagation();
        if (!isPresenting && event.delta < 6 && nearby()) open();
      }}>
      <Suspense fallback={null}><ViraGLBInner scale={.92} runtimeState={state} grounded/></Suspense>
      {immersive && <CanvasSign text="Vira · Orientasi" sub="Produksi menuju Hygiene" width={1.39} height={.28}
        position={[0, 2.01, .13]} bg="#123954"/>}
    </group>
  </Interactive>;
}

const pedestalOutline = [
  [0, .115], [1.34, .115], [1.37, .150], [1.365, .190], [1.26, .208],
  [1.235, .254], [1.235, .663], [1.258, .711], [1.312, .746], [1.322, .786], [0, .786],
].map(([radius, height]) => new THREE.Vector2(radius, height));

/** Lightweight actual architecture for the R&D doorway view; no account UI, avatar or equipment. */
export function FactoryEntryContext({point,canTick}:{point:MutableRefObject<Point>;canTick:()=>boolean}){
  const frames=useRef(closedFactoryDoors()),tile=useMemo(makeFactoryStone,[]),portal=portals.find(p=>p.id==='rnd')!;
  useFrame((_,dt)=>{if(canTick())frames.current.rnd=updateDoor(portal,frames.current.rnd,point.current,true,Math.min(dt,.045));});
  return <group name="Factory-RD-Entry-Structure">
    <Slab at={[0,0,0]} width={hall.halfWidth*2} depth={hall.halfDepth*2} tile={tile}/><WallEnvelope/><FactoryCeiling/>
    {portals.filter(p=>p.wing==='west'||p.wing==='east').map(p=><group key={p.id}>
      <Vestibule portal={p} tile={tile} authorized={false} interactive={false} opening={()=>false} activate={()=>{}} hideInner={p.id==='rnd'}/>
      <FactoryDoor portal={p} frames={frames} authorized={p.id==='rnd'}/>
    </group>)}
    <CanvasSign text="FACTORY LOBBY" width={3.6} height={.45} position={[8,3.5,portal.z]} rotation={[0,-Math.PI/2,0]} bg={navy}/>
  </group>;
}

export function FactoryWorld({frames, position, permit, screenReachable, viraReachable, openVira, activateScene,
  canActivate, opening, viraState, immersiveVira,continuation=false,rdPhase}: {
  frames: MutableRefObject<DoorFrames>;
  position: MutableRefObject<Point>;
  permit: DoorPermit;
  screenReachable: () => boolean;
  viraReachable: () => boolean;
  openVira: (immersive?: boolean) => void;
  activateScene: (portal: Portal) => void;
  canActivate: (portal: Portal) => boolean;
  opening?: Portal['id'];
  viraState: ViraRuntimeState;
  immersiveVira: boolean;
  continuation?:boolean;
  rdPhase?:()=>number;
}) {
  const tile = useMemo(makeFactoryStone, []);
  const logo = useLoader(THREE.TextureLoader, '/assets/logo.png');
  logo.colorSpace = THREE.SRGBColorSpace;
  return <>
    {!continuation&&<><color attach="background" args={['#9cabbc']}/>
    <hemisphereLight args={['#f3f8ff', '#a79b8e', 1.00]}/>
    <directionalLight position={[-5, 7, 7]} color="#fff0db" intensity={1.83}/>
    <directionalLight position={[6, 6, -5]} color="#d2e7ff" intensity={.86}/>
    <Suspense fallback={null}><Environment files="/assets/environment/potsdamer_platz_1k.hdr"/></Suspense></>}
    {!continuation&&<RoomContinuation room="premium-from-factory"/>}
    <Slab at={[0, 0, 0]} width={hall.halfWidth * 2} depth={hall.halfDepth * 2} tile={tile}/>
    <WallEnvelope/><FactoryCeiling/>
    <OrientationWall logo={logo}/>
    <FloorAccent at={[mapDesk.x, .001, mapDesk.z]} radii={[1.99, 1.36]}/>
    <FloorAccent at={[viraDesk.x, .001, viraDesk.z]} radii={[1.70, 1.05]}/>
    <FactoryFloorLighting/>
    <CanvasSign text="R&D · MUTU & GUDANG" width={4.6} height={.36} position={[-6.79, 3.82, 8.128]} rotation={[0, Math.PI, 0]} bg={navy}/>
    <CanvasSign text="BAGIAN PENUNJANG" width={4.6} height={.36} position={[6.79, 3.82, 8.128]} rotation={[0, Math.PI, 0]} bg={navy}/>
    <Blocks items={[-1.55, 1.55].map(x => ({p: [x, .004, -.03], s: [.092, .006, 16.64]}))}
      color="#1a4667" metalness={.40} roughness={.35}/>
    {[-1.55, 1.55].map(x => <LightStrip key={x} at={[x, .009, -.03]} size={[.024, .003, 16.64]} color="#7bd1e9"/>)}
    {portals.map(portal => <group key={portal.id}>
      <Vestibule rdPhase={portal.id==='rnd'?rdPhase:undefined} portal={portal} tile={tile} authorized={opening === portal.id || portal.id === 'premium' && permit(portal.id)}
        interactive={canActivate(portal)} continuation={continuation} connectorPhase={portal.id==='premium'?()=>frames.current.premium.phase:undefined}
        opening={() => opening === portal.id || portal.id === 'premium' && permit(portal.id) && atRoomEntry(portal, position.current)}
        activate={() => activateScene(portal)}/>
      <FactoryDoor portal={portal} frames={frames} authorized={permit(portal.id)}/>
      <group position={[portal.x, 0, portal.z]} rotation={[0, portal.yaw, 0]}>
        {[-1, 1].map(side => <LightStrip key={side} at={[side * (portal.width / 2 - .16), .006, 1.15]}
          size={[.037, .009, 2.22]} color={portal.id === 'production' ? '#cea870' : '#79b4d4'}/>)}
      </group>
    </group>)}
    {planters.map(({x, z}, index) => <AtriumPlant key={index} at={[x, 0, z]} scale={1.80} turn={index}/>)}
    {displayBenches.map(({x, z, width, depth}) => <group key={x} position={[x, 0, z]}>
      <RoundedBox args={[width, .20, depth]} position={[0, .19, 0]} radius={.082} smoothness={4}>
        <meshStandardMaterial color="#a8a198" metalness={.48} roughness={.39}/>
      </RoundedBox>
      <RoundedBox args={[width - .11, .21, depth - .06]} position={[0, .392, 0]} radius={.092} smoothness={4}>
        <meshStandardMaterial color="#426786" roughness={.67}/>
      </RoundedBox>
    </group>)}
    <group position={[mapDesk.x, 0, mapDesk.z]}>
      <group scale={[1, 1, .54]}>
        <mesh position={[0, .063, 0]}>
          <cylinderGeometry args={[1.35, 1.37, .115, 64]}/>
          <meshStandardMaterial color="#756c5e" metalness={.68} roughness={.33}/>
        </mesh>
        <mesh position={[0, .153, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.369, .018, 8, 64]}/><meshBasicMaterial color={warm} toneMapped={false}/>
        </mesh>
        <mesh>
          <latheGeometry args={[pedestalOutline, 64]}/>
          <meshPhysicalMaterial color="#c5b7a3" metalness={.71} roughness={.28} clearcoat={.41}/>
        </mesh>
      </group>
      <group position={screenPosition} rotation={[-screenAngle, 0, 0]}>
        <RoundedBox args={[2.70, 1.28, .132]} position={[0, 0, -.114]} radius={.043} smoothness={4}>
          <meshPhysicalMaterial color="#b5a081" metalness={.77} roughness={.30} clearcoat={.37}/>
        </RoundedBox>
        <RoundedBox args={[2.59, 1.20, .058]} position={[0, 0, -.047]} radius={.022} smoothness={3}>
          <meshStandardMaterial color="#102538" metalness={.46} roughness={.31}/>
        </RoundedBox>
        <FactoryTouchscreen reachable={screenReachable}/>
      </group>
      <RoundedBox args={[1.54, .38, .19]} position={[0, .491, .595]} radius={.04} smoothness={3}>
        <meshStandardMaterial color="#193752" metalness={.40} roughness={.32}/>
      </RoundedBox>
      <CanvasSign text="PETA FASILITAS" sub="Denah interaktif  /  Katalog peralatan" width={1.43} height={.30}
        position={[0, .49, .696]} bg="#193752"/>
    </group>
    <group position={[viraDesk.x, 0, viraDesk.z]} rotation={[0, viraDesk.yaw, 0]}>
      <RoundedBox args={[2.44, .144, .99]} position={[0, .102, 0]} radius={.050} smoothness={3}>
        <meshStandardMaterial color="#80705d" metalness={.71} roughness={.33}/>
      </RoundedBox>
      <RoundedBox args={[2.37, .72, 1.02]} position={[0, .499, 0]} radius={.18} smoothness={5}>
        <meshPhysicalMaterial color="#d2c7b5" metalness={.53} roughness={.31} clearcoat={.39}/>
      </RoundedBox>
      <RoundedBox args={[2.50, .088, 1.12]} position={[0, .863, 0]} radius={.034} smoothness={4}>
        <meshPhysicalMaterial color="#d8d4cb" metalness={.28} roughness={.25} clearcoat={.62}/>
      </RoundedBox>
      <Blocks items={Array.from({length: 16}, (_, i) =>
        ({p: [-.88 + .118 * i, .45, .515], s: [.027, .46, .023]}))}
        color="#aa9474" metalness={.54} roughness={.37}/>
      <LightStrip at={[0, .222, .506]} size={[2.05, .018, .025]}/>
      <RoundedBox args={[1.42, .34, .083]} position={[0, .564, .536]} radius={.036} smoothness={3}>
        <meshStandardMaterial color="#15314b" metalness={.42} roughness={.33}/>
      </RoundedBox>
      <CanvasSign text="VIRA  /  INFORMASI" sub="ASISTEN ORIENTASI PHARMVR" width={1.28} height={.26} position={[0, .57, .581]} bg="#15314b"/>
      <RoundedBox args={[.48, .018, .30]} position={[.81, .92, -.13]} radius={.007} smoothness={3}>
        <meshStandardMaterial color="#17334a" metalness={.34} roughness={.32}/>
      </RoundedBox>
    </group>
    <FactoryVira open={openVira} state={viraState} nearby={viraReachable} immersive={immersiveVira}/>
  </>;
}

