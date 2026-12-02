import {create} from 'zustand';
import type {Area} from './layout';
import {createDraft,applyDraft,type CaseState,type Mode} from './caseDraft';
import {qaInteractionAllowed} from './hostBoundary';
import {hasRoomScenario,roomScenarios,type ReviewRoom} from './roomScenarios';
import {equipment,equipmentIn,initialEquipment,operateEquipment,type EquipmentId,type EquipmentState,type Operation} from './reviewEquipment';
export type {CaseState,Mode} from './caseDraft';
type PanelView='case'|'equipment'|'exercise';
type State={
 immersive:boolean;started:boolean;paused:boolean;activePanel:Area|null;area:Area;case:CaseState|null;
 busy:boolean;error:string;notice:string;help:boolean;muted:boolean;ready:boolean;mode:Mode;
 start:(mode:Mode)=>Promise<void>;readback:()=>Promise<void>;
 send:(type:string,data:Record<string,any>,expectedCaseId:string)=>Promise<boolean>;
 panelView:PanelView; equipment:EquipmentState; answers:Partial<Record<ReviewRoom,number>>;
 open:(area:Area,view?:PanelView)=>void; close:()=>void; show:(view:PanelView)=>void;
 answer:(room:ReviewRoom,choice:number)=>void;
 operate:(id:EquipmentId,action:Operation)=>void;
};
function stopPlayback(state:EquipmentState):EquipmentState {
 return state.recorder.playing?{...state,recorder:{...state.recorder,playing:false}}:state;
}
/** Explicit local case adapter. It makes no login, case, telemetry, step, score or finish requests. */
export const useQa=create<State>((set,get)=>({
 immersive:false,started:false,paused:true,activePanel:null,area:'foyer',case:null,busy:false,error:'',notice:'',help:false,muted:false,ready:false,mode:'Training',
 panelView:'case',equipment:initialEquipment(),answers:{},
 start:async mode=>{
  if(!qaInteractionAllowed()||get().started||get().busy||!get().ready)return;
  set({case:createDraft(mode),mode,started:true,paused:false,activePanel:null,panelView:'case',equipment:initialEquipment(),answers:{},help:false,error:'',notice:''});
 },
 readback:async()=>{
  if(!qaInteractionAllowed()||!get().case)return;
  set({notice:'Catatan tersedia selama latihan ini.'});
 },
 send:async(type,data,expectedCaseId)=>{
  const current=get();
  if(!qaInteractionAllowed()||!current.started||!current.case||current.case.local_case_id!==expectedCaseId||!current.activePanel||current.busy)return false;
  const outcome=applyDraft(current.case,type,data,current.activePanel);
  set({case:outcome.state,error:'',notice:outcome.accepted?'Bukti dicatat pada draf latihan.':current.mode==='Assessment'?'Respons latihan dicatat. Lengkapi kajian Anda.':outcome.state.feedback??'Kajian belum lengkap.'});
  return outcome.accepted;
 },
 open:(activePanel,view='case')=>{
  const current=get();if(!qaInteractionAllowed()||!current.started||!current.case||current.busy)return;
  const panelView=view==='equipment'&&!equipmentIn(activePanel)?'case':view;
  set({activePanel,panelView,paused:true,help:false,error:'',notice:''});
 },
 close:()=>set(current=>({activePanel:null,panelView:'case',paused:!current.started,equipment:stopPlayback(current.equipment),error:'',notice:''})),
 show:panelView=>{
  const current=get();
  if(!qaInteractionAllowed()||!current.activePanel||!hasRoomScenario(current.activePanel))return;
  if(panelView==='equipment'&&!equipmentIn(current.activePanel))return;
  set({panelView,equipment:panelView==='equipment'?current.equipment:stopPlayback(current.equipment),notice:''});
 },
 answer:(room,choice)=>{
  const current=get();
  if(!qaInteractionAllowed()||current.activePanel!==room||current.panelView!=='exercise'||!roomScenarios[room].choices[choice])return;
  if(current.mode==='Assessment'&&current.answers[room]!==undefined)return;
  set({answers:{...current.answers,[room]:choice}});
 },
 operate:(id,action)=>{
  const current=get();
  if(!qaInteractionAllowed()||!current.case||current.activePanel!==equipment[id].room||current.panelView!=='equipment')return;
  const next=operateEquipment(current.equipment,id,action);
  if(next!==current.equipment)set({equipment:next});
 },
}));
