import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react';
import {Html} from '@react-three/drei';
import {useFrame} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {useAppStore} from '../../stores/useAppStore';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Leaf,{type Input,type LeafControls} from './secondary/RoomLeaf';
import Hud from './secondary/Hud';
import {createSecondaryController,useSecondary} from './secondary/controller';
import {SPAWN,ROOM_LOOK_AT} from './secondary/navigation';
import type {Station} from './secondary/model';
import './secondary/secondary.css';
import './connection.css';

function HeadAnchor({children}:{children:ReactNode}){
 const root=useRef<THREE.Group>(null),forward=useRef(new THREE.Vector3());
 useFrame(({camera})=>{if(!root.current)return;camera.getWorldPosition(root.current.position);camera.getWorldQuaternion(root.current.quaternion);root.current.position.addScaledVector(camera.getWorldDirection(forward.current),1);},-1);
 return <group ref={root}>{children}</group>;
}
/** Existing guarded review host supplies the sole Canvas/XR and authorization renewal.
 * Local presentation coordinates preserve the full 22x18m room; no footprint lease
 * or physical Corridor placement is implied. Frozen process/collision leaf is unchanged.
 */
export default function SecondaryFactoryWorld({live,onReturn,onCovered}:{live:()=>boolean;onReturn:()=>void;onCovered?:(covered:boolean)=>void}){
 const [controller]=useState(()=>createSecondaryController(crypto.randomUUID(),'Training','missing_leaflet'));
 const state=useSecondary(controller),[selected,setSelected]=useState<Station|null>(null),[point,setPoint]=useState({x:SPAWN[0],z:SPAWN[2]});
 const [doorOpen,setDoorOpen]=useState(false),[audio,setAudio]=useState(false);
 const {isPresenting}=useXR(),platform=useAppStore(s=>s.platform),immersive=isPresenting||platform==='cardboard';
 const controls=useRef<LeafControls|null>(null),door=useRef(0),leaving=useRef(false),timer=useRef<number>();
 const input=useRef<Input>({move:{x:0,y:0},look:{x:0,y:0},frozen:false}),finger=useRef<number|null>(null);
 const release=useCallback(()=>{input.current.move={x:0,y:0};input.current.look={x:0,y:0};finger.current=null;},[]);
 const exit=useCallback(()=>{
  if(leaving.current)return;leaving.current=true;release();input.current.frozen=true;
  if(controller.getState().machine==='running')controller.dispatch({type:'stop'});
  onCovered?.(true);timer.current=window.setTimeout(onReturn,185);
 },[controller,onReturn,onCovered,release]);
 useEffect(()=>{const hide=()=>{release();if(controller.getState().machine==='running')controller.dispatch({type:'stop'});};window.addEventListener('blur',hide);return()=>{window.clearTimeout(timer.current);hide();window.removeEventListener('blur',hide);};},[controller,release]);
 useFrame(()=>{input.current.frozen=leaving.current||!live();});
 return <group name="FactorySecondaryR01.ConnectedDraft">
  <color attach="background" args={['#c9dce6']}/>
  <Leaf controller={controller} selected={selected} onSelect={setSelected} ownsCamera ownsMovement provideLighting
   entryDoorMode="local" includeConnector initialPosition={SPAWN} initialLookAt={ROOM_LOOK_AT} controls={controls} input={input}
   doorFraction={door} onPosition={setPoint} onDoorState={setDoorOpen} onExit={exit} audio={audio}/>
  <group position={[10.9,2.35,6]} rotation={[0,-Math.PI/2,0]}>
   <UnifiedInteractable id="secondary-r01-return-factory" label="Kembali ke Factory Lobby" onSelect={exit}>
    <CanvasSign text="Kembali ke Factory Lobby" sub="AKSES PERSONEL / RUANG 06" width={1.9} height={.38} bg="#164c60"/>
   </UnifiedInteractable>
  </group>
  <HeadAnchor><Html fullscreen style={{pointerEvents:'none'}} zIndexRange={[120,100]}>
   {!immersive&&<main className="secondary-factory-r01-overlay owner-secondary-packing-review" data-secondary-connection="R01" data-phase={state.phase}>
    <header className="secondary-connection-header"><strong>Secondary Packing R01 · 22 × 18 m</strong><span>REVIEW OWNER — DRAF / DATA DEMO</span><button onClick={exit}>Kembali ke Factory Lobby</button></header>
    <Hud controller={controller} selected={selected} onSelect={setSelected} point={point} onAction={a=>{if(live()&&!leaving.current)controls.current?.action(a);}}
      onClose={()=>setSelected(null)} onDoor={()=>{if(live())controls.current?.toggleDoor();}} doorOpen={doorOpen} audio={audio} onAudio={()=>setAudio(v=>!v)}/>
    <div className="secondary-factory-r01-stick" aria-label="Joystick berjalan" onPointerDown={e=>{if(finger.current!==null||!live())return;finger.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);if(document.activeElement instanceof HTMLElement)document.activeElement.blur();}}
      onPointerMove={e=>{if(finger.current!==e.pointerId)return;const b=e.currentTarget.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/36,y=(e.clientY-b.top-b.height/2)/36;const n=Math.max(1,Math.hypot(x,y));input.current.move={x:x/n,y:-y/n};}}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>BERJALAN</div>
   </main>}
  </Html></HeadAnchor>
 </group>;
}
