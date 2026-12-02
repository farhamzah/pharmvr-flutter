import {useEffect,useRef} from 'react';
import {useRd,rdCanInput,rdWorldActive} from './store';
type Graph={ctx:AudioContext;destination:MediaStreamAudioDestinationNode;gain:GainNode;motor:OscillatorNode;motorGain:GainNode};
/** Local quiet cues. Admission, pause, visibility and disposal remain authoritative. */
export function useRdAudio(){
 const graph=useRef<Graph|null>(null);
 useEffect(()=>{
  let disposed=false,pending=false,epoch=0;
  const audible=()=>!disposed&&rdCanInput()&&!useRd.getState().muted&&!useRd.getState().hudOpen;
  const sync=()=>{const g=graph.current;if(!g||g.ctx.state==='closed')return;const q=useRd.getState(),t=q.study.trials[q.study.candidate];const motor=audible()&&rdWorldActive()&&t?.run==='running';g.motorGain.gain.setTargetAtTime(motor?.22:0,g.ctx.currentTime,.08);if(!audible()){epoch++;if(g.ctx.state==='running')void g.ctx.suspend().catch(()=>{});}else if(motor&&g.ctx.state==='suspended')resume(g,()=>{});};
  const resume=(g:Graph,run:()=>void)=>{if(!audible()||g.ctx.state==='closed'||pending)return;const generation=epoch;pending=true;void g.ctx.resume().then(()=>{if(!disposed&&generation===epoch&&graph.current===g&&audible()&&g.ctx.state==='running'){sync();run();}else if(graph.current===g&&g.ctx.state==='running'){g.motorGain.gain.setValueAtTime(0,g.ctx.currentTime);void g.ctx.suspend().catch(()=>{});}}).catch(()=>{}).finally(()=>{pending=false;});};
  const play=(event:Event)=>{
   if(!audible())return;
   if(!graph.current){const ctx=new AudioContext(),destination=ctx.createMediaStreamDestination(),gain=ctx.createGain(),motor=ctx.createOscillator(),motorGain=ctx.createGain();gain.gain.value=.035;gain.connect(ctx.destination);gain.connect(destination);motor.type='triangle';motor.frequency.value=76;motorGain.gain.value=0;motor.connect(motorGain);motorGain.connect(gain);motor.start();graph.current={ctx,destination,gain,motor,motorGain};if(import.meta.env.DEV)(window as unknown as {rdAudio:unknown}).rdAudio=graph.current;}
   const g=graph.current,kind=(event as CustomEvent).detail;
   resume(g,()=>{const o=g.ctx.createOscillator(),env=g.ctx.createGain();o.frequency.setValueAtTime(kind==='error'?150:kind==='door'?230:710,g.ctx.currentTime);o.frequency.exponentialRampToValueAtTime(kind==='door'?95:kind==='error'?110:980,g.ctx.currentTime+.16);env.gain.setValueAtTime(.28,g.ctx.currentTime);env.gain.exponentialRampToValueAtTime(.001,g.ctx.currentTime+.22);o.connect(env);env.connect(g.gain);o.onended=()=>{o.disconnect();env.disconnect();};o.start();o.stop(g.ctx.currentTime+.23);});
  };
  const off=useRd.subscribe(sync);window.addEventListener('rd-audio',play);document.addEventListener('visibilitychange',sync);
  return()=>{disposed=true;epoch++;off();window.removeEventListener('rd-audio',play);document.removeEventListener('visibilitychange',sync);const g=graph.current;graph.current=null;if(!g)return;const debug=window as unknown as {rdAudio?:Graph};if(import.meta.env.DEV&&debug.rdAudio?.ctx===g.ctx)delete debug.rdAudio;if(g.ctx.state!=='closed')void g.ctx.close().catch(()=>{});};
 },[]);
}
