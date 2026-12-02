import {useEffect,useRef,useSyncExternalStore} from 'react';
import {startSession,stopSession} from '@react-three/xr';
import {BASIC_VR_OPTIONS,XRSessionLifecycle} from './XRSessionLifecycle';
import {resetSceneUIDwell} from './sceneInputScope';

export function useSceneXRSession(recover:()=>void){
 const latest=useRef(recover);latest.current=recover;
 const service=useRef<XRSessionLifecycle>();
 if(!service.current)service.current=new XRSessionLifecycle({secure:()=>window.isSecureContext,system:()=>navigator.xr,
  start:()=>startSession('immersive-vr',BASIC_VR_OPTIONS),stop:stopSession,recover:()=>{resetSceneUIDwell();latest.current();}});
 const machine=service.current;
 const state=useSyncExternalStore(machine.subscribe,machine.snapshot);
 useEffect(()=>{machine.mount();void machine.check();const check=()=>void machine.check();navigator.xr?.addEventListener('devicechange',check);return()=>{navigator.xr?.removeEventListener('devicechange',check);machine.dispose();};},[machine]);
 return {state,enter:machine.enter,exit:machine.exit,check:machine.check,presented:machine.presented,ended:machine.ended};
}
