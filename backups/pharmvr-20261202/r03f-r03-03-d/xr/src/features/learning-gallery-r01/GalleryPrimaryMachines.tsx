import {RoundedBox} from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import type {GalleryRun,GalleryMachineControls} from './galleryEquipment';
import {GalleryPackagingLine} from './GalleryPackagingLine';
import {GalleryStripMachine} from './GalleryStripMachine';

import {MiniBlister,MiniStrip} from './PackingDisplays';
import {primaryPackingChoices} from './PrimaryPackingPicker';

export function GalleryPrimaryMachines({state,active,onOperate}:{state:GalleryRun;active:boolean;onOperate?:GalleryMachineControls}){
 if(state.device==='strip')return <GalleryStripMachine state={state} active={active} onOperate={onOperate}/>;
 if(state.device==='blister')return <GalleryPackagingLine state={state} active={active} onOperate={onOperate}/>;
 return <group name="LGTC.Packing.PrimaryPicker">
  <RoundedBox args={[4.62,.32,1.50]} position={[0,.20,-.11]} radius={.075} smoothness={4}>
   <meshStandardMaterial color="#a0b6bf" metalness={.58} roughness={.36}/>
  </RoundedBox>
  {primaryPackingChoices.map((entry,i)=><group key={entry.kind} position={[i?1.21:-1.18,.36,-.20]} name={'LGTC.Packing.PrimaryPicker.'+entry.kind}>
   {i?<MiniStrip/>:<MiniBlister/>}
   <UnifiedInteractable id={entry.action} label={entry.title} disabled={!active} onSelect={()=>onOperate?.('blister',entry.action)}>
    <group position={[0,0,.51]}>
     <mesh position={[0,.43,-.16]}><planeGeometry args={[2.02,1.10]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
     <CanvasSign text={entry.title} sub={i?'DUA LEMBAR FOIL':'KANTONG FILM + FOIL'} width={1.82} height={.25} position={[0,0,.044]} bg="#1a5166"/>
    </group>
   </UnifiedInteractable>
  </group>)}
 </group>;
}

