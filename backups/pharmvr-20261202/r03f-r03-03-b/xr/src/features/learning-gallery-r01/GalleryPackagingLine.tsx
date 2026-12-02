import {useRef} from 'react';
import type {Group} from 'three';
import {EquipmentPartStage} from './EquipmentPartStage';
import {PracticePartMarker} from './GalleryCoatingMachine';
import {PackingPracticeSample,packingSpecimen} from './PackingPracticeSamples';
import {isPackingSampleView} from './equipmentPart';
import {usePackingMachineSound} from './packingPracticeSound';
import {blisterPractice,cartonerPractice} from './packingPractice';
import {useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {BlisterPackingMachine} from '../../components/blistering/props/BlisterMachine';
import SecondaryCartonerMachine from '../../components/packing/SecondaryCartonerMachine';
import {packagingFocus,type PackingControls} from '../../components/production-kit/packingFocus';
import {allowsGalleryCommand,type GalleryMachineControls,type GalleryRun} from './galleryEquipment';

export function GalleryPackagingLine({state,active,onOperate}:{
 state:GalleryRun;active:boolean;onOperate?:GalleryMachineControls;
}){
 const model=useRef<Group>(null),sample=useRef<Group>(null);
 const practice=state.practice;
 const sampleView=isPackingSampleView(state),inspect=sampleView&&state.partFocused;
 const profile=state.id==='cartoning'?cartonerPractice:blisterPractice;
 const part=practice?.view==='parts'?profile.parts[practice.part]:undefined;
 const solo=part&&state.partFocused&&!state.running?part:undefined;
 const step=profile.steps.find(item=>item.phase===practice?.phase);
 usePackingMachineSound(active&&state.running&&state.soundEnabled===true,practice?.settings[0]??36);
 const aspect=useThree(({size})=>size.width/Math.max(1,size.height));
 const id=state.id==='cartoning'?'cartoning':'blister';
 const automatic=practice?.view==='run'?(practice.phase==='forming'||practice.phase==='checking'?'infeed':
  ['feeding','sealing','insert'].includes(practice.phase)?'process':
  ['cutting','closing','coding','done','collected'].includes(practice.phase)?'outfeed':undefined):undefined;
 const view=state.packingView&&state.packingView!=='overview'?state.packingView:automatic??'overview';
 const description=packagingFocus[id][view];
 const useStrip=practice?.input==='strip';
 const focusTitle=useStrip?description.label.replace(/blister/ig,'strip'):description.label;
 const focusNote=id==='blister'&&view==='outfeed'?'Kartu blister diberi kode, dipotong dan diteruskan ke konveyor':
  useStrip?description.note.replace(/blister/ig,'strip'):description.note;
 const width=Math.min(5.02,1.09+2.29*aspect);
 const scale=Math.min(view==='overview' ? .60 : .96,width/description.width);
 const lift=aspect<.8? .45: .23;
 const controls:PackingControls={
  powered:state.powered,guardClosed:state.guardClosed,loaded:state.sample,running:state.running,
  lesson:practice&&{stage:practice.phase,progress:practice.progress,stageLabel:step?.label??'SIAGA',speed:practice.settings[0],
   primary:practice.settings[1],secondary:practice.settings[2],supply:practice.supply,input:practice.input,finding:!!practice.finding,
   emptyPocket:practice.kind==='blister'&&practice.exercise==='case',badCode:practice.finding==='code'},
  allows:action=>active&&!solo&&!inspect&&allowsGalleryCommand(state,action),
  command:action=>onOperate?.(id,action),
 };
 return <group name={'LGTC.Packaging.Focus.'+view}>
  <group visible={!solo&&!inspect}>
  <RoundedBox args={[width+.23,lift,1.19]} position={[0,lift/2,-.09]} radius={.044} smoothness={3}>
   <meshStandardMaterial color="#587483" metalness={.35} roughness={.45}/>
  </RoundedBox>
  <group ref={model} position={[-description.center*scale,lift,-.08]} scale={scale}>
   {id==='cartoning'?<SecondaryCartonerMachine controls={controls} view={view}/>:<BlisterPackingMachine controls={controls} view={view}/> }
  </group>
  {part&&<PracticePartMarker point={[(part.point[0]-description.center)*scale,lift+part.point[1]*scale,-.08+part.point[2]*scale]} name={part.name}/>}
  {practice&&sampleView&&<group ref={sample}><PackingPracticeSample practice={practice}/></group>}
  <CanvasSign text={focusTitle.toUpperCase()} sub={focusNote} width={Math.min(width,3.57)}
   height={aspect<.8 ? .23 : .28} position={[0,lift*.62,.558]} bg="#154355"/>
  </group>
  {solo&&<EquipmentPartStage key={solo.model} source={model} node={solo.model} label={solo.name} orientation={state.partOrientation} active={active}/>}
  {inspect&&<EquipmentPartStage key={packingSpecimen} source={sample} node={packingSpecimen} label={'Sampel '+profile.output.toLowerCase()} orientation={state.partOrientation} active={active}/> }
 </group>;
}

