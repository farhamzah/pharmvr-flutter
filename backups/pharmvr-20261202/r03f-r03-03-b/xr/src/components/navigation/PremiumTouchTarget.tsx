import {useEffect,useRef,useState,type ReactNode} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import UnifiedInteractable from './UnifiedInteractable';

type Contact={id:number;x:number;y:number;moved:boolean};
/** Shared selection metadata, with one pointer owning a touch until its valid release. */
export default function JourneyTouchTarget({id,label,children,onSelect,disabled=false,canActivate,ui=false}: {
  id:string;label:string;children:ReactNode;onSelect:()=>void;disabled?:boolean;canActivate?:()=>boolean;ui?:boolean;
}){
  const latest=useRef({disabled,canActivate,onSelect});latest.current={disabled,canActivate,onSelect};
  const contact=useRef<Contact>(),lastTouch=useRef(-Infinity),[enabled,setEnabled]=useState(!disabled);
  useEffect(()=>{
    const clear=(event:PointerEvent)=>{if(contact.current?.id===event.pointerId)contact.current=undefined;};
    window.addEventListener('lostpointercapture',clear);window.addEventListener('pointercancel',clear);
    return()=>{contact.current=undefined;window.removeEventListener('lostpointercapture',clear);window.removeEventListener('pointercancel',clear);};
  },[]);
  const permitted=()=>!latest.current.disabled&&(latest.current.canActivate?.()??true);
  useFrame(()=>{const next=permitted();if(next!==enabled)setEnabled(next);if(!next)contact.current=undefined;});
  const select=()=>{if(permitted())latest.current.onSelect();};
  const cancel=(event:ThreeEvent<PointerEvent>)=>{if(contact.current?.id===event.pointerId)contact.current=undefined;};
  return <UnifiedInteractable id={id} label={label} disabled={!enabled} onSelect={select} ui={ui}>
    <group onPointerDown={event=>{
      if(event.pointerType==='mouse'){lastTouch.current=-Infinity;return;}
      event.stopPropagation();if(contact.current||!permitted())return;
      lastTouch.current=performance.now();contact.current={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
      (event.target as unknown as Element).setPointerCapture(event.pointerId);
    }} onPointerMove={event=>{
      const held=contact.current;if(held?.id===event.pointerId&&Math.hypot(event.clientX-held.x,event.clientY-held.y)>12)held.moved=true;
    }} onPointerCancel={cancel} onPointerUp={event=>{
      const held=contact.current;if(held?.id!==event.pointerId)return;
      event.stopPropagation();contact.current=undefined;lastTouch.current=performance.now();
      if(!held.moved&&Math.hypot(event.clientX-held.x,event.clientY-held.y)<=12)select();
      const target=event.target as unknown as Element;if(target.hasPointerCapture(event.pointerId))target.releasePointerCapture(event.pointerId);
    }} onClick={event=>{
      const native=event.nativeEvent as MouseEvent&{pointerType?:string;sourceCapabilities?:{firesTouchEvents?:boolean}};
      if(native.pointerType==='touch'||native.pointerType==='pen'||native.sourceCapabilities?.firesTouchEvents
        ||(native.detail!==0&&performance.now()-lastTouch.current<1000))event.stopPropagation();
    }}>{children}</group>
  </UnifiedInteractable>;
}
