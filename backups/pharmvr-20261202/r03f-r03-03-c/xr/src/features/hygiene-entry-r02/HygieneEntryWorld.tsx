import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Environment, useGLTF, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import PremiumTouchTarget from '../../components/navigation/PremiumTouchTarget';
import { Blocks, CanvasSign, type Block } from '../../components/lobby/AtriumPrimitives';
import GowningVira from './GowningVira';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import { useHygieneAsset } from '../../components/hygiene/architecture/hygieneAsset';
import { HYGIENE_ACTION_ANCHORS as SINK } from '../../components/hygiene/architecture/stationLayout';
import { ACTIONS, ENTRY_ANCHORS as A, ENTRY_ROOM as R, STAGES, type EntryAction, type EntryState, waterRunning } from './entryModel';

import {DetailModel,WashMotion,FlowingWater,PersonalItemsMotion,PROCESS_ASSET} from './HygieneProcessMotion';
import {footwearPresentation,phase,ease,mix,type MotionCue} from './processMotion';
type Vec = [number, number, number];
export type {MotionCue} from './processMotion';
type ActionHandler = (action: EntryAction) => void;
const faceLeft: Vec = [0, Math.PI / 2, 0], faceRight: Vec = [0, -Math.PI / 2, 0];
const floorRotation: Vec = [-Math.PI / 2, 0, 0];
const canopy: Vec = [Math.PI / 2, 0, 0];
const dimensions = { ceiling: 3.03, wallX: 3.39, edgeZ: 5.58 };
const localAssets = import.meta.env.BASE_URL + 'assets/';
const furnitureUrl = localAssets + 'hygiene-r02/entry-furniture.glb';
const wallPanels: Block[] = [];
for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
  wallPanels.push({ p: [side * dimensions.wallX, 1.53, (i - 4) * 1.25], s: [.10, 3.06, 1.244] });
}
const serviceSkirts: Block[] = [-1, 1].flatMap(sign => [
  { p: [sign * 3.32, .11, 0], s: [.075, .22, 11.11] },
  { p: [sign * 3.32, 2.82, 0], s: [.095, .16, 11.11] },
]);
const ceilingGrid: Block[] = [];
for (let i = -3; i <= 3; i++) for (let j = -5; j <= 5; j++) {
  ceilingGrid.push({ p: [i * .971, dimensions.ceiling, j * 1.017], s: [.964, .052, 1.011] });
}
const lampTrim: Block[] = [];
const ceilingLights: Vec[] = [];
for (const x of [-1.5, 1.5]) for (const z of [-4.1, -2.06, 0, 2.06, 4.1]) {
  lampTrim.push({ p: [x, 2.981, z], s: [.70, .032, .92] });
  ceilingLights.push([x, 2.958, z]);
}
const endPanels: Block[] = [];
for (const [doorX, side] of [[A.entrance.x, 1], [A.exit.x, -1]]) {
  const left = doorX - 1.02, right = doorX + 1.02;
  endPanels.push({ p: [(left - 3.4) / 2, 1.52, side * dimensions.edgeZ], s: [left + 3.4, 3.04, .095] });
  endPanels.push({ p: [(right + 3.4) / 2, 1.52, side * dimensions.edgeZ], s: [3.4 - right, 3.04, .095] });
  endPanels.push({ p: [doorX, 2.71, side * dimensions.edgeZ], s: [2.04, .66, .095] });
}
const threshold: Block[] = [
  { p: [A.exit.x, -.026, -5.96], s: [2.1, .055, .9] },
  { p: [A.exit.x - 1.035, 1.5, -5.97], s: [.084, 3.0, .9] },
  { p: [A.exit.x + 1.035, 1.5, -5.97], s: [.084, 3.0, .9] },
  { p: [A.exit.x, 2.99, -5.97], s: [2.1, .064, .9] },
  { p: [A.exit.x, 1.5, -6.43], s: [2.1, 3.0, .08] },
];
const accents: Block[] = [
  { p: [-3.265,.066,0], s: [.012,.016,10.98] },
  { p: [3.265,.066,0], s: [.012,.016,10.98] },
];
const ceilingTrim: Block[] = [];
for (const side of [-1, 1]) {
  ceilingTrim.push({ p: [side * 3.245, 2.919, 0], s: [.06,.04,11.12] });
}
const vents: Block[] = Array.from({length:10},(_,i)=>({ p: [i*.047-.213, 2.949, -1.02], s: [.012,.024,.51] }));

function Prefab({ name, at, rotation = 0 }: { name: string; at: Vec; rotation?: number }) {
  const { scene } = useGLTF(furnitureUrl, false);
  const model = useMemo(() => scene.getObjectByName(name)!.clone(true), [name,scene]);
  return <group position={at} rotation={[0, rotation, 0]}><primitive object={model} dispose={null} /></group>;
}

function makeFloorTexture() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!; const image = ctx.createImageData(512,512);
  let seed = 7202;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const fine = ((seed >>> 23) % 28) - 14;
    const veins = Math.sin(x * .029 + y * .017 + .33 * Math.sin(y * .071)) * 3.7;
    const a = y === 0 || x === 0 ? -24 : (x < 3 || y < 3 ? 6 : 0);
    const i = (y * 512 + x) * 4;
    image.data[i]=198+fine+veins+a; image.data[i+1]=203+fine+veins+a; image.data[i+2]=206+fine+veins+a; image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7,12); t.anisotropy=4;
  return t;
}

const contactPatches: { at:Vec; size:[number,number] }[] = [
  {at:[0,.003,R.benchZ],size:[7.3,1.13]},
  {at:[-2.99,.003,A.shoes.z],size:[1.45,2.92]},
  {at:[-2.99,.003,A.items.z],size:[1.45,2.92]},
  {at:[-2.95,.003,A.sink.z],size:[1.40,1.96]},
  {at:[2.94,.003,-4.63],size:[.93,1.10]},
  {at:[-2.98,.003,4.57],size:[.93,1.10]},
];
function makeContactTexture() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const context=canvas.getContext('2d')!;
  const gradient=context.createRadialGradient(64,64,14,64,64,64);
  gradient.addColorStop(0,'rgba(42,58,68,.33)');
  gradient.addColorStop(.58,'rgba(42,58,68,.22)');
  gradient.addColorStop(1,'rgba(42,58,68,0)');
  context.fillStyle=gradient;context.fillRect(0,0,128,128);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}

function Room() {
  const floor = useMemo(makeFloorTexture, []);
  const contact = useMemo(makeContactTexture, []);
  useEffect(() => () => { floor.dispose(); contact.dispose(); }, [floor,contact]);
  return <>
    <color attach="background" args={['#c9d8e0']} />
    <Environment files={localAssets + 'tabletting-hero/cleanroom-reflections.hdr'}/>
    <hemisphereLight args={['#eaf6ff','#a4876f',.97]} />
    <directionalLight position={[1.75,4,4.6]} color="#fff0d9" intensity={1.32} />
    <directionalLight position={[-.8,3,-3]} color="#e1f4ff" intensity={.74} />
    <mesh rotation={floorRotation} position={[0,-.003,0]}>
      <planeGeometry args={[R.width,R.depth]} />
      <meshStandardMaterial map={floor} roughness={.30} metalness={.18} />
    </mesh>
    {contactPatches.map(({at,size},i)=><mesh key={i} position={at} rotation={floorRotation}>
      <planeGeometry args={size}/><meshBasicMaterial map={contact} transparent depthWrite={false}/>
    </mesh>)}
    <Blocks items={wallPanels} color="#deddd8" roughness={.46}/>
    <Blocks items={serviceSkirts} color="#aebdc4" metalness={.49} roughness={.35}/>
    <Blocks items={endPanels} color="#d6dbe0" roughness={.49}/>
    <Blocks items={threshold} color="#9bafb8" roughness={.4}/>
    <Blocks items={ceilingGrid} color="#e4e7e6" roughness={.60}/>
    <Blocks items={lampTrim} color="#b8c4cb" metalness={.4} roughness={.35}/>
    <Blocks items={vents} color="#344b58" metalness={.42} roughness={.44}/>
    {ceilingLights.map((p,i)=><mesh key={i} position={p} rotation={canopy}>
      <planeGeometry args={[.67,.88]}/><meshBasicMaterial color="#f1f8ff" toneMapped={false}/>
    </mesh>)}
    {[...accents,...ceilingTrim].map(({p,s},i)=><mesh key={i} position={p}><boxGeometry args={s}/>
      <meshStandardMaterial color="#fff1ce" emissive="#ffd39b" emissiveIntensity={.67} roughness={.30}/>
    </mesh>)}
  </>;
}

function Plaque({ position, rotation = [0,0,0], width, height, text, sub, tone = '#123a58' }: {
  position: Vec; rotation?: Vec; width:number; height:number; text:string; sub:string; tone?:string;
}) {
  return <group position={position} rotation={rotation}>
    <mesh position={[0,0,-.012]}><boxGeometry args={[width+.047,height+.044,.038]}/>
      <meshStandardMaterial color="#d7c8af" metalness={.60} roughness={.28}/>
    </mesh>
    <CanvasSign width={width} height={height} position={[0,0,.012]} bg={tone} text={text} sub={sub}/>
  </group>;
}

function Zone({ clean }: { clean: boolean }) {
  const z = clean ? -.02 : 2.08;
  const shade = clean ? '#007e82' : '#82521a';
  return <group position={[.63,.009,z]} rotation={floorRotation}>
    <mesh position={[0,0,-.004]}>
      <planeGeometry args={[2.53,.91]} />
      <meshStandardMaterial color={clean ? '#41b2b6' : '#edbf55'} roughness={.56}/>
    </mesh>
    <CanvasSign width={2.42} height={.80} text={clean ? 'ZONA BERSIH' : 'ZONA KOTOR'}
      sub={clean ? 'Sesudah ganti alas kaki' : 'Sebelum ganti alas kaki'} bg={clean ? '#e6f4f4' : '#fff4dc'} fg={shade}/>
  </group>;
}

function LogoPanel() {
  const logo = useTexture(localAssets + 'logo.png');
  useEffect(()=>{logo.colorSpace=THREE.SRGBColorSpace;},[logo]);
  return <group position={[-3.294,1.55,4.42]} rotation={faceLeft}>
    <mesh><boxGeometry args={[1.18,2.69,.025]}/><meshStandardMaterial color="#0d2b49" roughness={.49}/></mesh>
    <mesh position={[0,.87,.024]}><planeGeometry args={[.84,.71]}/>
      <meshBasicMaterial map={logo} transparent alphaTest={.08} toneMapped={false}/>
    </mesh>
    <CanvasSign width={1.10} height={.55} position={[0,.30,.02]} text="Ruang Hygiene" sub="Persiapan personel" bg="#0d2b49"/>
    <CanvasSign width={1.10} height={.38} position={[0,-.21,.02]} text="PHARMVR · R02" sub="Pratinjau · SOP belum disahkan" bg="#124267"/>
  </group>;
}

function WallGuide() {
  return <group position={[3.318,1.70,1.54]} rotation={faceRight}>
    <mesh position={[0,0,-.028]}><boxGeometry args={[2.16,1.43,.066]}/>
      <meshStandardMaterial color="#b8b2a5" metalness={.50} roughness={.26}/>
    </mesh>
    <CanvasSign width={2.10} height={.36} position={[0,.50,.012]} text="Persiapan sebelum Gowning" sub="Alur Hygiene · R02" bg="#103a5b"/>
    {STAGES.map((s,i)=><CanvasSign key={s.title} width={2.10} height={.191} position={[0,.215-i*.193,.013]}
      text={String(i+1).padStart(2,'0') + '   ' + s.short} bg={i%2===0?'#ecf4f6':'#e0ebf1'} fg="#12354f"/>)}
  </group>;
}

function StationMarker({ at, title, active, onSelect }: { at: Vec; title: string; active:boolean; onSelect:()=>void }) {
  const position=useRef<THREE.Group>(null),label=useRef<THREE.Group>(null);
  const world=useRef(new THREE.Vector3()),head=useRef(new THREE.Vector3());
  useFrame(({camera})=>{
    position.current!.getWorldPosition(world.current);
    camera.getWorldPosition(head.current);
    label.current!.scale.setScalar(THREE.MathUtils.clamp(head.current.distanceTo(world.current)*.24,.25,.82));
  });
  return <PremiumTouchTarget id={'hygiene-station:'+title} label={title} onSelect={onSelect}>
    <group ref={position} position={at} onClick={event=>{if(event.delta>6)event.stopPropagation();}}>
    <mesh><ringGeometry args={[.061,.089,24]}/>
      <meshStandardMaterial color={active?'#29bcca':'#5f849b'} emissive={active?'#145b67':'#1a394a'} emissiveIntensity={.6}/>
    </mesh>
    <mesh><sphereGeometry args={[.237,12,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
    <group ref={label} position={[0,.139,.016]}><CanvasSign width={.81} height={.24} text={title} bg="#102e47" /></group>
  </group></PremiumTouchTarget>;
}

function LockerBank({ kind, open, placed, action, onAct, motion }: {
  kind:'shoes'|'items'; open:boolean; placed:boolean; action:EntryAction; onAct:ActionHandler; motion:MutableRefObject<MotionCue|null>;
}) {
  const { scene } = useGLTF(furnitureUrl, false);
  const model = useMemo(() => scene.getObjectByName('LockerBank')!.clone(true), [scene]);
  const hinge = useMemo(() => model.getObjectByName(kind === 'shoes' ? 'LockerDoor_0_4' : 'LockerDoor_1_2')!, [model, kind]);
  const anchor = A[kind], side = kind==='shoes' ? -.832 : 0;
  const stored=useRef<THREE.Group>(null);
  useFrame((_, dt)=>{hinge.rotation.y=THREE.MathUtils.damp(hinge.rotation.y,open?-1.47:0,10,Math.min(.08,dt));
    if(stored.current)stored.current.visible=!(motion.current?.action==='storeItems'&&phase(motion.current,performance.now())<.68);
  });
  return <group position={[-3.00,0,anchor.z]} rotation={faceLeft}>
    <primitive object={model} dispose={null}/>
    {open && placed && kind==='items' && <group ref={stored} position={[0,1.042,.15]}>
      <DetailModel name="PersonalPhone"/>
      <mesh position={[.063,.019,0]} rotation={floorRotation}><torusGeometry args={[.027,.006,8,18]}/><meshStandardMaterial color="#d0ad70" metalness={.72} roughness={.32}/></mesh>
    </group>}
    <Plaque position={[0,2.30,.309]} width={2.14} height={.415} text={kind==='shoes'?'01  Loker Sepatu Luar':'03  Loker Barang Pribadi'}
      sub={kind==='shoes'?'Simpan sepatu dari luar':'Perhiasan · ponsel · barang pribadi'}/>
    <StationMarker at={[kind==='shoes'?-side:0,1.08,.46]} title={kind==='shoes'?'Loker sepatu':'Loker barang'} active={open} onSelect={()=>onAct(action)}/>
  </group>;
}


function Footwear({state,motion}:{state:EntryState;motion:MutableRefObject<MotionCue|null>}) {
  const body=useRef<THREE.Group>(null),oldShoes=useRef<THREE.Group>(null),area=useRef<THREE.Group>(null);
  const sock=useRef<THREE.Group>(null),worn=useRef<THREE.Group>(null);
  useFrame(()=>{
    const p=footwearPresentation(state.index,motion.current,performance.now()),t=p.t;
    if(body.current){body.current.visible=p.visible;body.current.position.set(...p.feet);body.current.rotation.y=p.yaw;}
    if(sock.current)sock.current.visible=!p.wearing&&state.index>=3;
    if(worn.current)worn.current.visible=p.wearing||state.index<3;
    if(oldShoes.current){
      const travel=state.index===3?p.shoeTravel:0;
      oldShoes.current.visible=state.index===3;
      oldShoes.current.position.set(mix(-2.02,-2.83,travel),mix(.06,.16,travel)+.22*Math.sin(Math.PI*travel),mix(1.40,1.65,travel));
      oldShoes.current.rotation.y=mix(Math.PI,Math.PI/2,travel);
    }
    if(area.current)area.current.visible=state.index<5||state.index===5&&!p.wearing;
  });
  const shoe=state.index>=5?'AreaShoe':'OutdoorShoe';
  return <>
    <group ref={body} visible={false} name="HygieneR03.SeatedLegs">
      {[-.115,.115].map(x=><group key={x} position={[x,0,0]}>
        <DetailModel name="SeatedLeg"/>
        
      </group>)}
      <group ref={sock} visible={false}>{[-.115,.115].map(x=><Prefab key={x} name="DemoFoot" at={[x,0,0]}/>)}</group>
      <group ref={worn}>{[-.115,.115].map(x=><Prefab key={x} name={shoe} at={[x,0,0]}/>)}</group>
    </group>
    <group ref={oldShoes} visible={false} name="HygieneR03.StoringShoes">
      <Prefab name="OutdoorShoe" at={[-.10,0,0]}/><Prefab name="OutdoorShoe" at={[.10,0,0]}/>
    </group>
    <group ref={area} position={[-2.02,.018,.105]} name="HygieneR03.ProvidedAreaFootwear">
      <Prefab name="AreaShoe" at={[-.115,0,0]}/><Prefab name="AreaShoe" at={[.115,0,0]}/>
    </group>
  </>;
}

const washAnimationActive=()=>!isPresentationPaused();
function WashStation({state, motion, action, onAct}: {
  state:EntryState; motion:MutableRefObject<MotionCue|null>; action:EntryAction; onAct:ActionHandler;
}) {
  const station=useHygieneAsset();
  const running=waterRunning(state);
  return <group position={[-2.95,0,A.sink.z]} rotation={faceLeft}>
    <primitive object={station} dispose={null}/>
    <Plaque position={[0,2.28,.075]} width={1.70} height={.414} text="04  Cuci Tangan Awal" sub="Keran · sabun · bilas · keringkan"/>
    <FlowingWater running={running} onHands={state.index===10||state.index===13} canAnimate={washAnimationActive}/>
    <WashMotion state={state} motion={motion} canAnimate={washAnimationActive}/>
    <StationMarker at={[.55,1.10,.43]} title="Wastafel" active={running} onSelect={()=>onAct(action)}/>
  </group>;
}

function Door({ exit, open, onAct }: { exit:boolean; open:boolean; onAct:ActionHandler }) {
  const { scene } = useGLTF(import.meta.env.BASE_URL+'assets/hygiene-door-r04/stainless-door-r04.glb', false);
  const model = useMemo(() => scene.getObjectByName('PremiumDoor')!.clone(true), [scene]);
  const left = useMemo(()=>model.getObjectByName('DoorLeft')!,[model]);
  const right = useMemo(()=>model.getObjectByName('DoorRight')!,[model]);
  const anchor = exit ? A.exit : A.entrance;
  useFrame((_,dt)=>{
    left.position.x=THREE.MathUtils.damp(left.position.x,open?-1.226:-.458,6,Math.min(.08,dt));
    right.position.x=THREE.MathUtils.damp(right.position.x,open?1.226:.458,6,Math.min(.08,dt));
  });
  return <group position={[anchor.x,0,anchor.z]} rotation={exit?[0,0,0]:[0,Math.PI,0]}>
    <primitive object={model} dispose={null}/>
    <Plaque position={[0,2.664,.111]} width={2.0} height={.43} text={exit?'05  Gowning':'Factory Lobby'} sub={exit?'Ruang berikutnya · akses resmi terpisah':'Pintu masuk · Zona Kotor'}/>
    {exit && !open && <StationMarker at={[.72,1.085,.16]} title="Cek pintu" active={false} onSelect={()=>onAct('inspectExit')}/>}
  </group>;
}

export default function HygieneEntryWorld({state, motion, action, onAct, onVira, guiding}: {
  state:EntryState; motion:MutableRefObject<MotionCue|null>; action:EntryAction|undefined; onAct:ActionHandler;
  onVira:()=>void; guiding:boolean;
}) {
  const index=state.index;
  const shoesAction=action && ACTIONS[action].station==='shoes'?action:'openShoes';
  const benchAction=action && ACTIONS[action].station==='seat'?action:'sit';
  const itemsAction=action && ACTIONS[action].station==='items'?action:'openItems';
  const sinkAction=action && ACTIONS[action].station==='sink'?action:'tap';
  return <>
    <Room/>
    <LogoPanel/>
    <WallGuide/>
    <Zone clean={false}/>
    <Zone clean/>
    <LockerBank kind="shoes" open={index>=1&&index<4} placed={index>=3} action={shoesAction} onAct={onAct} motion={motion}/>
    <Prefab name="Overbench" at={[0,0,R.benchZ]}/>
    <Plaque position={[.64,.261,R.benchZ+.237]} width={2.19} height={.247} text="02  OVERBENCH" sub="Batas ganti alas kaki" tone="#20486b"/>
    <StationMarker at={[A.seat.x,.69,R.benchZ+.145]} title="Overbench" active={index>=1&&index<6} onSelect={()=>onAct(benchAction)}/>
    <Footwear state={state} motion={motion}/>
    <PersonalItemsMotion state={state} motion={motion}/>
    <LockerBank kind="items" open={index>=7&&index<9} placed={index>=8} action={itemsAction} onAct={onAct} motion={motion}/>
    <WashStation state={state} motion={motion} action={sinkAction} onAct={onAct}/>
    <Door exit={false} open={false} onAct={onAct}/>
    <Door exit open={index>=16} onAct={onAct}/>
    <group position={[2.83,0,3.02]} rotation={[0,-.37,0]} onClick={event=>{event.stopPropagation();onVira();}}>
      <Prefab name="ViraConsole" at={[0,0,.20]}/>
      <CanvasSign position={[0,.55,.534]} width={.81} height={.32} text="Vira" sub="Asisten orientasi" bg="#103755"/>
      <Suspense fallback={null}><group position={[.04,0,-.45]}><GowningVira speaking={guiding}/></group></Suspense>
    </group>
  </>;
}

