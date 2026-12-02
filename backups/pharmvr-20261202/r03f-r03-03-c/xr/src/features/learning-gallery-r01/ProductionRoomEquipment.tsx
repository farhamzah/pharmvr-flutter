import {useMemo} from 'react';
import {RoomEquipmentPreview,inertEquipmentState} from '../../components/production-kit/roomEquipmentPreview';
import {GalleryWeighingBench} from './GalleryWeighingBench';
import {GalleryGranulationStation} from './GalleryGranulationStation';
import {GalleryCoatingMachine} from './GalleryCoatingMachine';
import {GalleryPrimaryMachines} from './GalleryPrimaryMachines';
import {GalleryPackagingLine} from './GalleryPackagingLine';
import {useCoatingStore} from '../../stores/useCoatingStore';
import {useBlisterStore} from '../../stores/useBlisterStore';
import {useSecondaryPackingStore} from '../../stores/useSecondaryPackingStore';
import type { GalleryRun,GalleryMachineControls,MachineCommand } from './galleryEquipment';



/** Models and motion come from the production-room components. This projection owns only exhibit values. */
export default function ProductionRoomEquipment({state,active,onOperate}:{state:GalleryRun;active:boolean;onOperate?:GalleryMachineControls}){
 const visual=useMemo(()=>({...state,running:state.running&&active}),[state,active]);
 const stores=useMemo(()=>{
  const values=new Map<object,unknown>(),going=visual.running,ready=visual.powered,guard=visual.guardClosed;
  const command=(id:MachineCommand)=>()=>{if(active)onOperate?.(visual.id,id);};
  const start=command('start'),stop=command('stop');
  switch(visual.id){
   case 'coating': {
    const phase=visual.practice?.phase;
    const coating=going&&phase==='coating';
    const warming=going&&(phase==='warming'||phase==='ready'),drying=going&&phase==='drying';
    values.set(useCoatingStore,inertEquipmentState(useCoatingStore,{
     status:coating?'RUNNING':drying?'DRYING':warming?'PREHEATING':ready?'READY':'OFF',
     panRotation:going,sprayActive:coating,preheatActive:warming,dryingActive:drying,
     step:phase==='collected'?'completed':phase==='done'?'qc_sampling':coating?'coating_process':drying?'drying':warming?'preheating':'room_status_check',
     startAll:ready?start:command('power'),stopAll:going?stop:ready?command('power'):()=>{},reset:command('practice-reset'),
    }));break;
   }
   case 'blister': {
    const initial=useBlisterStore.getInitialState();
    values.set(useBlisterStore,inertEquipmentState(useBlisterStore,{status:going?'RUNNING':'IDLE',checklist:{...initial.checklist,lineClearanceDone:guard,pvcCodeVerified:visual.sample,foilCodeVerified:visual.sample,materialVerified:visual.sample,tempValidated:going}}));break;
   }
   case 'cartoning':
    values.set(useSecondaryPackingStore,inertEquipmentState(useSecondaryPackingStore,{status:going?'RUNNING':'IDLE',setStatus:status=>{if(status==='RUNNING')start();else if(status==='IDLE')stop();}}));break;
  }
  return values;
 },[visual,active,onOperate]);
 let model;
 switch(visual.id){
  case 'weighing':model=<GalleryWeighingBench state={visual} active={active} onOperate={onOperate}/>;break;
  case 'granulation':model=<GalleryGranulationStation state={visual} active={active} onOperate={onOperate}/>;break;
  case 'coating':model=<GalleryCoatingMachine state={visual} active={active} onOperate={onOperate}/>;break;
  case 'blister':model=<GalleryPrimaryMachines state={visual} active={active} onOperate={onOperate}/>;break;
  case 'cartoning':model=<GalleryPackagingLine state={visual} active={active} onOperate={onOperate}/>;break;
  default:return null;
 }
 return <RoomEquipmentPreview.Provider value={{visual,stores}}><group name={'LGTC.Room-model.'+state.id}>{model}</group></RoomEquipmentPreview.Provider>;
}
