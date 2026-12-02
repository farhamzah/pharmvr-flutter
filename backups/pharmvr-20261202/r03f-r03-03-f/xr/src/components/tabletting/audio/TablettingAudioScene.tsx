import {useEffect,useRef} from 'react';
import {useThree,useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {useTablettingStore} from '../../../stores/useTablettingStore';
import {useSimulationAudioStore} from '../../../stores/useSimulationAudioStore';
import {TablettingSpatialAudio} from './TablettingSpatialAudio';
import {tablettingAudioBus,type TablettingAudioEvent} from './audioContract';
import {SimulationAudioPlayback} from './SimulationAudioPlayback';
/** The existing camera is observed; no camera movement/ownership or official transport. */
export function TablettingAudioScene(){
 const {scene,gl}=useThree();const engine=useRef<TablettingSpatialAudio|null>(null);
 const position=useRef(new THREE.Vector3()),forward=useRef(new THREE.Vector3()),up=useRef(new THREE.Vector3());
 const orientation=useRef(new THREE.Quaternion());
 const turret=useRef<THREE.Object3D|null>(null),transfer=useRef<THREE.Object3D|null>(null);
 useEffect(()=>{
  let disposed=false;
  const sync=()=>engine.current?.setState(useTablettingStore.getState().status,!document.hidden,transfer.current?.userData.transferActive===true);
  const playback=new SimulationAudioPlayback(()=>{
    const Constructor=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!Constructor)throw new Error('Unsupported audio');return new Constructor();
  },state=>{if(!disposed)useSimulationAudioStore.getState().setPlayback(state);},audio=>{
    engine.current=audio;audio.configure(useSimulationAudioStore.getState());sync();
  });
  const gesture=(event:Event)=>{if(event.isTrusted&&!document.hidden)void playback.activate();};
  const semantic=(event:Event)=>{void playback.activate().then(()=>engine.current?.signal((event as CustomEvent<TablettingAudioEvent>).detail));};
  const request=(event:Event)=>{void playback.activate().then(()=>{
   if((event as CustomEvent<{preview:boolean}>).detail?.preview)engine.current?.previewTablet();
  });};
  const visibility=()=>{sync();const context=playback.context;if(context){if(document.hidden)void context.suspend().catch(()=>{});else void playback.activate();}};
  window.addEventListener('pointerdown',gesture);window.addEventListener('keydown',gesture);
  document.addEventListener('visibilitychange',visibility);tablettingAudioBus.addEventListener('sound',semantic);tablettingAudioBus.addEventListener('request-playback',request);
  const offState=useTablettingStore.subscribe(sync),offVolume=useSimulationAudioStore.subscribe(s=>engine.current?.configure(s));
  return()=>{disposed=true;offState();offVolume();window.removeEventListener('pointerdown',gesture);window.removeEventListener('keydown',gesture);document.removeEventListener('visibilitychange',visibility);tablettingAudioBus.removeEventListener('sound',semantic);tablettingAudioBus.removeEventListener('request-playback',request);
   playback.dispose();engine.current=null;turret.current=null;transfer.current=null;useSimulationAudioStore.getState().setPlayback('idle');useSimulationAudioStore.getState().setOutputRms(0);};
 },[]);
 const lastMeter=useRef(-Infinity);
 useFrame(({camera,clock})=>{
  const audio=engine.current;if(!audio)return;
  if(!turret.current)turret.current=scene.getObjectByName('Rotary Tablet Press')?.getObjectByName('Turret')??null;
  if(!transfer.current)transfer.current=scene.getObjectByName('Closed granule transfer')??null;
  const effectiveCamera=gl.xr.isPresenting?gl.xr.getCamera():camera;
  effectiveCamera.getWorldPosition(position.current);effectiveCamera.getWorldDirection(forward.current);up.current.set(0,1,0).applyQuaternion(effectiveCamera.getWorldQuaternion(orientation.current));
  audio.listener(position.current.toArray() as [number,number,number],forward.current.toArray() as [number,number,number],up.current.toArray() as [number,number,number]);
  audio.setState(useTablettingStore.getState().status,!document.hidden,transfer.current?.userData.transferActive===true);
  if(turret.current)audio.frame(turret.current.rotation.y);
  if(clock.elapsedTime-lastMeter.current>.25){lastMeter.current=clock.elapsedTime;useSimulationAudioStore.getState().setOutputRms(audio.outputLevel());}
  // QA-only read-only diagnostics do not travel to any backend.
  if(import.meta.env.DEV&&location.pathname==='/qa/live-webgl-tabletting.html')document.body.dataset.qaAudio=JSON.stringify(audio.diagnostics());
 });
 return null;
}
