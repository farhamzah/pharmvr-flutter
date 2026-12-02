import {useRef} from 'react';
import {useFrame,type RenderCallback,type RootState} from '@react-three/fiber';
import {isPresentationPaused} from './presentationPause';
/** Only presentation time pauses. Renderer, headset tracking and the server clock stay live. */
export function usePresentationFrame(callback:RenderCallback,priority?:number){
  const time=useRef<{elapsed:number;delta:number;source:RootState|null;view:RootState|null}>({elapsed:0,delta:0,source:null,view:null});
  useFrame((state,delta,frame)=>{
    const current=time.current;current.source=state;
    if(!current.view){
      const clock=new Proxy(state.clock,{get(_target,key){
        if(key==='elapsedTime')return current.elapsed;
        if(key==='getElapsedTime')return()=>current.elapsed;
        if(key==='getDelta')return()=>current.delta;
        return Reflect.get(current.source!.clock,key);
      }});
      current.view=new Proxy(state,{get(_target,key){return key==='clock'?clock:Reflect.get(current.source!,key);}});
    }
    if(isPresentationPaused())return;
    current.delta=Math.min(delta,.1);current.elapsed+=current.delta;
    callback(current.view,current.delta,frame);
  },priority);
}
