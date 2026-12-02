import {Component,Suspense,lazy,useCallback,useEffect,useLayoutEffect,useMemo,useState,type ReactNode,type ComponentType,type LazyExoticComponent} from 'react';
import {useGLTF} from '@react-three/drei';
import {Interactive} from '@react-three/xr';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {heroAssetUrl} from '../../components/tabletting/hero/HeroAsset';
import {Bay} from './Architecture';
import {Machine} from './Machines';
import {ALL_EXHIBITS,type Exhibit,type ExhibitId} from './content';
import {isLabId} from './labContent';
import {GalleryMixingDisplay} from './GalleryMixingDisplay';
import {FormulationDisplay} from './FormulationDisplay';
import {isFormulationId,type FormulationId} from './formulation';
import type {FormulationLifecycleProps} from './FormulationHardware';
import {isMixingKind,type MixingReadings} from './galleryMixing';

import {nearbyGalleryModels,type GalleryRun,type GalleryMachineControls} from './galleryEquipment';
import type {TabletPressPartStageProps} from './TabletPressPartStage';
import {tabletPressMount,type TabletPressInspection} from './tabletPressParts';
import tabletPressPartsUrl from './media/tablet-press-parts.glb?url';
const formulationModels={
 capsule:lazy(()=>import('./CapsulePracticeModel')),
 syrup:lazy(()=>import('./SyrupPracticeModel')),
 vacuum:lazy(()=>import('./VacuumPracticeModel')),
} satisfies Record<FormulationId,LazyExoticComponent<ComponentType<FormulationLifecycleProps>>>;
const GalleryFinalMixingMachine=lazy(()=>import('./GalleryFinalMixingMachine'));
function Status({title,failed=false,retry}:{title:string;failed?:boolean;retry?:()=>void}){
 const sign=<group position={[0,1.6,0]} name={failed?'LGTC.Model-load-error':'LGTC.Model-loading'}>
  <CanvasSign text={failed?'ALAT BELUM TERMUAT':'MENYIAPKAN ALAT'} sub={failed?'Pilih untuk mencoba lagi':title} width={2.7} height={.45} position={[0,0,0]} bg="#174b61"/>
 </group>;
 return failed?<Interactive onSelect={retry}><group onClick={e=>{e.stopPropagation();retry?.();}}>{sign}</group></Interactive>:sign;
}
class ModelBoundary extends Component<{children:ReactNode;title:string;failed:()=>void;retry:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return{failed:true};}
 componentDidCatch(){this.props.failed();}
 render(){return this.state.failed?<Status title={this.props.title} failed retry={this.props.retry}/>:this.props.children;}
}
function ReadyModel({id,run,active,detail,ready,left,onOperate,pressInspection,onPressPart,pressView}:{
 id:ExhibitId;run?:GalleryRun;active:boolean;detail:boolean;ready:(id:ExhibitId)=>void;left:(id:ExhibitId)=>void;
 onOperate:GalleryMachineControls;pressInspection?:TabletPressInspection;pressView?:TabletPressPartStageProps['view'];onPressPart?:(part:TabletPressInspection)=>void;
}){
 useLayoutEffect(()=>{ready(id);return()=>left(id);},[id,ready,left]);
 return <group name={'LGTC.Ready.'+id} position={id==='tabletting'?tabletPressMount.position:[0,.22,-.25]} scale={id==='tabletting'?tabletPressMount.benchScale:.8}>
  <Machine id={id} run={run} active={active} detail={detail} onOperate={onOperate} pressInspection={pressInspection} pressView={pressView} onPressPart={onPressPart}/>
 </group>;
}
function FormulationMachine({id,run,active,onReady,onOperate}:{id:FormulationId;run:GalleryRun;active:boolean;onReady:(id:ExhibitId,ready:boolean)=>void;onOperate:GalleryMachineControls}){
 const ready=useCallback((value:boolean)=>onReady(id,value),[id,onReady]);
 const Model=formulationModels[id];
 return <Model id={id} run={run} active={active} onReady={ready} onOperate={onOperate}/>;
}
type Props={position:{x:number;z:number};near:ExhibitId|undefined;focused?:ExhibitId;run:GalleryRun|null;active:boolean;detail:ExhibitId|null;kiosk:(e:Exhibit)=>ReactNode;onReady:(id:ExhibitId,ready:boolean)=>void;onOperate:GalleryMachineControls;onMixingReadings:(reading:MixingReadings)=>void;openFormulation:(e:Exhibit)=>void;closeFormulation:()=>void;pressInspection?:TabletPressInspection;pressView?:TabletPressPartStageProps['view'];onPressPart?:(part:TabletPressInspection)=>void};
/** Open the closest bays first and limit the complete models on screen. */
export default function ExhibitStream({position,near,focused,run,active,detail,kiosk,onReady,onOperate,onMixingReadings,openFormulation,closeFormulation,pressInspection,onPressPart,pressView}:Props){
 const [loaded,setLoaded]=useState<Set<ExhibitId>>(()=>new Set()),[pending,setPending]=useState<ExhibitId|null>(null);
 const [failed,setFailed]=useState<Set<ExhibitId>>(()=>new Set()),[attempts,setAttempts]=useState<Partial<Record<ExhibitId,number>>>({});
 const laboratory=position.x>8.2,production=position.x<15.6&&position.x>-14.2&&position.z>-23;
 const closest=useMemo<ExhibitId[]>(()=>nearbyGalleryModels(position,focused??near).filter(id=>id!=='mixing'),[position.x,position.z,focused,near]);
 const mixingRun=run?.id==='mixing'&&isMixingKind(run.device)?run:null;
 const mixingReady=useCallback((value:boolean)=>onReady('mixing',value),[onReady]);
 const currentPending=pending&&closest.includes(pending)?pending:null;
 const next=closest.find(id=>!loaded.has(id)&&!failed.has(id));
 useEffect(()=>{
  if(!next||currentPending===next)return;
  if(next===near||next===focused){setPending(next);return;}
  if(currentPending)return;
  // Allow a movement frame before mounting the next detailed model.
  if('requestIdleCallback'in window){
   const task=window.requestIdleCallback(()=>setPending(next),{timeout:200});
   return()=>window.cancelIdleCallback(task);
  }
  const task=setTimeout(()=>setPending(next),60);return()=>clearTimeout(task);
 },[currentPending,next,near,focused]);
 const ready=useCallback((id:ExhibitId)=>{
  setLoaded(current=>current.has(id)?current:new Set(current).add(id));
  setPending(current=>current===id?null:current);
  onReady(id,true);
 },[onReady]);
 const left=useCallback((id:ExhibitId)=>onReady(id,false),[onReady]);
 const failure=(id:ExhibitId)=>{
  setLoaded(current=>{const next=new Set(current);next.delete(id);return next;});
  setFailed(current=>new Set(current).add(id));
  setPending(current=>current===id?null:current);
  onReady(id,false);
 };
 const retry=(id:ExhibitId)=>{
  const urls=id==='tabletting'?[heroAssetUrl('press-body.glb'),heroAssetUrl('turret.glb'),tabletPressPartsUrl]:[];
  urls.forEach(url=>useGLTF.clear(url));setAttempts(current=>({...current,[id]:(current[id]??0)+1}));setFailed(current=>{const next=new Set(current);next.delete(id);return next;});
 };
 return <>{ALL_EXHIBITS.map(e=>{
  const formulation=isFormulationId(e.id)?e.id:undefined;
  const visible=formulation?position.x<-12.2:isLabId(e.id)?laboratory:production,mounted=visible&&closest.includes(e.id)&&(loaded.has(e.id)||currentPending===e.id||failed.has(e.id));
  return <group key={e.id} position={e.position} rotation={[0,e.yaw,0]} visible={visible} name={'LGTC.Exhibit.'+e.id}>
   <Bay number={e.number} title={e.title} sub={e.machine}>
    {e.id==='mixing'&&visible&&Math.hypot(position.x-e.position[0],position.z-e.position[2])<9.5&&
     <group position={[0,.22,-.25]} scale={.92}>
      {mixingRun&&isMixingKind(mixingRun.device)?
       <ModelBoundary key={mixingRun.device} title={e.title} failed={()=>mixingReady(false)} retry={()=>onOperate('mixing','mixing-overview')}>
        <Suspense fallback={<Status title="Memuat model latihan"/>}>
         <GalleryFinalMixingMachine kind={mixingRun.device} state={mixingRun} onOperate={onOperate} active={active} onReady={mixingReady} onReadings={onMixingReadings}/>
        </Suspense>
       </ModelBoundary>:
       <GalleryMixingDisplay active={active&&run?.id!=='mixing'} onOperate={onOperate}/>}
     </group>}
    {mounted?<ModelBoundary key={e.id+':'+(attempts[e.id]??0)} title={e.title} failed={()=>failure(e.id)} retry={()=>retry(e.id)}>
     <Suspense fallback={<Status title={e.title}/>}>
      <ReadyModel id={e.id} run={run?.id===e.id?run:undefined} active={active&&visible} detail={detail===e.id} ready={ready} left={left} onOperate={onOperate}
       pressInspection={e.id==='tabletting'?pressInspection:undefined} pressView={e.id==='tabletting'?pressView:undefined} onPressPart={e.id==='tabletting'?onPressPart:undefined}/>
     </Suspense>
    </ModelBoundary>:null}
    {formulation&&visible&&(run?.id===formulation&&focused===formulation?
     <group position={[0,.23,-.11]}>
      <ModelBoundary title={e.title} failed={()=>onReady(formulation,false)} retry={closeFormulation}>
       <Suspense fallback={<Status title="Memuat mesin latihan"/>}>
        <FormulationMachine id={formulation} run={run} active={active} onOperate={onOperate} onReady={onReady}/>
       </Suspense>
      </ModelBoundary>
     </group>:
     <FormulationDisplay id={formulation} active={active&&!focused} open={()=>openFormulation(e)}/>)}
    {e.id!=='mixing'&&e.id!=='granulation'&&!formulation&&!(e.id==='tabletting'&&pressInspection)&&kiosk(e)}
    {near===e.id&&<mesh position={[0,.243,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.63,1.68,64]}/><meshBasicMaterial color="#65e6f1" toneMapped={false}/></mesh>}
   </Bay>
  </group>;
 })}</>;
}
