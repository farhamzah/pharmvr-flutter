import {usePresentationFrame as useFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import {useXRSnapTurn} from '../../xr/XRComfort';
import {alignSceneRig,controllerTravel} from '../../xr/sceneTravel';
import {nativeRigReady} from '../../xr/NativeRigTracking';
import {useAppStore} from '../../../stores/useAppStore';
import {
  useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject,
  type PointerEvent as ReactPointerEvent, type ReactNode,
} from 'react';
import { useLoader, useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import ArrivalWorld from './ArrivalWorld';
import type {LobbyPose} from '../factory/factoryLayout';
import type {DoorDecision} from '../factory/FactoryHud';
import '../factory/factoryLobby.css';
import {tabletStations} from './TabletExhibit';
import {
  allDoorIds, areaAt, arrivalDoorSensor, closedDoors, entryDoors, factoryReturn, isDoor, mayTeleport, mayTransferToFactory,
  mayTransferToTraining, move, nearby, shouldOpenArrivalDoor, spawn, targets, trainingGalleryReturn,
  type AreaId, type DoorState, type Target,
} from './arrivalLayout';
import {progressMessage,progressSections,progressValue,type ProgressView} from './arrivalProgress';
import {useArrivalProgress,type ArrivalProgressLoader} from './loadArrivalProgress';
import {premiumControls, premiumFrame, premiumMovementKeys, premiumStick, type PremiumInput} from '../../navigation/premiumControlProfile';
import {PremiumActionButton,PremiumMoveStick} from '../../navigation/PremiumTouchControls';
import {SceneDeviceBoundary} from '../../scene-ui/SceneDeviceControls';
import {neutralInstruction,type LobbyDestination} from './LobbyToolbar';
import {useLobbyUIAdapter} from './useLobbyUIAdapter';
import {SceneScreenPresenter} from '../../scene-ui/SceneScreenPresenter';
import type {SceneUIModel,SceneUIPanel} from '../../scene-ui/sceneUI';
import {LobbyNeutralControls,type NeutralActivity} from './LobbyNeutralControls';
import {useLobbyWelcome} from './useLobbyWelcome';
import {speakVira,stopVira,muteVira,unmuteVira} from '../../../features/vira/ViraSpeechService';
import type {PresentationControlsValue} from '../../../features/player-resume-r01/PresentationControls';

import {isPresentationPaused,subscribePresentationPause,presentationTimeout} from '../../../features/player-resume-r01/presentationPause';

type Sound = 'step'|'door';
type Input = PremiumInput;

export function useArrivalAudio(onSound?: (kind: Sound) => void, doorCaption = '[Pintu galeri bergeser]'){
 const [muted,setMuted]=useState(true);
 const audio=useRef<HTMLAudioElement|null>(null),context=useRef<AudioContext|null>(null);
 const enabled=useRef(false),live=useRef(true),noise=useRef<AudioBuffer|null>(null);
 const [caption,setCaption]=useState('');
 const captionTimer=useRef<number>();
 const changeContext=useCallback((ctx:AudioContext|null,method:'resume'|'suspend'|'close')=>{
  if(!ctx||ctx.state==='closed')return;
  const failed=(error:unknown)=>{
   // A pending operation can reject when cleanup closes its context.
   if(ctx.state==='closed'&&error instanceof DOMException&&error.name==='InvalidStateError')return;
   console.error(`PharmVR audio ${method} failed.`,error);
   if(live.current&&context.current===ctx)setCaption('Audio tidak dapat dijalankan.');
  };
  try{void ctx[method]().catch(failed);}catch(error){failed(error);}
 },[]);
 useEffect(()=>{
  live.current=true;
  return()=>{
   live.current=false;enabled.current=false;
   const element=audio.current,ctx=context.current;
   audio.current=null;context.current=null;noise.current=null;
   window.clearTimeout(captionTimer.current);captionTimer.current=undefined;
   element?.pause();changeContext(ctx,'close');
  };
 },[changeContext]);
 const toggle=()=>{
  if(!live.current)return;
  enabled.current=!enabled.current;
  setMuted(!enabled.current);
  if(!enabled.current){audio.current?.pause();return;}
  if(!audio.current){audio.current=new Audio('/assets/audio/lobby-ambient.mp3');audio.current.loop=true;audio.current.volume=.22;}
  const element=audio.current;
  void element.play().catch(()=>{if(live.current&&audio.current===element)setCaption('Ambience tidak dapat diputar.');});
  if(!context.current||context.current.state==='closed'){
   context.current=new AudioContext();
   const buffer=context.current.createBuffer(1,Math.floor(context.current.sampleRate*.38),context.current.sampleRate);
   const samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
   noise.current=buffer;
  }
  changeContext(context.current,'resume');
 };
 const play=useCallback((kind:Sound)=>{
  if(!live.current)return;
  setCaption(kind==='door'?doorCaption:'[Langkah kaki]');
  window.clearTimeout(captionTimer.current);
  captionTimer.current=window.setTimeout(()=>setCaption(''),800);
  const ctx=context.current;
  if(isPresentationPaused()||!enabled.current||!ctx||ctx.state!=='running'||!noise.current)return;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain();
  const now=ctx.currentTime;
  source.buffer=noise.current;filter.type='lowpass';filter.frequency.value=kind==='door'?390:170;
  volume.gain.setValueAtTime(.001,now);
  volume.gain.exponentialRampToValueAtTime(kind==='door'?.26:.13,now+.018);
  volume.gain.exponentialRampToValueAtTime(.001,now+(kind==='door'?.34:.105));
  source.connect(filter).connect(volume).connect(ctx.destination);source.start(now,0,kind==='door'?.36:.12);
  source.onended=()=>{source.disconnect();filter.disconnect();volume.disconnect();};
  onSound?.(kind);
 },[onSound, doorCaption]);
 const pause=useCallback(()=>{if(!live.current)return;audio.current?.pause();changeContext(context.current,'suspend');},[changeContext]);
 const resume=useCallback(()=>{
  if(live.current&&enabled.current&&!isPresentationPaused()&&!document.hidden){
   changeContext(context.current,'resume');
   const element=audio.current;
   void element?.play().catch(()=>{if(live.current&&audio.current===element)setCaption('Ambience tidak dapat diputar.');});
  }
 },[changeContext]);
 useEffect(()=>subscribePresentationPause(()=>{if(isPresentationPaused())pause();else resume();}),[pause,resume]);
 return {caption,muted,toggle,play,pause,resume};
}


type Position = {x: number; z: number};
type NavigationBinding = {travel:(x:number,z:number)=>boolean;canTravel:(x:number,z:number)=>boolean};
type Destination = 'factory' | 'atrium';
type TrainingAccessCheck = () => Promise<DoorDecision>;
type Probe = (sample: Position & {
  yaw: number; pitch?:number; area: AreaId; doors: DoorState; calls: number; triangles: number; textures: number;
}) => void;

export type ArrivalRenderControls = {covered: boolean; returnToPremium: () => void;sceneUI?:SceneUIModel};

type ArrivalProps = {
  active?: boolean;
  returningFromFactory?: boolean;
  returningFromTraining?: boolean;
  initialPose?: LobbyPose;
  returnPose?: LobbyPose;
  trainingReturnPose?: LobbyPose;
  loadProgress?: ArrivalProgressLoader;
  onOpenStudentProgress?: () => void;
  checkTrainingAccess?: TrainingAccessCheck;
  onEnterTraining?: (pose?: LobbyPose) => void;
  onTrainingPreparation?: () => void;
  onChangeArea: (destination: Destination, pose?: LobbyPose) => void;
  renderWorld: (content: ReactNode, controls: ArrivalRenderControls) => ReactNode;
  preview?: boolean;
  probe?: Probe;
  onSound?: (kind: Sound) => void;
  presentationControls?:PresentationControlsValue;
  presentationError?:string;
  motionPlaying?:boolean;
  onToggleMotion?:()=>void;
};

type ExperienceProps = {
  input: MutableRefObject<Input>;
  requested: MutableRefObject<DoorState>;
  doorPass: MutableRefObject<DoorState>;
  position: MutableRefObject<Position>;
  act: (target: Target, immersive?: boolean) => void;
  onPlace: (target: Target | null, area: AreaId, position: Position) => void;
  onFactoryThreshold: () => void;
  onTrainingThreshold: () => void;
  sound: (kind: Sound) => void;
  guide: boolean;
  frozen: boolean;
  progress: ProgressView;
  probe?: Probe;
  navigation:MutableRefObject<NavigationBinding|null>;
  neutral:NeutralActivity;
  onNeutralSelect:()=>void;
  onNeutralTravel:()=>void;
};

function Experience({
  input, requested, doorPass, position, act, onPlace, onFactoryThreshold, onTrainingThreshold, sound, guide, frozen, progress, probe,navigation,neutral,onNeutralSelect,onNeutralTravel,
}: ExperienceProps) {
  const {isPresenting, player,referenceSpace} = useXR();
  const platform=useAppStore(state=>state.platform);useXRSnapTurn(frozen);
  const {camera} = useThree();
  const logo = useLoader(THREE.TextureLoader, '/assets/logo.png');
  logo.colorSpace = THREE.SRGBColorSpace;
  const worldPosition = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const enteredXR = useRef(false);
  const stepDistance = useRef(0);
  const lastProbe = useRef(0);

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const {fov, near, far} = camera;
    camera.fov = 62;
    camera.near = .08;
    camera.far = 45;
    camera.updateProjectionMatrix();
    return () => {
      Object.assign(camera, {fov, near, far});
      camera.updateProjectionMatrix();
    };
  }, [camera]);

  const canTeleport=(x:number,z:number)=>!isPresentationPaused()&&!frozen&&mayTeleport(x,z,position.current.x,position.current.z,doorPass.current);
  const teleport = (x: number, z: number) => {
    const from = position.current;
    if (!canTeleport(x,z)) return false;
    if(isPresenting){player.position.x += x - from.x;player.position.z += z - from.z;}
    else camera.position.set(x,camera.position.y,z);
    position.current = {x, z};
    return true;
  };
  useLayoutEffect(()=>{navigation.current={travel:teleport,canTravel:canTeleport};return()=>{navigation.current=null;};});

  useFrame(({gl, clock}, delta) => {
    if(isPresenting&&!nativeRigReady(player))return;
    const controls = input.current;
    const before = position.current;
    let next = before;
    if (isPresenting) {
      const head = camera.getWorldPosition(worldPosition.current);
      if (!enteredXR.current) {
        enteredXR.current = true;
        alignSceneRig(player,camera,{...before,yaw:controls.yaw},referenceSpace);
      } else {
        // Keep real head orientation while constraining translation to the same floor/colliders.
        camera.getWorldDirection(direction.current);
        const stick=controllerTravel(gl.xr.getSession(),Math.atan2(-direction.current.x,-direction.current.z),delta,frozen);
        next = move(before.x, before.z, head.x - before.x+stick.dx, head.z - before.z+stick.dz, doorPass.current);
        player.position.x += next.x - head.x;
        player.position.z += next.z - head.z;
        player.updateWorldMatrix(true,true);
      }
      camera.getWorldDirection(direction.current);controls.yaw=Math.atan2(-direction.current.x,-direction.current.z);controls.pitch=Math.asin(THREE.MathUtils.clamp(direction.current.y,-1,1));
    } else {
      if(enteredXR.current){player.position.set(0,0,0);player.quaternion.identity();}enteredXR.current = false;
      if(platform==='cardboard'){camera.getWorldDirection(direction.current);controls.yaw=Math.atan2(-direction.current.x,-direction.current.z);controls.pitch=Math.asin(THREE.MathUtils.clamp(direction.current.y,-1,1));camera.position.set(next.x,camera.position.y,next.z);}else{
      const frame = premiumFrame(controls, delta);
      controls.yaw = frame.yaw;
      controls.pitch = frame.pitch;
      if (!frozen) next = move(before.x, before.z, frame.dx, frame.dz, doorPass.current);
      camera.rotation.set(controls.pitch, controls.yaw, 0, 'YXZ');
      camera.position.set(next.x, 1.65, next.z);
      }
    }
    position.current = next;
    stepDistance.current += Math.hypot(next.x - before.x, next.z - before.z);
    if (stepDistance.current >= .67) {
      stepDistance.current = 0;
      sound('step');
    }
    const area = areaAt(next.x, next.z);
    if (!frozen && mayTransferToFactory(next.x, next.z, doorPass.current)) onFactoryThreshold();
    if (!frozen && mayTransferToTraining(next.x, next.z, doorPass.current)) onTrainingThreshold();
    onPlace(nearby(next.x, next.z), area, next);
    if (probe && clock.elapsedTime - lastProbe.current > .2) {
      lastProbe.current = clock.elapsedTime;
      probe({...next, yaw: controls.yaw, pitch:controls.pitch, area, doors: {...doorPass.current}, calls: gl.info.render.calls,
        triangles: gl.info.render.triangles, textures: gl.info.memory.textures});
    }
  });
  const neutralPoint=neutral.step==='return'?neutral.origin:neutral.target;
  return <><ArrivalWorld requested={requested} doorPass={doorPass} act={act} teleport={teleport} canTeleport={canTeleport} guide={guide} logo={logo} progress={progress}/>
    <LobbyNeutralControls activity={neutral} select={onNeutralSelect} travel={onNeutralTravel} canTravel={()=>canTeleport(neutralPoint.x,neutralPoint.z)}/></>;
}

const areaNames: Record<AreaId, string> = {
  atrium: 'Lobby Premium', learning: 'Learning Gallery', factory: 'Jalur menuju Lobby Pabrik', progress: 'Progres Saya',
};

export default function ArrivalPrototype(props:ArrivalProps){
 return <SceneDeviceBoundary active={props.active!==false} controls={props.presentationControls}><ArrivalPrototypeWorld {...props}/></SceneDeviceBoundary>;
}
function ArrivalPrototypeWorld({
  active = true, returningFromFactory = false, returningFromTraining = false, initialPose, returnPose, trainingReturnPose,
  loadProgress, onOpenStudentProgress, checkTrainingAccess, onEnterTraining, onTrainingPreparation, onChangeArea, renderWorld, preview = false, probe, onSound,presentationControls,presentationError,motionPlaying,onToggleMotion,
}: ArrivalProps) {
  const [doors, setDoors] = useState<DoorState>({...closedDoors});
  const opened = useRef<DoorState>({...closedDoors});
  const transferPose = useRef<LobbyPose>();
  const doorPass = useRef<DoorState>({...closedDoors});
  const [at, setAt] = useState<Target | null>(null);
  const [area, setArea] = useState<AreaId>('atrium');
  const [panel, setPanel] = useState<SceneUIPanel>(null);
  const [guide, setGuide] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const progress=useArrivalProgress(active&&(area==='progress'||panel==='monitor'),loadProgress,refresh);
  const [compact, setCompact] = useState(false);
  const [transfer, setTransfer] = useState<Destination | 'training' | 'reveal' | null>(null);
  const transferPending = useRef(false);
  const trainingCheck = useRef({generation: 0, checked: false});
  const trainingPermit = useRef<TrainingAccessCheck>();
  const [trainingDecision, setTrainingDecision] = useState<DoorDecision>();
  const audio = useArrivalAudio(onSound);
  const welcome = useLobbyWelcome(active && !preview);
  const input = useRef<Input>({keys: new Set(), stick: {x: 0, y: 0}, yaw: 0, pitch: .035});
  const position = useRef<Position>({...spawn});
  const current = useRef<Target | null>(null);
  const currentArea = useRef<AreaId>('atrium');
  const touch = useRef<{id: number; x: number; y: number; element: HTMLDivElement} | null>(null);
  const drag = useRef<{id: number; x: number; y: number; element: HTMLCanvasElement} | null>(null);
  const [stick, setStick] = useState({x: 0, y: 0});
  const actionButton = useRef<HTMLButtonElement>(null);
  const focusBeforePanel=useRef<HTMLElement|null>(null);
  const navigation=useRef<NavigationBinding|null>(null);
  const worldRoot=useRef<HTMLDivElement>(null);
  const [neutral,setNeutral]=useState<NeutralActivity>({step:'idle',origin:{...spawn},target:{x:0,z:7}});
  const [subtitles,setSubtitles]=useState(true),[destinationBusy,setDestinationBusy]=useState(false),[destinationReason,setDestinationReason]=useState('');
  const destinationBusyRef=useRef(false);
  const trainingRequest=useRef<{source:'screen'|'sensor';promise:Promise<DoorDecision>}|null>(null);
  const platform=useAppStore(state=>state.platform);

  const clearStick = useCallback(() => {
    const held = touch.current;
    touch.current = null;
    input.current.stick = {x: 0, y: 0};
    setStick({x: 0, y: 0});
    if (held?.element.hasPointerCapture(held.id)) held.element.releasePointerCapture(held.id);
  }, []);

  const clearLook = useCallback(() => {
    const held = drag.current;
    drag.current = null;
    if (held?.element.hasPointerCapture(held.id)) held.element.releasePointerCapture(held.id);
  }, []);

  const clearMovement = useCallback(() => {
    input.current.keys.clear();
    clearStick();
    clearLook();
  }, [clearStick, clearLook]);

  useLayoutEffect(() => {
    clearMovement();
    if (!active) {
      setNeutral(value=>value.step==='idle'?value:{...value,step:'idle'});
      audio.pause();
      return;
    }
    audio.resume();
    const landing = returningFromFactory ? returnPose ?? {...factoryReturn, yaw: Math.PI, pitch: .035}
      : returningFromTraining ? trainingReturnPose ?? {...trainingGalleryReturn, yaw: Math.PI, pitch: .035} : initialPose;
    position.current = {...(landing ?? spawn)};
    input.current.yaw = landing?.yaw ?? 0;
    input.current.pitch = landing?.pitch ?? .035;
    opened.current = {...closedDoors};
    doorPass.current = {...closedDoors};
    current.current = null;
    currentArea.current = 'atrium';
    setDoors({...opened.current});
    setAt(null);
    setArea('atrium');
    setPanel(null);
    setGuide(false);
  }, [active, returningFromFactory, returningFromTraining, initialPose, returnPose, trainingReturnPose, clearMovement, audio.pause, audio.resume]);

  useLayoutEffect(() => {
    trainingCheck.current = {generation: trainingCheck.current.generation + 1, checked: false};
    trainingPermit.current = undefined;
    setTrainingDecision(undefined);
    trainingRequest.current=null;
    destinationBusyRef.current=false;
    setDestinationBusy(false);
    return () => { trainingCheck.current.generation += 1; };
  }, [active, checkTrainingAccess]);

  const beginTransfer = useCallback((destination: Destination | 'training',entryPose?:LobbyPose) => {
    if (isPresentationPaused()||transferPending.current||(panel&&panel!=='menu')) return;
    transferPending.current = true;
    transferPose.current = entryPose??{...position.current, yaw: input.current.yaw, pitch: input.current.pitch};
    if (document.pointerLockElement) document.exitPointerLock();
    clearMovement();
    setTransfer(destination);
  }, [clearMovement,panel]);

  useEffect(() => {
    if (!transfer) return;
    const timer = presentationTimeout(() => {
      if (transfer === 'reveal') {
        transferPending.current = false;
        setTransfer(null);
      } else {
        if (transfer === 'training') {
          if (checkTrainingAccess && trainingPermit.current === checkTrainingAccess) onEnterTraining?.(transferPose.current);
        } else onChangeArea(transfer, transferPose.current);
        setTransfer('reveal');
      }
    }, transfer === 'reveal' ? 240 : 210);
    return () => window.clearTimeout(timer);
  }, [checkTrainingAccess, onChangeArea, onEnterTraining, transfer]);

  const act = useCallback((target: Target, immersive = false,fromScreen=false) => {
    if(isPresentationPaused())return;
    if (isDoor(target) || (panel&&!(fromScreen&&panel==='menu')) || transferPending.current || destinationBusyRef.current
      || (!(fromScreen&&target==='monitor')&&nearby(position.current.x, position.current.z) !== target)) return;
    clearMovement();
    focusBeforePanel.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    setPanel(target as SceneUIPanel);
  }, [clearMovement, panel]);

  const dismiss = useCallback(() => {
    setPanel(null);
    clearMovement();
    (focusBeforePanel.current?.isConnected?focusBeforePanel.current:actionButton.current)?.focus();
  }, [clearMovement]);

  useEffect(() => {
    if (!active) return;
    const editable = (target: EventTarget | null) => target instanceof Element
      && Boolean(target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'));
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === 'escape' && panel) { dismiss(); return; }
      if (isPresentationPaused() || panel || transferPending.current || destinationBusyRef.current||event.altKey || event.ctrlKey || event.metaKey
        || editable(event.target) || event.target instanceof HTMLAnchorElement
        || event.target instanceof Element&&Boolean(event.target.closest('.lobby-interface'))) return;
      if (premiumMovementKeys.includes(key) && (!(event.target instanceof HTMLButtonElement) || event.target === actionButton.current)) {
        event.preventDefault();
        input.current.keys.add(key);
      }
      if (key === 'e' && !event.repeat && current.current) act(current.current);
    };
    const up = (event: KeyboardEvent) => input.current.keys.delete(event.key.toLowerCase());
    const visibility = () => { if (document.hidden) clearMovement(); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clearMovement);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clearMovement);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [active, act, clearMovement, dismiss, panel]);

  const requestTraining=useCallback((source:'screen'|'sensor'):Promise<DoorDecision>=>{
    if(trainingRequest.current){if(source==='screen')trainingRequest.current.source='screen';return trainingRequest.current.promise;}
    if(!active||!checkTrainingAccess||!onEnterTraining)return Promise.resolve({state:'locked',reason:'Training Center belum tersedia pada tampilan ini.'});
    const generation=++trainingCheck.current.generation;
    trainingPermit.current=undefined;
    trainingCheck.current.checked=true;
    setTrainingDecision({state:'checking',reason:'Memeriksa akses Training Center.'});
    const holder:{source:'screen'|'sensor';promise:Promise<DoorDecision>}={source,promise:Promise.resolve({state:'checking',reason:'Memeriksa akses.'})};
    holder.promise=Promise.resolve().then(checkTrainingAccess).catch(():DoorDecision=>({state:'locked',reason:'Akses Training Center belum dapat dipastikan.'})).then(decision=>{
      if(trainingCheck.current.generation!==generation)return {state:'locked' as const,reason:'Konteks akses berubah. Silakan pilih tujuan kembali.'};
      setTrainingDecision(decision);
      trainingPermit.current=decision.state==='ready'?checkTrainingAccess:undefined;
      return decision;
    }).finally(()=>{if(trainingRequest.current===holder)trainingRequest.current=null;});
    trainingRequest.current=holder;
    return holder.promise;
  },[active,checkTrainingAccess,onEnterTraining]);

  const chooseDestination=useCallback(async(target:LobbyDestination)=>{
    if(isPresentationPaused()||(panel&&panel!=='menu'&&panel!=='task')||transferPending.current||destinationBusyRef.current)return;
    clearMovement();setDestinationReason('');
    if(target==='progress'){act('monitor',false,true);return;}
    if(target==='factory'){beginTransfer('factory',{x:0,z:position.current.z,yaw:0,pitch:.035});return;}
    destinationBusyRef.current=true;setDestinationBusy(true);
    try{
      const decision=await requestTraining('screen');
      if(decision.state==='ready'&&checkTrainingAccess&&trainingPermit.current===checkTrainingAccess)beginTransfer('training');
      else setDestinationReason(decision.reason);
    }finally{destinationBusyRef.current=false;setDestinationBusy(false);}
  },[act,beginTransfer,checkTrainingAccess,clearMovement,panel,requestTraining]);

  const endNeutral=()=>{
    if(isPresentationPaused()||(panel&&panel!=='menu'&&panel!=='task')||transferPending.current||destinationBusyRef.current)return;
    clearMovement();setNeutral(value=>({...value,step:'idle'}));setDestinationReason('');
    requestAnimationFrame(()=>worldRoot.current?.focus({preventScroll:true}));
  };
  const startNeutral=()=>{
    if(isPresentationPaused()||(panel&&panel!=='task')||transferPending.current)return;
    clearMovement();
    const origin={...position.current},yaw=input.current.yaw;
    const points=[[Math.sin(yaw)*-1.4,Math.cos(yaw)*-1.4],[1.4,0],[-1.4,0],[0,1.4]];
    const target=points.map(([x,z])=>({x:origin.x+x,z:origin.z+z})).find(p=>navigation.current?.canTravel(p.x,p.z));
    if(!target){setDestinationReason('Temukan area yang lapang untuk mencoba kontrol, lalu pilih Coba kontrol kembali.');return;}
    setDestinationReason('');setNeutral({step:'select',origin,target});
  };
  const neutralAction=()=>{
    if(isPresentationPaused()||(panel&&panel!=='task')||transferPending.current)return;
    if(neutral.step==='complete'){setNeutral(v=>({...v,step:'idle'}));return;}
    if(neutral.step==='select'){setNeutral(v=>({...v,step:'move'}));return;}
    const point=neutral.step==='return'?neutral.origin:neutral.target;
    if((neutral.step==='move'||neutral.step==='return')&&navigation.current?.travel(point.x,point.z)){
      clearMovement();setNeutral(v=>({...v,step:v.step==='move'?'return':'pause'}));
    }else setDestinationReason('Titik belum aman untuk dipilih. Coba lagi dari area yang lapang.');
  };
  useEffect(()=>{
    if(neutral.step==='pause'&&presentationControls?.paused)setNeutral(v=>({...v,step:'resume'}));
    else if(neutral.step==='resume'&&presentationControls&&!presentationControls.paused)setNeutral(v=>({...v,step:'complete'}));
  },[neutral.step,presentationControls?.paused]);
  useEffect(()=>{
    if(!active||presentationControls?.paused||audio.muted||neutral.step==='idle')return;
    speakVira(neutralInstruction[neutral.step]);
    return stopVira;
  },[active,presentationControls?.paused,audio.muted,neutral.step]);
  const speakInstruction=()=>{if(!audio.muted&&!isPresentationPaused())speakVira(neutralInstruction[neutral.step]);};
  const toggleAudio=()=>{
    audio.toggle();
    if(audio.muted){
      unmuteVira();
      welcome.playAfterEnablingAudio();
    }else muteVira();
  };

  const place = useCallback((target: Target | null, nextArea: AreaId, point: Position) => {
    if (current.current !== target) { current.current = target; setAt(target); }
    if (currentArea.current !== nextArea) { currentArea.current = nextArea; setArea(nextArea); }
    const check = trainingCheck.current;
    const sensingTraining = arrivalDoorSensor('trainingEntry', point.x, point.z);
    const leavingTraining = point.z < entryDoors.trainingEntry.z;
    if (!sensingTraining && check.checked&&!transferPending.current&&!destinationBusyRef.current&&trainingRequest.current?.source!=='screen') {
      check.generation += 1;
      check.checked = false;
      trainingPermit.current = undefined;
      setTrainingDecision(undefined);
    } else if (sensingTraining && !leavingTraining && !check.checked && !panel && !transferPending.current &&
        checkTrainingAccess && onEnterTraining) {
      void requestTraining('sensor');
    }
    let next = opened.current;
    for (const id of allDoorIds) {
      const permitted = id !== 'trainingEntry' || leavingTraining
        || Boolean(checkTrainingAccess && trainingPermit.current === checkTrainingAccess);
      const open = shouldOpenArrivalDoor(id, point.x, point.z, permitted, next[id]);
      if (open === next[id]) continue;
      if (!open) doorPass.current[id] = false;
      next = {...next, [id]: open};
      audio.play('door');
    }
    if (next !== opened.current) {
      opened.current = next;
      setDoors(next);
    }
  }, [audio.play, checkTrainingAccess, onEnterTraining, panel,requestTraining]);

  const updateStick = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = touch.current;
    if (origin?.id !== event.pointerId) return;
    if (isPresentationPaused() || panel || transferPending.current) { clearStick(); return; }
    input.current.stick = premiumStick(event.clientX - origin.x, event.clientY - origin.y);
    setStick(input.current.stick);
  };

  const endStick = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (touch.current?.id === event.pointerId) clearStick();
  };
  const endLook = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === event.pointerId) clearLook();
  };

  const covered = transfer !== null && transfer !== 'reveal';
  const doorTarget = at && isDoor(at) ? at : null;
  const trainingReason = doorTarget === 'trainingEntry' && !doors.trainingEntry
    ? (!checkTrainingAccess || !onEnterTraining ? 'Training Center belum tersedia di pratinjau ini.'
      : trainingDecision?.state !== 'ready' ? trainingDecision?.reason : undefined) : undefined;
  const status = trainingReason ?? (doorTarget
    ? targets[doorTarget].title + (doors[doorTarget] ? ' — Pintu terbuka' : ' — Dekati sensor')
    : at ? targets[at].title : area === 'atrium' ? 'Dekati penanda AKSI.' : 'Kembali lewat pintu yang sama.');
  const progressForRoom: ProgressView = area === 'progress' ? progress : {status: 'idle'};
  const orientationCaption=(neutral.step!=='idle'&&neutral.step!=='complete')||!audio.muted?neutralInstruction[neutral.step]:audio.caption;
  const caption=presentationControls?.paused?'':(neutral.step==='idle'&&welcome.caption?welcome.caption:orientationCaption);
  const ui=useLobbyUIAdapter({active,preview,location:areaNames[area],panel,setPanel,step:neutral.step,audioEnabled:!audio.muted,subtitles,motionPlaying,caption,busy:destinationBusy||Boolean(transfer),reason:destinationReason,
    progress,at:at&&!isDoor(at)?at:null,status,controls:presentationControls,presentationError,clearInput:clearMovement,
    onDestination:target=>void chooseDestination(target),onTrainingPreparation,onOpenStudentProgress,onObject:()=>{if(at)act(at);},onRefresh:()=>setRefresh(v=>v+1),
    onStart:startNeutral,onNext:neutralAction,onEnd:endNeutral,onAudio:toggleAudio,onSubtitles:()=>setSubtitles(v=>!v),onMotion:onToggleMotion,onSpeak:speakInstruction});
  useLayoutEffect(()=>{if(panel||presentationControls?.paused)clearMovement();},[panel,presentationControls?.paused,clearMovement]);


  return <div className={active ? 'arrival' : undefined}>
    <div ref={worldRoot} tabIndex={active?0:-1} role={active?'region':undefined} aria-label={active?'Tampilan 3D Lobby Premium':undefined}
      className={active ? 'arrival-world' : undefined} style={active ? undefined : {position: 'absolute', inset: 0}}
      onPointerDown={event => {
        if (!active || isPresentationPaused() || panel || transferPending.current || destinationBusyRef.current||drag.current
          || !(event.target instanceof HTMLCanvasElement) || (event.pointerType === 'mouse' && event.button !== 0)) return;
        event.preventDefault();
        worldRoot.current?.focus({preventScroll:true});
        const element = event.target;
        drag.current = {id: event.pointerId, x: event.clientX, y: event.clientY, element};
        element.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (!start || event.pointerId !== start.id || isPresentationPaused() || panel || transferPending.current||destinationBusyRef.current) return;
        input.current.yaw -= (event.clientX - start.x) * premiumControls.look;
        input.current.pitch = THREE.MathUtils.clamp(input.current.pitch - (event.clientY - start.y) * premiumControls.look,
          -premiumControls.pitchLimit, premiumControls.pitchLimit);
        start.x = event.clientX; start.y = event.clientY;
      }}
      onPointerUp={endLook} onPointerCancel={endLook} onLostPointerCapture={endLook}>
      {renderWorld(active ? <Experience input={input} requested={opened} doorPass={doorPass} position={position}
        act={act} sound={audio.play} onPlace={place} onFactoryThreshold={() => beginTransfer('factory')}
        onTrainingThreshold={() => {
          if (checkTrainingAccess && trainingPermit.current === checkTrainingAccess) beginTransfer('training');
        }}
        guide={guide || panel === 'vira'} progress={progressForRoom} frozen={Boolean(panel || transfer||destinationBusy)} probe={probe} navigation={navigation} neutral={neutral} onNeutralSelect={neutralAction} onNeutralTravel={neutralAction}/> : null,
      {covered, returnToPremium: () => beginTransfer('atrium'),sceneUI:active?ui:undefined})}
    </div>
    {active && <>
      <SceneScreenPresenter model={ui} bodyOverride={ui.panel==='monitor'&&!ui.paused?<div className="arrival-progress-panel" data-progress-status={progress.status}>
        <p className="arrival-progress-notice" role="status">{progressMessage[progress.status]}</p>
        {progressSections.map(({title,fields})=><section className="arrival-progress-group" key={title}>
          <h2>{title}</h2>
          <dl>{fields.map(([key,label])=><div className="arrival-progress-field" key={key}>
            <dt>{label}</dt><dd>{progressValue(progress,key)}</dd>
          </div>)}</dl>
        </section>)}
      </div>:undefined}/>
      {!ui.immersive&&!ui.stereo&&!ui.modal&&<div className="scene-ui-movement"><PremiumMoveStick locked={Boolean(isPresentationPaused()||panel||transferPending.current||destinationBusyRef.current)} onMove={value=>{input.current.stick=value;}}/></div>}
    </>}
    <div className={'arrival-transfer' + (covered ? ' arrival-transfer-covered' : '')} aria-hidden="true"/>
  </div>;
}
