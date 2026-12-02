import {useCallback,useEffect,useLayoutEffect,useRef} from 'react';
/** Carries only physically held input across this Gallery mount; never synthesizes events. */
export function useGalleryEntryIntent(active:boolean,blocked=false){
 const physical=useRef(new Set<string>()),pointer=useRef<{id:number;x:number;y:number;dx:number;dy:number;owner:HTMLCanvasElement|null}|null>(null);
 const blocking=useRef(blocked);blocking.current=blocked;
 const entry=useRef<{keys:Set<string>;pointer:number|null}>({keys:new Set(),pointer:null}),prior=useRef(false);
 const clear=useCallback(()=>{const p=pointer.current;physical.current.clear();pointer.current=null;entry.current={keys:new Set(),pointer:null};if(p?.owner?.hasPointerCapture(p.id))p.owner.releasePointerCapture(p.id);},[]);
 if(active&&!prior.current)entry.current={keys:new Set(physical.current),pointer:pointer.current?.id??null};
 if(!active)entry.current={keys:new Set(),pointer:null};
 if(blocked)entry.current={keys:new Set(),pointer:null};
 prior.current=active;
 useLayoutEffect(()=>{
  if(!active||blocked){clear();return;}
  const p=pointer.current;
  if(!p||entry.current.pointer!==p.id)return;
  // Transfer a live pointer's capture to the persistent Canvas before its old joystick leaves.
  const canvas=document.querySelector('canvas');
  try{if(!canvas)throw Error('No Canvas');canvas.setPointerCapture(p.id);p.owner=canvas;}
  catch{clear();}
 },[active,blocked,clear]);
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{if(e.repeat||blocking.current||!['w','a','s','d'].includes(e.key.toLowerCase())||(e.target as Element)?.closest?.('input,textarea,select,button,[contenteditable=true]'))return;physical.current.add(e.key.toLowerCase());};
  const up=(e:KeyboardEvent)=>{physical.current.delete(e.key.toLowerCase());entry.current.keys.delete(e.key.toLowerCase());};
  const pointerDown=(e:PointerEvent)=>{if(blocking.current||!(e.target as Element)?.closest?.('.arrival-joystick'))return;pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,owner:null};};
  const pointerMove=(e:PointerEvent)=>{const p=pointer.current;if(p?.id===e.pointerId){p.dx=(e.clientX-p.x)/36;p.dy=(e.clientY-p.y)/36;}};
  const pointerUp=(e:PointerEvent)=>{if(pointer.current?.id===e.pointerId)clear();};
  const lost=(e:PointerEvent)=>{const p=pointer.current;if(p?.id===e.pointerId&&(!p.owner||e.target===p.owner||!p.owner.hasPointerCapture(p.id)))clear();};
  const visible=()=>{if(document.hidden)clear();};
  document.addEventListener('keydown',down,true);document.addEventListener('keyup',up,true);
  document.addEventListener('pointerdown',pointerDown,true);document.addEventListener('pointermove',pointerMove,true);document.addEventListener('pointerup',pointerUp,true);document.addEventListener('pointercancel',pointerUp,true);document.addEventListener('lostpointercapture',lost,true);
  window.addEventListener('blur',clear);document.addEventListener('visibilitychange',visible);
  return()=>{clear();document.removeEventListener('keydown',down,true);document.removeEventListener('keyup',up,true);document.removeEventListener('pointerdown',pointerDown,true);document.removeEventListener('pointermove',pointerMove,true);document.removeEventListener('pointerup',pointerUp,true);document.removeEventListener('pointercancel',pointerUp,true);document.removeEventListener('lostpointercapture',lost,true);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',visible);};
 },[clear]);
 return useCallback(()=>{
  if(!prior.current||blocking.current)return {x:0,z:0};
  const held=entry.current.keys,p=pointer.current;
  if(p&&p.id===entry.current.pointer){const length=Math.max(1,Math.hypot(p.dx,p.dy));return {x:p.dx/length,z:p.dy/length};}
  return {x:Number(held.has('d'))-Number(held.has('a')),z:Number(held.has('s'))-Number(held.has('w'))};
 },[]);
}
