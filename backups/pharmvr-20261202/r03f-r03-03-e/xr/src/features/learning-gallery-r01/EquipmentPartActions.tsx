import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {PremiumActionButton} from '../../components/navigation/PremiumTouchControls';
import type {GalleryRun,MachineCommand} from './galleryEquipment';
import {allowsEquipmentPart,equipmentPartTurns,isPackingSampleView} from './equipmentPart';

export function EquipmentPartActions({run,select}:{run:GalleryRun;select:(action:MachineCommand)=>void}){
 const toggle='part-focus-toggle';
 return <>
  <PremiumActionButton disabled={!allowsEquipmentPart(run,toggle)} onAction={()=>select(toggle)}>
   {run.partFocused?'Kembali ke mesin':isPackingSampleView(run)?'Perbesar sampel 3D':'Perbesar komponen 3D'}
  </PremiumActionButton>
  {run.partFocused&&<>
   <p className="lgtc-press-hint">Seret model atau gunakan tombol untuk mengubah sudut pandang.</p>
   <div className="lgtc-press-orbit" role="group" aria-label={isPackingSampleView(run)?'Sudut pandang sampel':'Sudut pandang komponen'}>
    {equipmentPartTurns.map(item=><PremiumActionButton key={item.id} aria-label={item.label} onAction={()=>select(item.id)}>{item.symbol}</PremiumActionButton>)}
   </div>
  </>}
 </>;
}

export function equipmentPartSpatial(run:GalleryRun,select:(action:MachineCommand)=>void):SpatialAction[]{
 const toggle:SpatialAction={id:'part-focus-toggle',label:run.partFocused?'Kembali ke mesin':isPackingSampleView(run)?'Perbesar sampel':'Perbesar komponen',
  disabled:!allowsEquipmentPart(run,'part-focus-toggle'),run:()=>select('part-focus-toggle')};
 if(!run.partFocused)return [toggle];
 return [...equipmentPartTurns.slice(0,3).map(item=>({id:item.id,label:item.label,run:()=>select(item.id)})),toggle];
}
