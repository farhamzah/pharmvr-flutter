import {createContext,useCallback,useContext,useState,type ReactNode} from 'react';
import type {PilotState} from '../rd-p1-local/api';
import type {GalleryRun,MachineCommand} from '../learning-gallery-r01/galleryEquipment';
import {galleryRun} from '../learning-gallery-r01/galleryEquipment';
import {advanceGranulation,allowsGranulation,updateGranulation,supportsGranulationLoad} from '../learning-gallery-r01/granulationPractice';
import {rdCanInput,useRd} from '../rd-complex-r01/store';

export type WetSource={lot:string; kg:number; origin:'training'|'practice'|'assessment'; trialId?:string};
export type DryingCondition='wet'|'partial'|'after';
type ProcessReading={reading:number;target:number};
export type DryingSample=ProcessReading & {id:string;lot:string;kind:DryingCondition;actionIndex:number};
type DryBatch={source:WetSource;run:GalleryRun;sample:string|null;actions:string[];samples:DryingSample[];
  stoppedAt:ProcessReading|null;finishedAt:ProcessReading|null};
export type StudyRole='work'|'retain';
export type StudyVial={id:string;tray:StudyRole|null};
export type LotStudy={lot:string;kg:number;question:string;note:string;work:StudyVial|null;retain:StudyVial|null};
type Transfer={source:WetSource|null;batch:DryBatch|null;archive:DryingSample[]};
type WetBay=Transfer & {
  wetSample:string|null; held:boolean; publish:(source:WetSource)=>void; receive:()=>void;
  command:(id:MachineCommand)=>void; advance:(seconds:number)=>void;
  captureCondition:(kind:'wet'|'partial')=>void;
  study:LotStudy|null; studies:LotStudy[]; plannedQuestion:string; planQuestion:(text:string)=>void;
  recordQuestion:(text:string)=>void; takeAliquot:(role:StudyRole)=>void;
  placeAliquot:(role:StudyRole)=>void; recordNote:(text:string)=>void;
};
const WetContext=createContext<WetBay|null>(null);
export const useWetBayOptional=()=>useContext(WetContext);
export const localWetCharge=(origin:'training'|'practice',kg:number):WetSource=>({
  lot:'SIM-HSG-'+crypto.randomUUID().slice(0,8).toUpperCase(),kg,origin,
});
function inScope(source:WetSource,trial?:PilotState|null) {
  return source.origin==='assessment'
    ? Boolean(trial&&trial.id===source.trialId&&source.lot===trial.lot_id)
    : !trial;
}
export function canCaptureCondition(batch:DryBatch|null,kind:'wet'|'partial'){
  const g=batch?.run.granulation;
  if(!batch||!g||!batch.run.sample||batch.run.running)return false;
  if(kind==='wet')return g.phase==='loaded'&&!batch.actions.includes('start')&&!batch.samples.some(s=>s.kind==='wet');
  const stop=batch.actions.lastIndexOf('stop');
  return g.phase==='drying'&&Boolean(batch.stoppedAt)&&stop>batch.actions.lastIndexOf('start')&&
    !batch.samples.some(s=>s.kind==='partial'&&s.actionIndex===stop);
}
function readProcess(run:GalleryRun):ProcessReading{
  return {reading:run.granulation!.moisture,target:run.granulation!.settings[2]};
}
function dryingSample(batch:DryBatch,kind:DryingCondition,id:string,actionIndex:number,data:ProcessReading):DryingSample{
  return {id,lot:batch.source.lot,kind,actionIndex,...data};
}
export function WetBayProvider({children,trial}:{children:ReactNode;trial?:PilotState|null}){
  const [session,setSession]=useState<Transfer>({source:null,batch:null,archive:[]});
  const [studies,setStudies]=useState<LotStudy[]>([]);
  const [plannedQuestion,setPlannedQuestion]=useState('');
  const source=session.source;
  const study=studies.find(s=>s.lot===source?.lot)??null;
  const canPlan=()=>!trial&&rdCanInput()&&useRd.getState().panel==='wet-study';
  const atStudy=()=>Boolean(canPlan()&&source&&source.origin!=='assessment');
  function planQuestion(text:string){
    const question=text.trim().slice(0,240);
    if(canPlan()&&question)setPlannedQuestion(question);
  }
  function recordQuestion(text:string){
    const question=text.trim().slice(0,240);
    if(!atStudy()||!source||!question)return;
    setStudies(rows=>{
      if(rows.some(s=>s.lot===source.lot))return rows;
      return [...rows,{lot:source.lot,kg:source.kg,question,note:'',work:null,retain:null}];
    });
    setPlannedQuestion('');
  }
  function takeAliquot(role:StudyRole){
    if(!atStudy()||!source)return;
    const vial:StudyVial={id:(role==='work'?'SIM-WORK-':'SIM-RETAIN-')+crypto.randomUUID().slice(0,8).toUpperCase(),tray:null};
    setStudies(rows=>rows.map(s=>s.lot===source.lot&&!s[role]?{...s,[role]:vial}:s));
  }
  function placeAliquot(role:StudyRole){
    if(!atStudy()||!source)return;
    setStudies(rows=>rows.map(s=>{
      const vial=s[role];
      return s.lot===source.lot&&vial&&!vial.tray?{...s,[role]:{...vial,tray:role}}:s;
    }));
  }
  function recordNote(text:string){
    const note=text.trim().slice(0,360);
    if(!atStudy()||!source||!note)return;
    setStudies(rows=>rows.map(s=>s.lot===source.lot&&s.work?.tray&&s.retain?.tray?{...s,note}:s));
  }
  const publish=useCallback((source:WetSource)=>{
    if(!inScope(source,trial)||!Number.isFinite(source.kg)||source.kg<=0)return;
    setSession(s=>s.source?.lot===source.lot?s:{...s,source});
  },[trial]);
  const blocked=Boolean(trial?.hold);
  function receive(){
    if(!rdCanInput()||blocked)return;
    setSession(s=>{
      const src=s.source;
      if(!src||!inScope(src,trial)||!supportsGranulationLoad(src.kg)||s.batch?.source.lot===src.lot||
        (s.batch&&!s.batch.sample))return s;
      const run=galleryRun('granulation','fbd');
      run.granulation={...run.granulation!,loadKg:src.kg};
      const archive=s.batch?[...s.archive,...s.batch.samples]:s.archive;
      return {...s,archive,batch:{source:src,run,sample:null,actions:['receive'],samples:[],stoppedAt:null,finishedAt:null}};
    });
  }
  function captureCondition(kind:'wet'|'partial'){
    if(!rdCanInput()||blocked||useRd.getState().panel!=='wet-transfer')return;
    const id=(kind==='wet'?'SIM-WET-':'SIM-PART-')+crypto.randomUUID().slice(0,8).toUpperCase();
    setSession(s=>{
      const b=s.batch;
      if(!b||!inScope(b.source,trial)||!canCaptureCondition(b,kind))return s;
      const actionIndex=b.actions.lastIndexOf(kind==='wet'?'load':'stop');
      const data=kind==='wet'?readProcess(b.run):b.stoppedAt;
      if(!data)return s;
      return {...s,batch:{...b,samples:[...b.samples,dryingSample(b,kind,id,actionIndex,data)]}};
    });
  }
  function command(id:MachineCommand){
    if(!rdCanInput()||blocked)return;
    const sample=id==='gran-collect'?'SIM-DRY-'+crypto.randomUUID().slice(0,8).toUpperCase():null;
    setSession(s=>{
      const b=s.batch;
      if(!b||!inScope(b.source,trial)||b.sample||!allowsGranulation(b.run,id))return s;
      const next=updateGranulation(b.run,id);
      if(next===b.run)return s;
      const samples=sample&&b.finishedAt?[...b.samples,dryingSample(b,'after',sample,b.actions.length,b.finishedAt)]:b.samples;
      const progress=b.run.granulation!.progress;
      const stoppedAt=id==='start'?null:id==='stop'&&progress>0&&progress<1?readProcess(b.run):b.stoppedAt;
      return {...s,batch:{...b,run:next,sample:sample??b.sample,actions:[...b.actions,id],samples,stoppedAt}};
    });
  }
  function advance(seconds:number){
    if(!rdCanInput()||blocked||seconds<=0)return;
    setSession(s=>{
      const b=s.batch;
      if(!b||!inScope(b.source,trial)||!b.run.running)return s;
      const next=advanceGranulation(b.run,seconds);
      if(next===b.run)return s;
      const finishedAt=next.granulation?.phase==='finished'?readProcess(next):b.finishedAt;
      return {...s,batch:{...b,run:next,finishedAt}};
    });
  }
  return <WetContext.Provider value={{...session,wetSample:trial?.sample_id??null,held:blocked,publish,receive,command,advance,captureCondition,
    study,studies,plannedQuestion,planQuestion,recordQuestion,takeAliquot,placeAliquot,recordNote}}>
    {children}
  </WetContext.Provider>;
}
