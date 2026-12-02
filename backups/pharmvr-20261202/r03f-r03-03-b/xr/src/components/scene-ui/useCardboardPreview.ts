import {useEffect,useRef,useState} from 'react';
import {useAppStore} from '../../stores/useAppStore';
import {useDeviceModeStore} from '../../stores/useDeviceModeStore';
import {resetSceneUIDwell} from './sceneInputScope';

let orientationSeed:DeviceOrientationEvent|null=null;
export const readCardboardOrientationSeed=()=>orientationSeed;

export function useCardboardPreview(active=true){
 const enabled=useAppStore(s=>s.platform==='cardboard');
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('Pratinjau stereo belum memvalidasi viewer Cardboard. Gunakan layar HP bila sensor tidak tersedia.');
 const pending=useRef(false),live=useRef(true),cancel=useRef<()=>void>(()=>{});
 const currentActive=useRef(active),generation=useRef(0);currentActive.current=active;
 const [wide,setWide]=useState(()=>window.innerWidth/window.innerHeight>=1.75);
 const [fallbackRevision,setFallbackRevision]=useState(0);
 const supported=window.isSecureContext&&typeof DeviceOrientationEvent!=='undefined'&&navigator.maxTouchPoints>0&&wide;
 useEffect(()=>{live.current=true;return()=>{live.current=false;++generation.current;cancel.current();};},[]);
 useEffect(()=>{if(!active){++generation.current;cancel.current();pending.current=false;setBusy(false);}},[active]);
 const exit=()=>{++generation.current;cancel.current();pending.current=false;orientationSeed=null;setBusy(false);useAppStore.getState().setPlatform(navigator.maxTouchPoints>0?'mobile':'desktop');useDeviceModeStore.getState().setDeviceMode(navigator.maxTouchPoints>0?'mobile':'desktop');resetSceneUIDwell();};
 useEffect(()=>{
  const resize=()=>{
   const next=window.innerWidth/window.innerHeight>=1.75;setWide(next);
   if(!next){++generation.current;cancel.current();pending.current=false;setBusy(false);
    if(useAppStore.getState().platform==='cardboard'){exit();setMessage('Pratinjau stereo dihentikan karena ruang layar terlalu sempit. Putar HP ke landscape, atau lanjutkan di layar biasa.');setFallbackRevision(v=>v+1);}
   }
  };
  window.addEventListener('resize',resize);window.addEventListener('orientationchange',resize);
  return()=>{window.removeEventListener('resize',resize);window.removeEventListener('orientationchange',resize);};
 },[]);
 const enter=async()=>{
  if(!currentActive.current||pending.current||enabled||!supported)return;const request=++generation.current;pending.current=true;setBusy(true);setMessage('Memeriksa izin dan data sensor orientasi…');
  const current=()=>live.current&&currentActive.current&&generation.current===request&&window.innerWidth/window.innerHeight>=1.75;
  try{
   const orientation=DeviceOrientationEvent as typeof DeviceOrientationEvent&{requestPermission?:()=>Promise<string>};
   if(orientation.requestPermission){const permission=await orientation.requestPermission();if(!current())return;if(permission!=='granted')throw Error('Izin sensor ditolak.');}
   if(!current())return;
   const seed=await new Promise<DeviceOrientationEvent>((resolve,reject)=>{
    const done=(result:DeviceOrientationEvent|Error)=>{clearTimeout(timer);window.removeEventListener('deviceorientation',sensor);cancel.current=()=>{};if(result instanceof Error)reject(result);else resolve(result);};
    const sensor=(event:DeviceOrientationEvent)=>{if(event.alpha!==null&&event.beta!==null&&event.gamma!==null&&[event.alpha,event.beta,event.gamma].every(Number.isFinite))done(event);};
    const timer=setTimeout(()=>done(Error('Sensor orientasi belum mengirim data.')),2500);
    cancel.current=()=>done(Error('Pratinjau dibatalkan.'));window.addEventListener('deviceorientation',sensor);
   });
   if(!current())return;
   orientationSeed=seed;
   useAppStore.getState().setPlatform('cardboard');useDeviceModeStore.getState().setDeviceMode('cardboard');resetSceneUIDwell();
   setMessage('Pratinjau stereo aktif. Sensor terdeteksi; kecocokan viewer dan kenyamanan belum divalidasi pada perangkat fisik.');
  }catch(error){if(current())setMessage(`${error instanceof Error?error.message:'Pratinjau belum tersedia.'} Tetap gunakan layar HP biasa.`);}
  finally{if(generation.current===request){pending.current=false;if(live.current)setBusy(false);}}
 };
 return {enabled,busy,supported,fallbackRevision,message:wide?message:'Putar HP ke landscape dengan bidang pandang yang cukup lebar untuk pratinjau stereo. Layar biasa tetap tersedia.',enter,exit};
}
