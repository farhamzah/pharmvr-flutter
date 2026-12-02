import {Component,Suspense,lazy,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore,type ReactNode} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Environment,Html,useGLTF} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import {useNavigate} from 'react-router-dom';
import * as THREE from 'three';
import PlayerController from '../../components/navigation/PlayerController';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import JourneyTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useArrivalAudio} from '../../components/lobby/prototype/ArrivalPrototype';
import {useXRSnapTurn,XRTravelStop} from '../../components/xr/XRComfort';
import {useAppStore} from '../../stores/useAppStore';
import {apiClient} from '../../services/api/apiClient';
import {sessionManager} from '../../services/SessionManager';
import type {QualityRoomPreview} from '../factory-room-review-r01/reviewAccess';
import {InteractionEngine} from '../../interaction/InteractionEngine';
import {activateLegacyRuntime,LEGACY_MOVEMENT_DEFAULTS} from '../../interaction/legacyBridge';
import {premiumControls} from '../../components/navigation/premiumControlProfile';
import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {Shell,Label} from './Architecture';
import {useQa,type Mode} from './state';
import {ImmersiveReview} from './ImmersiveReview';
import HostedOverlay from './HostedOverlay';
import {rooms,doors,frames,areaAt,clearPath,navigationPolicy,constrain,blocked,occupied,stops,type Area} from './layout';
import {bindQaAdmission,qaInteractionAllowed} from './hostBoundary';

const ENTRY:[number,number,number]=[9,1.65,11.7];
const stations:Record<Area,[number,number]>={command:[.1,6.1],documents:[9.75,4.5],deviation:[-.75,4.5],change:[-9.25,4.5],validation:[-9,-11.5],audit:[0,-11.5],batch:[9,-11.5],foyer:[12.5,9.8],corridor:[4.75,-2]};
class RoomBoundary extends Component<{id:Area},{error:boolean;retry:number}>{
 state={error:false,retry:0};static getDerivedStateFromError(){return{error:true};}
 private Detail=lazy(()=>import('./Rooms'));
 retry=()=>{if(this.props.id==='command'){useGLTF.clear('/assets/learning-gallery-r01/fbd.glb');useGLTF.clear('/assets/learning-gallery-r01/blister.glb');}this.Detail=lazy(()=>import('./Rooms'));this.setState({error:false,retry:this.state.retry+1});};
 render(){const Detail=this.Detail,at=rooms.find(room=>room.id===this.props.id)?.at??[4.75,-2];return this.state.error?<group position={[at[0],0,at[1]]}><JourneyTouchTarget id={'qa-retry-'+this.props.id} label="Coba muat ruang QA" onSelect={this.retry}><Label at={[0,1.8,0]} lines={['Detail belum tersedia','COBA LAGI']} w={2} h={.6}/></JourneyTouchTarget></group>:<Suspense fallback={null}><Detail key={this.state.retry} id={this.props.id}/></Suspense>;}
}
class LightBoundary extends Component<{children:ReactNode},{error:boolean}>{state={error:false};static getDerivedStateFromError(){return{error:true};}render(){return this.state.error?null:this.props.children;}}

function QaSpatialMenu({onStart,mode}:{onStart:(mode:Mode)=>void;mode?:QualityRoomPreview['mode']}){
 const {isPresenting}=useXR(),platform=useAppStore(s=>s.platform),q=useQa(),anchor=useRef<THREE.Group>(null),forward=useRef(new THREE.Vector3());
 useFrame(({camera})=>{if(!anchor.current)return;camera.getWorldPosition(anchor.current.position);camera.getWorldQuaternion(anchor.current.quaternion);anchor.current.position.addScaledVector(camera.getWorldDirection(forward.current),1.3);});
 if((!isPresenting&&platform!=='cardboard')||q.started&&!q.activePanel)return null;
 const startLabel=mode==='free'?'Jelajah bebas QA':mode==='scenario'?'Mulai skenario QA':'Mulai latihan QA lokal';
 return <group ref={anchor}>
  <CanvasSign text={q.started?'Terminal QA terbuka':'Quality Assurance'} sub="Draf sintetis lokal / bukan hasil resmi" width={1.25} height={.3} bg="#164558"/>
  <group position={[0,-.32,0]}><UnifiedInteractable id={q.started?'qa-close-hosted':'qa-start-hosted'} label={q.started?'Tutup terminal QA':startLabel} disabled={!q.ready} onSelect={()=>{if(!qaInteractionAllowed())return;if(q.started)q.close();else onStart('Training');}}>
   <CanvasSign text={q.started?'Tutup terminal QA':q.ready?startLabel:'Menyiapkan ruang…'} width={1.1} height={.2} bg="#14747e"/>
  </UnifiedInteractable></group>
 </group>;
}
export type HostedQaProps={onUiBusy?:(busy:boolean)=>void};
/** Hosted content only: existing authenticated host owns the Canvas, XR, session and shared mover. */
export default function HostedWorld({onUiBusy}:HostedQaProps){
 const navigate=useNavigate();
 const onReturn=useCallback(()=>navigate('/lobby/factory',{state:{factoryReturnPortal:'qa'}}),[navigate]);
 return <QaWorld onUiBusy={onUiBusy} onReturn={onReturn}/>;
}

export function QaPreviewWorld({preview}:{preview:QualityRoomPreview}){
 return <QaWorld onReturn={preview.onReturn} preview={preview}/>;
}

function captureOfficialQaAdmission(){
 const identity=apiClient.getIdentityGeneration(),admission=sessionManager.getCurrentSession(),admitted=sessionManager.hasActiveAuthorization();
 return ()=>{const current=sessionManager.getCurrentSession();return admitted&&admission.sceneSlug==='qa_office'&&admission.sessionId!==null&&apiClient.getAuthDiagnostics().hasToken&&apiClient.getIdentityGeneration()===identity&&sessionManager.hasActiveAuthorization()&&current.sceneSlug==='qa_office'&&String(current.sessionId)===String(admission.sessionId);};
}

function QaWorld({onUiBusy,onReturn,preview}:HostedQaProps&{onReturn:()=>void;preview?:QualityRoomPreview}){
 const previewLive=useRef(preview?.live);
 previewLive.current=preview?.live;
 const previewMode=preview?.mode,isPreview=previewMode!==undefined;
 const {camera,gl}=useThree(),{isPresenting,player}=useXR(),platform=useAppStore(s=>s.platform),q=useQa();
 const paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
 const [map,setMapState]=useState(false),[cue,setCue]=useState('Dekati pintu atau workstation'),[loaded,setLoaded]=useState<Area[]>(['foyer']);
 const position=useRef(new THREE.Vector3(...ENTRY)),last=useRef({x:9,z:11.7}),publish=useRef(0),readyFrames=useRef(0),nearest=useRef<null|(()=>void)>(null);
 const [engine]=useState(()=>new InteractionEngine({sceneSlug:'qa_office',sessionId:isPreview?()=>null:()=>sessionManager.getSessionId(),runtimeIdentityRef:null}));
 const audio=useArrivalAudio(undefined,'[Pintu QA bergerak]'),stepDistance=useRef(0);
 const policy=useMemo(()=>navigationPolicy(()=>!qaInteractionAllowed()||!useQa.getState().started||useQa.getState().paused),[]);
 useXRSnapTurn(paused||q.paused);
 const onStart=useCallback((mode:Mode)=>{if(!qaInteractionAllowed()||!useQa.getState().ready)return;if(audio.muted)audio.toggle();void useQa.getState().start(previewMode==='free'?'Practice':previewMode==='scenario'?'Training':mode);},[audio.muted,audio.toggle,previewMode]);
 useEffect(()=>{if(paused||q.paused||q.muted)audio.pause();else audio.resume();},[paused,q.paused,q.muted,audio.pause,audio.resume]);
 useEffect(()=>{const sound=(event:Event)=>{if(qaInteractionAllowed()&&!useQa.getState().paused&&(event as CustomEvent).detail==='door')audio.play('door');};window.addEventListener('qa-audio',sound);return()=>window.removeEventListener('qa-audio',sound);},[audio.play]);
 useLayoutEffect(()=>{
  const live=isPreview?()=>previewLive.current?.()===true:captureOfficialQaAdmission();
  const unbind=bindQaAdmission(live);for(const frame of Object.values(frames)){frame.progress=0;frame.target=false;frame.clear=0;}
  useQa.setState({started:false,paused:true,activePanel:null,case:null,ready:false,busy:false,error:'',notice:'',area:'foyer'});
  const release=activateLegacyRuntime(engine,{...LEGACY_MOVEMENT_DEFAULTS,speed:premiumControls.speed,xrSpeed:premiumControls.speed,runMultiplier:1,lookSensitivity:premiumControls.look,mobileSensitivity:premiumControls.look,keyboardTurnSpeed:premiumControls.turn,keyboardPitchSpeed:premiumControls.pitch});
  let menu:number|undefined;
  const sync=()=>{const blocked=!live()||!useQa.getState().started||useQa.getState().paused||isPresentationPaused()||document.hidden;if(blocked&&menu===undefined)menu=engine.contexts.enter('MENU');if(!blocked&&menu!==undefined){engine.contexts.exit(menu);menu=undefined;}if(blocked)useAppStore.setState({joystickMove:{x:0,y:0},joystickLook:{x:0,y:0},teleportTarget:null,teleportFacingDirection:null});};
  sync();const off=useQa.subscribe(sync),stopPause=subscribePresentationPause(sync),stopAuth=apiClient.subscribeAuthorization(sync);document.addEventListener('visibilitychange',sync);gl.domElement.dataset.movementOwner='shared-player-qa';
  return()=>{off();stopPause();stopAuth();document.removeEventListener('visibilitychange',sync);unbind();release();if(menu!==undefined)engine.contexts.exit(menu);useQa.setState({started:false,paused:true,activePanel:null,case:null,ready:false});useAppStore.setState({joystickMove:{x:0,y:0},teleportTarget:null,teleportFacingDirection:null});delete gl.domElement.dataset.movementOwner;};
 },[engine,gl,isPreview]);
 useLayoutEffect(()=>{
  if(!isPresenting){camera.rotation.set(0,0,0,'YXZ');return;}
  const head=camera.getWorldPosition(new THREE.Vector3()),direction=camera.getWorldDirection(new THREE.Vector3()),yaw=Math.atan2(-direction.x,-direction.z);
  const offset=player.position.clone().sub(head).applyAxisAngle(new THREE.Vector3(0,1,0),-yaw);player.position.copy(head).add(offset);player.rotation.y-=yaw;player.updateWorldMatrix(true,true);camera.getWorldPosition(head);player.position.x+=ENTRY[0]-head.x;player.position.z+=ENTRY[2]-head.z;
 },[camera,player,isPresenting]);
 useEffect(()=>{useQa.setState({immersive:isPresenting||platform==='cardboard'});},[isPresenting,platform]);
 const playing=q.equipment.recorder.playing;
 useEffect(()=>{
  if(!playing)return;
  const timer=window.setInterval(()=>useQa.getState().operate('recorder','next'),1400);
  return()=>window.clearInterval(timer);
 },[playing]);
 const action=useCallback(()=>{if(!qaInteractionAllowed())return;if(useQa.getState().activePanel){useQa.getState().close();return;}if(!useQa.getState().paused)nearest.current?.();},[]);
 useEffect(()=>{const key=(event:KeyboardEvent)=>{if(event.repeat||event.key.toLowerCase()!=='e'||event.target instanceof Element&&event.target.closest('input,textarea,select,button,a,[contenteditable=true]'))return;event.preventDefault();action();};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[action]);
 const setMap=useCallback((open:boolean)=>{setMapState(open);useQa.setState({paused:open||!useQa.getState().started});},[]);
 useEffect(()=>{onUiBusy?.(!q.started||q.activePanel!==null||map);return()=>onUiBusy?.(false);},[q.started,q.activePanel,map,onUiBusy]);
 useFrame((_,delta)=>{
  const current=useQa.getState(),head=isPresenting?gl.xr.getCamera():camera;head.getWorldPosition(position.current);
  if(isPresenting){const safe=constrain(last.current,position.current);if(!blocked(safe)){player.position.x+=safe.x-position.current.x;player.position.z+=safe.z-position.current.z;position.current.x=safe.x;position.current.z=safe.z;}}
  const moved=Math.hypot(position.current.x-last.current.x,position.current.z-last.current.z);
  if(qaInteractionAllowed()&&!current.paused&&moved<.8){stepDistance.current+=moved;if(stepDistance.current>.7){audio.play('step');stepDistance.current=0;}}else stepDistance.current=0;
  last.current={x:position.current.x,z:position.current.z};
  if(readyFrames.current<2&&gl.info.render.calls>50){readyFrames.current++;if(readyFrames.current===2)useQa.setState({ready:true});}
  publish.current+=delta;if(publish.current<.18)return;publish.current=0;const p=position.current,area=areaAt(p);if(area!==current.area)useQa.setState({area});
  const close=rooms.filter(room=>{const b=room.bounds;return Math.hypot(Math.max(b.x0-p.x,0,p.x-b.x1),Math.max(b.z0-p.z,0,p.z-b.z1))<4;}).map(room=>room.id);
  const next=Array.from(new Set([...(area==='corridor'?[]:[area]),...close])).slice(0,3);setLoaded(old=>old.join()===next.join()?old:next);
  let distance=Infinity,text='Dekati pintu atau workstation';nearest.current=null;const facing=head.getWorldDirection(new THREE.Vector3());
  for(const door of doors){const d=Math.hypot(p.x-door.x,p.z-door.z);if(d<2.7&&d<distance&&((door.x-p.x)*facing.x+(door.z-p.z)*facing.z)>.1){distance=d;text=door.id==='entry'&&frames.entry.progress>.9?'Kembali ke Factory':(frames[door.id].target?'Tutup ':'Buka ')+door.label;nearest.current=()=>{if(!qaInteractionAllowed()||useQa.getState().paused)return;const frame=frames[door.id];if(door.id==='entry'&&frame.progress>.9){onReturn();return;}if(occupied(door,p)&&frame.target)return;frame.target=!frame.target;frame.clear=0;audio.play('door');};}}
  for(const[id,at]of Object.entries(stations)){if(id==='corridor')continue;const d=Math.hypot(p.x-at[0],p.z-at[1]);if(area===id&&d<3.2&&d<distance){distance=d;text='Tinjau '+(rooms.find(room=>room.id===id)?.short??'QA');nearest.current=()=>useQa.getState().open(id as Area);}}
  setCue(old=>old===text?old:text);
 });
 return <><PlayerController premium preserveFullscreen initialPosition={ENTRY} navigationPolicy={policy}/>
  <LightBoundary><Suspense fallback={null}><Environment files="/assets/environment/potsdamer_platz_1k.hdr" frames={1} resolution={128}/></Suspense></LightBoundary>
  <ambientLight intensity={.8}/><hemisphereLight args={['#e5f4ff','#8e9385',1.1]}/><directionalLight position={[3,8,7]} intensity={1.4} color="#fff5df"/>
  <Shell/>{loaded.map(id=><RoomBoundary key={id} id={id}/>)}
  {stops.map(([x,z],i)=>{const allowed=()=>qaInteractionAllowed()&&!useQa.getState().paused&&Math.hypot(position.current.x-x,position.current.z-z)<13&&clearPath(position.current,{x,z});const go=()=>{if(allowed())useAppStore.getState().setTeleportDestination([x,1.65,z]);};return <XRTravelStop key={i} id={'qa-host-travel-'+i} at={[x,z]} canActivate={allowed} activate={go} label="Teleportasi QA"/>;})}
  {(isPresenting||platform==='cardboard')&&<ImmersiveReview/>}<QaSpatialMenu onStart={onStart} mode={previewMode}/>
  {!isPresenting&&platform!=='cardboard'&&<Html fullscreen calculatePosition={(_object,_camera,size)=>[size.width/2,size.height/2]} style={{pointerEvents:'none'}} zIndexRange={[120,100]}><HostedOverlay previewMode={previewMode} cue={cue} action={action} onReturn={onReturn} map={map} setMap={setMap} onStart={onStart} onAudio={audio.toggle} audioMuted={audio.muted}/></Html>}
 </>;
}
