import {useEffect,useRef,useState} from 'react';
/** Native document fullscreen, shared as one UI action rather than a second XR mode. */
export function useBrowserFullscreen(){
 const [active,setActive]=useState(()=>Boolean(document.fullscreenElement));
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const live=useRef(true),pending=useRef(false);
 const supported=typeof document.documentElement.requestFullscreen==='function'&&typeof document.exitFullscreen==='function'&&document.fullscreenEnabled!==false;
 useEffect(()=>{live.current=true;const sync=()=>{if(live.current)setActive(Boolean(document.fullscreenElement));};document.addEventListener('fullscreenchange',sync);return()=>{live.current=false;document.removeEventListener('fullscreenchange',sync);};},[]);
 const toggle=()=>{
  if(pending.current||!document.fullscreenElement&&!supported)return;
  pending.current=true;setBusy(true);setMessage('');
  const finish=()=>{pending.current=false;if(live.current){setBusy(false);setActive(Boolean(document.fullscreenElement));}};
  const failed=()=>{if(live.current)setMessage('Layar penuh belum dapat dibuka. Coba melalui browser langsung atau menu layar penuh browser.');};
  try{const request=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();void Promise.resolve(request).catch(failed).finally(finish);}catch{failed();finish();}
 };
 return {active,busy,supported,message,toggle};
}
