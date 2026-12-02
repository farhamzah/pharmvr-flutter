import {useRef} from 'react';
import type {Group} from 'three';
import {EquipmentPartStage} from './EquipmentPartStage';
import {RoundedBox} from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {ComponentLocator} from '../../components/scene-ui/ComponentLocator';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {PumpStation,SolutionTank,TabletCoatingMachine} from '../../components/coating/props/CoatingMachines';
import {allowsGalleryCommand,type GalleryMachineControls,type GalleryRun,type MachineCommand} from './galleryEquipment';
import {machinePracticeProfiles} from './machinePractice';

export function PracticePartMarker({point,name}:{point:[number,number,number];name:string}){
 return <group name="LGTC.Practice.Part" userData={{part:name}}>
  <ComponentLocator point={point}/>
 </group>;
}

export function GalleryCoatingMachine({state,active,onOperate}:{state:GalleryRun;active:boolean;onOperate?:GalleryMachineControls}){
 const source=useRef<Group>(null);
 const practice=state.practice;
 if(!practice)return <TabletCoatingMachine/>;
 const [rpm,sprayRate,inlet]=practice.settings;
 const send=(command:MachineCommand)=>()=>{if(active&&allowsGalleryCommand(state,command))onOperate?.('coating',command);};
 const part=practice.view==='parts'?machinePracticeProfiles.coating.parts[practice.part]:undefined;
 const solo=part&&state.partFocused&&!state.running?part:undefined;
 return <group name="LGTC.Practice.Coating">
  <group ref={source} visible={!solo}>
  <TabletCoatingMachine lesson={{
   loaded:state.sample,guardClosed:state.guardClosed,powered:state.powered,rpm,sprayRate,inlet,
   heat:practice.heat,coverage:practice.coverage,soundEnabled:state.soundEnabled===true,guard:send('guard'),
  }}/>
  <group scale={.76}><group name="Coating.SolutionTank"><SolutionTank position={[2.16,0,.06]}/></group><PumpStation position={[2.01,0,-.98]}/></group>
  <UnifiedInteractable id="coating-fill-tank" label="Isi tangki larutan"
   disabled={!active||!allowsGalleryCommand(state,'practice-supply')} onSelect={send('practice-supply')}>
   <group position={[1.64,.46,.32]}>
    <mesh><boxGeometry args={[.53,.90,.41]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
    <CanvasSign text={practice.supply?'LARUTAN SIAP':'ISI LARUTAN'} position={[0,.21,.216]} width={.52} height={.14} bg="#195369"/>
   </group>
  </UnifiedInteractable>
  {practice.phase==='collected'&&<group name="LGTC.Coating.Output" position={[-.32,.30,1.15]}>
   <RoundedBox args={[.59,.07,.42]} radius={.035} smoothness={3}><meshStandardMaterial color="#9eaeb7" metalness={.58} roughness={.3}/></RoundedBox>
   {Array.from({length:24},(_,i)=><mesh key={i} position={[Math.sin(i*2.39996)*.222,.052+(i%3)*.012,Math.cos(i*2.39996)*.147]} rotation={[(i%7)*.18,0,(i%5)*.09]}>
    <cylinderGeometry args={[.032,.032,.021,12]}/><meshStandardMaterial color={i%3?'#b74563':'#c76780'} roughness={.41}/>
   </mesh>)}
  </group>}
  {part&&<PracticePartMarker point={part.point} name={part.name}/>}
  </group>
  {solo&&<EquipmentPartStage key={solo.model} source={source} node={solo.model} label={solo.name} orientation={state.partOrientation} active={active}/>}
 </group>;
}
