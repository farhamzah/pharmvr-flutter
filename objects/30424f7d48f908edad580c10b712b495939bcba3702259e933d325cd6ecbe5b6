import {Suspense,useCallback,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {useAppStore} from '../../stores/useAppStore';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {premiumControls,premiumMovementKeys,premiumStick,type PremiumInput} from '../../components/navigation/premiumControlProfile';
import {useArrivalAudio} from '../../components/lobby/prototype/ArrivalPrototype';
import type {LobbyPose} from '../../components/lobby/factory/factoryLayout';
import {
  HostedPPICProvider,HostedPurchasingProvider,HostedPPICRoom,HostedPurchasingRoom,
  HostedPPICPanelBridge,HostedPurchasingPanelBridge,useHostedPPICPanel,useHostedPurchasingPanel,
  PPICWorkspace,PPICDemoPort,ppicDemoFixture,PurchasingWorkspace,ProcurementEngine,purchasingDemoFixture,projectPPIC,
  type RoomProps,
} from './leaf';
import type {PRPort} from './leaf/purchasing-vendor/ports';
import {OfficeReviewMotion} from './OfficeReviewMotion';
import {reviewFrame,reviewInitialPoint} from './roomMovement';
import type {OfficeReviewRoom as FactoryReviewRoom} from './reviewAccess';
import './review.css';

export type OfficeReviewProps={room:FactoryReviewRoom;initialPose?:LobbyPose;live:()=>boolean;onReturn:()=>void;onCovered?:(covered:boolean)=>void};
type PanelState={isOpen:boolean;close:()=>void};
function HeadAnchor({children,follow=true}:{children:ReactNode;follow?:boolean}){
  const group=useRef<THREE.Group>(null),forward=useRef(new THREE.Vector3()),placed=useRef(false);
  useFrame(({camera})=>{if(!group.current||placed.current&&!follow)return;camera.getWorldPosition(group.current.position);camera.getWorldQuaternion(group.current.quaternion);group.current.position.addScaledVector(camera.getWorldDirection(forward.current),1);placed.current=true;},-1);
  return <group ref={group}>{children}</group>;
}
export function OfficeReviewNotice({title,reason,onReturn,onRetry}:{title:string;reason:string;onReturn:()=>void;onRetry?:()=>void}){
  return <HeadAnchor follow={false}>
    <CanvasSign text={title} sub={reason} width={1.7} height={.45} bg="#163c50"/>
    <group position={[0,-.39,.01]}><UnifiedInteractable id="office-review-return-blocked" label="Kembali ke Factory" onSelect={onReturn}>
      <CanvasSign text="Kembali ke Factory" width={1.1} height={.22} bg="#176477"/>
    </UnifiedInteractable></group>
    {onRetry&&<group position={[0,-.68,.01]}><UnifiedInteractable id="office-review-retry" label="Periksa akses kembali" onSelect={onRetry}>
      <CanvasSign text="Periksa akses kembali" width={1.1} height={.22} bg="#21475b"/>
    </UnifiedInteractable></group>}
  </HeadAnchor>;
}
export function OfficeSurface({room,initialPose,live,onReturn,onCovered,panel,html,renderRoom}:{
  room:FactoryReviewRoom;initialPose?:LobbyPose;live:()=>boolean;onReturn:()=>void;onCovered?:(covered:boolean)=>void;panel:PanelState;html:ReactNode;renderRoom:(props:RoomProps)=>ReactNode;
}){
  const {gl}=useThree(),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform);
  const [gestureLocked,setGestureLocked]=useState(false),[leafLocked,setLeafLocked]=useState(false),[fading,setFading]=useState(false);
  const [stickDisplay,setStickDisplay]=useState({x:0,y:0});
  const frame=useMemo(()=>reviewFrame(room),[room]),position=useRef(reviewInitialPoint(room,initialPose)),door=useRef(0);
  const input=useRef<PremiumInput>({keys:new Set(),stick:{x:0,y:0},yaw:initialPose?.yaw??-Math.PI/2,pitch:initialPose?.pitch??0});
  const finger=useRef<{id:number;x:number;y:number}>(),drag=useRef<{id:number;x:number;y:number}>(),select=useRef(false);
  const timer=useRef<number>(),active=useRef(true),frozen=panel.isOpen||leafLocked||gestureLocked||fading;
  const current=useRef({frozen,live,panel});current.current={frozen,live,panel};
  const audio=useArrivalAudio(undefined,'[Pintu ruang orientasi bergerak]');
  const clear=useCallback(()=>{input.current.keys.clear();input.current.stick={x:0,y:0};finger.current=undefined;drag.current=undefined;select.current=false;setStickDisplay({x:0,y:0});},[]);
  const exit=useCallback(()=>{
    if(!current.current.live()||!active.current)return;
    active.current=false;clear();current.current.panel.close();setFading(true);onCovered?.(true);
    timer.current=window.setTimeout(onReturn,185);
  },[clear,onReturn,onCovered]);
  useEffect(()=>()=>{active.current=false;window.clearTimeout(timer.current);input.current.keys.clear();input.current.stick={x:0,y:0};},[]);
  useEffect(()=>{if(frozen)clear();},[frozen,clear]);
  useEffect(()=>{
    const canvas=gl.domElement;
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){current.current.panel.close();clear();return;}
      if(current.current.frozen||!current.current.live()||event.altKey||event.ctrlKey||event.metaKey)return;
      if(event.target instanceof Element&&event.target.closest('input,textarea,select,button,a,[contenteditable=true]'))return;
      const key=event.key.toLowerCase();
      if(premiumMovementKeys.includes(key)){event.preventDefault();input.current.keys.add(key);}
      if(key==='e'&&!event.repeat)select.current=true;
    };
    const keyup=(event:KeyboardEvent)=>input.current.keys.delete(event.key.toLowerCase());
    const down=(event:PointerEvent)=>{
      if(current.current.frozen||!current.current.live()||drag.current)return;
      drag.current={id:event.pointerId,x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId);
    };
    const move=(event:PointerEvent)=>{
      const start=drag.current;if(!start||start.id!==event.pointerId||current.current.frozen)return;
      input.current.yaw-=(event.clientX-start.x)*premiumControls.look;
      input.current.pitch=Math.max(-premiumControls.pitchLimit,Math.min(premiumControls.pitchLimit,input.current.pitch-(event.clientY-start.y)*premiumControls.look));
      start.x=event.clientX;start.y=event.clientY;
    };
    const release=()=>{drag.current=undefined;};
    const visibility=()=>{if(document.hidden)clear();};
    const focus=(event:FocusEvent)=>{if(event.target instanceof Element&&event.target.closest('input,textarea,select,button,a,[contenteditable=true]'))clear();};
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',clear);
    document.addEventListener('visibilitychange',visibility);document.addEventListener('focusin',focus);
    canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',clear);canvas.addEventListener('lostpointercapture',release);
    return()=>{
      window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',clear);
      document.removeEventListener('visibilitychange',visibility);document.removeEventListener('focusin',focus);
      canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',release);canvas.removeEventListener('pointercancel',clear);canvas.removeEventListener('lostpointercapture',release);
      const capture=drag.current?.id;if(capture!==undefined&&canvas.hasPointerCapture(capture))canvas.releasePointerCapture(capture);
      input.current.keys.clear();input.current.stick={x:0,y:0};select.current=false;
    };
  },[gl,clear]);
  const motion=useMemo(()=>({getLocalPosition:()=>position.current,getLocalYaw:()=>input.current.yaw-frame.yaw,onMovementLockChange:setLeafLocked}),[frame]);
  const immersive=isPresenting||platform==='cardboard';
  const label=room==='ppic'?'PPIC':room==='engineering'?'Engineering':'Purchasing';
  const toggleAudio=()=>{audio.toggle();(document.activeElement as HTMLElement)?.blur?.();};
  return <group name={'FactoryOfficeReview.'+room}>
    <color attach="background" args={['#c6d4db']}/><ambientLight intensity={.22}/><hemisphereLight args={['#eff9ff','#78858c',.65]}/>
    <OfficeReviewMotion room={room} frame={frame} input={input} position={position} door={door} frozen={frozen} live={()=>live()&&active.current} select={select}/>
    {renderRoom({frame,doorNumber:room==='ppic'?'08':room==='engineering'?'07':'05',doorRef:door,motion,onExit:exit,onGestureLock:setGestureLocked,audio:audio.play,dracoBase:'/assets/draco/',assetsBase:'',ownsEnvironment:true})}
    <group position={[frame.x,0,frame.z]} rotation={[0,frame.yaw,0]}>
      <group position={[0,2.55,5.12]} rotation={[0,Math.PI,0]}><UnifiedInteractable id={'office-'+room+'-return'} label="Kembali ke Factory" onSelect={exit}>
        <CanvasSign text="Kembali ke Factory" sub="Review Owner · DRAF / DATA DEMO" width={2.0} height={.35} bg="#1b5263"/>
      </UnifiedInteractable></group>
    </group>
    {immersive&&<HeadAnchor><group position={[0,.43,0]} userData={{ignoreGaze:true}}>
      <CanvasSign text="REVIEW OWNER · DRAF / DATA DEMO" sub="Belum tersedia untuk pelatihan resmi" width={1.35} height={.15} bg="#12394d"/>
    </group></HeadAnchor>}
    {immersive&&panel.isOpen&&<HeadAnchor follow={false}>
      <CanvasSign text="Panel detail tersedia di desktop" sub="Tutup panel untuk melanjutkan jelajah" width={1.65} height={.4} bg="#183c50"/>
      <group position={[0,-.36,.01]}><UnifiedInteractable id={'office-'+room+'-close-panel'} label="Tutup panel" onSelect={panel.close}>
        <CanvasSign text="Tutup panel" width={1.0} height={.22} bg="#147c80"/>
      </UnifiedInteractable></group>
      <group position={[0,-.65,.01]}><UnifiedInteractable id={'office-'+room+'-panel-return'} label="Kembali ke Factory" onSelect={exit}>
        <CanvasSign text="Kembali ke Factory" width={1.0} height={.22} bg="#21475b"/>
      </UnifiedInteractable></group>
    </HeadAnchor>}
    <HeadAnchor><Html fullscreen style={{pointerEvents:'none'}} zIndexRange={[120,100]}>
      {!immersive&&<div className="fr-review-overlay">
        <header className="fr-review-header"><div><strong>{label}</strong><span>REVIEW OWNER · DRAF / DATA DEMO · BELUM TERSEDIA UNTUK PELATIHAN RESMI</span></div>
          <nav><button onClick={toggleAudio}>{audio.muted?'Aktifkan audio':'Audio aktif'}</button><button onClick={exit}>Kembali ke Factory</button></nav></header>
        <div className="fr-review-controls">WASD berjalan · seret untuk melihat · E / sentuh objek</div>
        <div className="fr-review-stick" aria-label={'Joystick '+label} onPointerDown={event=>{
          if(frozen||!live()||finger.current)return;event.currentTarget.setPointerCapture(event.pointerId);finger.current={id:event.pointerId,x:event.clientX,y:event.clientY};
        }} onPointerMove={event=>{
          const start=finger.current;if(!start||start.id!==event.pointerId||frozen)return;
          const next=premiumStick(event.clientX-start.x,event.clientY-start.y);input.current.stick=next;setStickDisplay(next);
        }} onPointerUp={clear} onPointerCancel={clear} onLostPointerCapture={clear}><i style={{transform:'translate('+stickDisplay.x*32+'px,'+stickDisplay.y*32+'px)'}}/></div>
        <span className="fr-review-caption" aria-live="off">{audio.caption}</span>
        {html}
      </div>}
      <div className="fr-review-fade" data-covered={fading}/>
    </Html></HeadAnchor>
  </group>;
}
function PPICContents(props:OfficeReviewProps){
  const panel=useHostedPPICPanel();
  return <HostedPPICPanelBridge render={html=><OfficeSurface {...props} panel={panel} html={html} renderRoom={roomProps=><HostedPPICRoom {...roomProps}/>}/>}/>;
}
function PurchasingContents(props:OfficeReviewProps){
  const panel=useHostedPurchasingPanel();
  return <HostedPurchasingPanelBridge render={html=><OfficeSurface {...props} panel={panel} html={html} renderRoom={roomProps=><HostedPurchasingRoom {...roomProps}/>}/>}/>;
}
function PPICMemory(props:OfficeReviewProps){
  const [workspace]=useState(()=>new PPICWorkspace(new PPICDemoPort(ppicDemoFixture())));
  useEffect(()=>{void workspace.load();return()=>workspace.revoke();},[workspace]);
  return <HostedPPICProvider workspace={workspace}><PPICContents {...props}/></HostedPPICProvider>;
}
function PurchasingMemory(props:OfficeReviewProps){
  const [memory]=useState(()=>{
    const engine=new ProcurementEngine(purchasingDemoFixture());
    const denied=async()=>{throw new Error('Bridge Purchasing hanya membaca DATA DEMO PPIC.');};
    const port:PRPort={load:async()=>projectPPIC(engine.read()),calculate:denied,validate:denied,saveDraft:denied,updateDraft:denied,submit:denied,
      viewStatus:async()=>projectPPIC(engine.read()),saveReflection:denied,hintUsed:denied,revisePlan:denied,submitPlan:denied,revoke:()=>engine.revoke()};
    const workspace=new PurchasingWorkspace(port);
    return{engine,workspace};
  });
  useEffect(()=>{void memory.workspace.load();return()=>memory.workspace.revoke();},[memory]);
  const changed=useCallback(()=>{void memory.workspace.load();},[memory]);
  return <HostedPurchasingProvider workspace={memory.workspace} engine={memory.engine} onChange={changed}><PurchasingContents {...props}/></HostedPurchasingProvider>;
}
export default function OfficeReviewWorld(props:OfficeReviewProps){
  return <Suspense fallback={<OfficeReviewNotice title="Memuat ruang review" reason="Aset lokal PharmVR" onReturn={props.onReturn}/>}>
    {props.room==='ppic'?<PPICMemory {...props}/>:<PurchasingMemory {...props}/>}
  </Suspense>;
}
