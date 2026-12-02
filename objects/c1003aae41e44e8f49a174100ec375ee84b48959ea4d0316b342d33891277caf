import {createContext,useContext,useEffect,useRef,useSyncExternalStore,type ReactNode} from 'react';
import {useSceneXRSession} from './useSceneXRSession';
import {useCardboardPreview} from './useCardboardPreview';
import type {PresentationControlsValue} from '../../features/player-resume-r01/PresentationControls';

function useDeviceOwner(active:boolean,controls?:PresentationControlsValue,presentationError=''){
 const latest=useRef({active,controls});latest.current={active,controls};
 const session=useSceneXRSession(()=>{if(latest.current.active&&latest.current.controls)latest.current.controls.pause();else window.dispatchEvent(new Event('blur'));});
 const stereo=useCardboardPreview(active);
 const fullscreen=useSyncExternalStore(listener=>{document.addEventListener('fullscreenchange',listener);return()=>document.removeEventListener('fullscreenchange',listener);},()=>Boolean(document.fullscreenElement),()=>false);
 // The retained display-mode script is the sole fullscreen action owner.
 const androidChrome=/Android/i.test(navigator.userAgent)&&/Chrome\//i.test(navigator.userAgent)&&!/(EdgA|OPR|SamsungBrowser)\//i.test(navigator.userAgent);
 useEffect(()=>{if(!active)return;document.body.dataset.phvrHud='shared';return()=>{delete document.body.dataset.phvrHud;};},[active]);
 return {active,controls,presentationError,session,stereo,androidChrome,fullscreen};
}
type Devices=ReturnType<typeof useDeviceOwner>;
const Context=createContext<Devices|null>(null);
export const useSceneDevices=()=>useContext(Context);
export function SceneDeviceProvider({active,controls,error,children}:{active:boolean;controls?:PresentationControlsValue;error?:string;children:ReactNode}){
 const devices=useDeviceOwner(active,controls,error);return <Context.Provider value={devices}>{children}</Context.Provider>;
}
/** Standalone local scene previews reuse the same owner; the shared App supplies it once. */
export function SceneDeviceBoundary({active,controls,children}:{active:boolean;controls?:PresentationControlsValue;children:ReactNode}){
 const inherited=useSceneDevices();return inherited?<>{children}</>:<SceneDeviceProvider active={active} controls={controls}>{children}</SceneDeviceProvider>;
}
export function useRequiredSceneDevices(){const value=useSceneDevices();if(!value)throw Error('SceneDeviceBoundary is required');return value;}
export function sceneDeviceStatus(devices:Devices){
 const state=devices.session.state;
 return {phase:state.phase,label:({checking:'Memeriksa VR',ready:'VR siap',starting:'Memulai VR',active:'VR aktif',unsupported:'VR tidak tersedia',failed:'VR gagal'} as const)[state.phase],detail:state.message};
}
