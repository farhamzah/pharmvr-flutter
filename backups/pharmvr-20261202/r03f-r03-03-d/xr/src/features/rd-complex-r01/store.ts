import {create} from 'zustand';
import {newStudy,reduceStudy,viraAnswer,type Command,type Mode,type Study} from './model';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import {rooms} from './layout';
import {atReceivingBench,samples,type SampleStatus} from './facilityPlan';
export type Panel=null|'welcome'|'map'|'station'|'vira'|'journal'|'receiving'|'wave3'|'machine-explorer'|'wave5-station'|'wave6-activity'|'wave6-review'|'wave7-machine'|'wave8-assessment'|'wet-transfer'|'wet-study'|'particle'|'tablet-dev'|'capsule'|'coating'|'engineering'|'pilot-project'|'precision-balance'|'analytical-lab'|'development-d'|'stability-e'|'rd-equipment-parts';
type Receiving={selected:0|1|null;status:[SampleStatus,SampleStatus]};
const initialReceiving=():Receiving=>({selected:null,status:['awaiting','awaiting']});
let admission:()=>boolean=()=>false;
export const rdAdmitted=()=>admission();
export const rdCanInput=()=>rdAdmitted()&&!isPresentationPaused()&&!document.hidden&&!useRd.getState().paused;
export const rdWorldActive=()=>{const q=useRd.getState();return rdCanInput()&&q.started&&!q.hudOpen&&!q.panel;};
/** A local preview or the existing guarded host owns admission; the leaf grants none. */
export function bindRdAdmission(check:()=>boolean){admission=check;return()=>{if(admission===check){admission=()=>false;useRd.getState().reset();}};}
type State={study:Study;freePreview?:boolean;releaseLearning?:boolean;freePilotRunning?:boolean;localPilotMotion?:{machine:number;running:boolean;visualSpeed:number};localPilotEvidence?:{label:string;received:boolean;hold:boolean};started:boolean;paused:boolean;hudOpen:boolean;panel:Panel;area:string;cue:string;ready:boolean;muted:boolean;pose:{x:number;z:number;yaw:number};dispatch:(c:Command)=>void;start:(mode:Mode)=>void;open:(p:Panel)=>void;reset:()=>void;
 receivingEnabled:boolean;receiving:Receiving;receivingAction:(action:'scan'|'verify'|'distribute',sample?:0|1)=>void};
const releasePanels=new Set<Panel>(['wave3','machine-explorer','wave5-station','wave6-activity','wave7-machine','wet-transfer','wet-study','particle','tablet-dev','capsule','coating','engineering','pilot-project','precision-balance','analytical-lab','development-d','stability-e','rd-equipment-parts']);
export const useRd=create<State>((set,get)=>({study:newStudy('Training'),started:false,paused:false,hudOpen:false,panel:'welcome',area:'reception',cue:'Dekati workstation',ready:false,muted:false,pose:{x:0,z:8,yaw:0},
 receivingEnabled:false,receiving:initialReceiving(),
 receivingAction:(action,sample)=>{
  const q=get();
  if(!q.receivingEnabled||q.panel!=='receiving'||q.hudOpen||!rdCanInput()||!atReceivingBench(q.pose))return;
  const {selected,status}=q.receiving;
  if(action==='scan'){
   if(sample!==undefined)set({receiving:{selected:sample,status}});
   return;
  }
  if(selected===null)return;
  const next:[SampleStatus,SampleStatus]=[...status];
  if(action==='verify'&&status[selected]==='awaiting'){
   const record=samples[selected];
   next[selected]=record.lot===record.coaLot?'matched':'hold';
  } else if(action==='distribute'&&status[selected]==='matched'){
   next[selected]='distributed';
  } else return;
  set({receiving:{selected,status:next}});
 },
 dispatch:c=>{const q=get();if(!rdCanInput()||q.hudOpen||!q.started||q.freePreview)return;
  if(c.type!=='help'){const room=rooms.find(r=>r.id===q.area),z=room?.id==='review'?-31:(room?.z??0)-2.7;if(!room||!room.step.includes(q.study.step)||Math.hypot(q.pose.x-room.x,q.pose.z-z)>3.8)return;}
  const s=reduceStudy(q.study,c);s.feedback=viraAnswer(s);set({study:s});window.dispatchEvent(new CustomEvent('rd-audio',{detail:s.notice?'error':'action'}));},
 start:mode=>{if(!rdCanInput()||get().paused||get().freePreview)return;set({study:newStudy(mode),started:true,paused:false,panel:null});},
 open:panel=>{const q=get();if(q.freePreview&&panel!==null&&panel!=='map'&&panel!=='vira'&&!(q.releaseLearning&&releasePanels.has(panel)))return;if(panel!==null&&(!rdCanInput()||q.paused))return;if(panel==='receiving'&&(!q.receivingEnabled||!atReceivingBench(q.pose)))return;clearInput();set({panel});},
 reset:()=>set({freePreview:false,releaseLearning:false,freePilotRunning:false,localPilotMotion:undefined,localPilotEvidence:undefined,study:newStudy('Training'),started:false,paused:false,hudOpen:false,panel:'welcome',area:'reception',cue:'Dekati workstation',ready:false,muted:false,pose:{x:0,z:8,yaw:0},receivingEnabled:false,receiving:initialReceiving()})}));
export function clearInput(){window.dispatchEvent(new Event('blur'));}
