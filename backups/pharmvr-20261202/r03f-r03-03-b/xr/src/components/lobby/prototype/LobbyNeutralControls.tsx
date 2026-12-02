import UnifiedInteractable from '../../navigation/UnifiedInteractable';
import {XRTravelStop} from '../../xr/XRComfort';
import type {NeutralStep} from './LobbyToolbar';
export type NeutralActivity={step:NeutralStep;origin:{x:number;z:number};target:{x:number;z:number}};
export function LobbyNeutralControls({activity,select,travel,canTravel}:{activity:NeutralActivity;select:()=>void;travel:()=>void;canTravel:()=>boolean}){
 const at=activity.step==='return'?activity.origin:activity.target;
 return <group name="LobbyNeutralControlTask">
  {activity.step==='select'&&<UnifiedInteractable id="lobby-neutral-shape" label="Pilih bentuk yang menyala" onSelect={select}>
   {({hovered,gazeProgress})=><mesh name="LobbyNeutralShape" position={[activity.target.x,1.5,activity.target.z]}>
    <boxGeometry args={[.28,.28,.28]}/><meshStandardMaterial color={hovered||gazeProgress?'#fff0b7':'#8fe5d6'} emissive="#258a7a" emissiveIntensity={.45} roughness={.35}/>
   </mesh>}
  </UnifiedInteractable>}
  {(activity.step==='move'||activity.step==='return')&&<XRTravelStop id="lobby-neutral-travel" at={[at.x,at.z]} label={activity.step==='return'?'Kembali ke titik awal':'Pindah ke tanda netral'} canActivate={canTravel} activate={travel}/>}
 </group>;
}
