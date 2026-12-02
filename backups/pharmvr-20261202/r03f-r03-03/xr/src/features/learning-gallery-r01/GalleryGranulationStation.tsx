import {useRef} from 'react';
import type {Group} from 'three';
import {EquipmentPartStage} from './EquipmentPartStage';
import {RoundedBox} from '@react-three/drei';
import {HighShearGranulator,FluidBedDryer,SievingMachine,type GranulationControls} from '../../components/granulation/props/GranulationMachines';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {ComponentLocator} from '../../components/scene-ui/ComponentLocator';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {allowsGalleryCommand,type GalleryMachineControls,type GalleryRun} from './galleryEquipment';
import {granulationFocusAction,granulationKinds,granulationLoadFraction,granulationProfiles,granulationProgress,hasAdjustableGranulationLoad,isGranulationKind,type GranulationKind} from './granulationPractice';

type Point=[number,number,number];
const origin:Point=[0,0,0];
const displayPositions=[-1.74,-.58,.58,1.74];
const ignore=()=>undefined;

function MiniSteel({position,size,color='#bbccd1'}:{position:Point;size:Point;color?:string}){
 return <RoundedBox position={position} args={size} radius={.035} smoothness={2}>
  <meshStandardMaterial color={color} metalness={.63} roughness={.29}/>
 </RoundedBox>;
}

function MiniVessel({position,radius,top,height,color='#bfccd1'}:{
 position:Point;radius:number;top:number;height:number;color?:string;
}){
 return <mesh position={position}><cylinderGeometry args={[top,radius,height,24]}/>
  <meshStandardMaterial color={color} metalness={.62} roughness={.25}/></mesh>;
}

/** Four recognisable exhibits stay inexpensive to draw. The chosen station mounts its working room model. */
function GranulationMiniature({kind}:{kind:GranulationKind}){
 if(kind==='hsg')return <>
  <MiniSteel position={[0,.30,0]} size={[.76,.61,.53]}/>
  <MiniVessel position={[0,.76,0]} radius={.31} top={.42} height={.35}/>
  <MiniVessel position={[0,.95,0]} radius={.44} top={.43} height={.045} color="#49616b"/>
  <MiniVessel position={[-.08,1.01,-.02]} radius={.11} top={.09} height={.11}/>
  <MiniSteel position={[.40,.50,.23]} size={[.26,.26,.13]} color="#244555"/>
 </>;
 if(kind==='fbd')return <>
  <MiniVessel position={[0,.16,0]} radius={.38} top={.26} height={.31}/>
  <MiniVessel position={[0,.40,0]} radius={.25} top={.39} height={.22}/>
  <mesh position={[0,.72,0]}><cylinderGeometry args={[.37,.38,.50,24,1,true]}/>
   <meshStandardMaterial color="#a7cbd6" opacity={.43} transparent depthWrite={false} metalness={.12} roughness={.22}/>
  </mesh>
  <MiniVessel position={[0,1.10,0]} radius={.396} top={.37} height={.29}/>
  <MiniVessel position={[0,1.30,0]} radius={.10} top={.10} height={.13}/>
  <MiniSteel position={[-.27,.49,.23]} size={[.20,.21,.11]} color="#244555"/>
 </>;
 const wet=kind==='wet';
 return <>
  <MiniSteel position={[0,.13,0]} size={[.88,.25,.58]}/>
  <MiniSteel position={[.10,.47,.02]} size={[.65,.35,.43]}/>
  <MiniSteel position={[.12,.76,0]} size={[.54,.24,.44]} color={wet?'#afc3cb':'#c9d5da'}/>
  <MiniSteel position={[-.28,.45,.28]} size={[.27,.29,.13]} color="#2b4e5d"/>
  <MiniSteel position={[.18,.20,.34]} size={[.45,.12,.23]} color={wet?'#98957e':'#a7b2b6'}/>
  {[.02,.15,.28].map(x=><mesh key={x} position={[x,.46,.25]} rotation={[Math.PI/2,0,0]}>
   <cylinderGeometry args={[.033,.033,.025,12]}/><meshStandardMaterial color="#284753"/>
  </mesh>)}
 </>;
}

function GranulationDisplay({active,choose}:{active:boolean;choose:(kind:GranulationKind)=>void}){
 return <group name="LGTC.Granulation.Display">
  <RoundedBox position={[0,.21,-.18]} args={[4.72,.37,1.53]} radius={.08} smoothness={3}>
   <meshStandardMaterial color="#9ab2bb" metalness={.54} roughness={.36}/>
  </RoundedBox>
  <mesh position={[0,.43,-.18]}><boxGeometry args={[4.63,.08,1.42]}/>
   <meshStandardMaterial color="#b6c7cd" metalness={.58} roughness={.32}/></mesh>
  {granulationKinds.map((kind,index)=>{
   const profile=granulationProfiles[kind];
   return <group key={kind} position={[displayPositions[index],.49,-.26]} name={'LGTC.Granulation.Display.'+kind}>
    <GranulationMiniature kind={kind}/>
    <UnifiedInteractable id={'granulation-display-'+kind} label={profile.short} disabled={!active} onSelect={()=>choose(kind)}>
     <group position={[0,-.12,.95]} name={'LGTC.Granulation.Choose.'+kind}>
      <mesh position={[0,.57,-.20]}><planeGeometry args={[1.04,1.48]}/>
       <meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
      <CanvasSign text={profile.short} width={1.04} height={.26} position={[0,0,.02]} bg="#184c62"/>
     </group>
    </UnifiedInteractable>
   </group>;
  })}
 </group>;
}
function BatchMaterial({position,processed,amount,loadFraction}:{position:Point;processed:boolean;amount:number;loadFraction?:number}){
 const count=loadFraction===undefined?18:Math.round(8+loadFraction*22);
 return <group position={position}>
  <mesh position={[0,.018,0]}><boxGeometry args={[.58,.035,.40]}/>
   <meshStandardMaterial color="#98acb4" metalness={.62} roughness={.37}/></mesh>
  {Array.from({length:count},(_,i)=><mesh key={i} position={[(Math.sin(i*2.35))*.22,.053+(i%3)*.023,Math.cos(i*2.35)*.13]} rotation={[i,.36*i,0]}>
   <icosahedronGeometry args={[(processed ? .032 : .052)*(1.2+.3*amount+(i%4)*.17),0]}/>
   <meshStandardMaterial color={processed?'#b9a079':'#a2764e'} roughness={.93}/>
  </mesh>)}
 </group>;
}
export function GalleryGranulationStation({state,active,onOperate}:{
 state:GalleryRun;active:boolean;onOperate?:GalleryMachineControls;
}){
 const source=useRef<Group>(null);
 const device=state.device,g=state.granulation;
 if(!isGranulationKind(device)||!g)return <GranulationDisplay active={active} choose={kind=>onOperate?.('granulation',granulationFocusAction(kind))}/>;
 const profile=granulationProfiles[device];
 const inspected=g.view==='parts'?g.part:undefined;
 const part=inspected===undefined?undefined:profile.parts[inspected];
 const solo=part&&state.partFocused&&!state.running&&!state.filterShaking?part:undefined;
 const growth=device==='hsg'?Math.max(0,(granulationProgress(state)-.30)/.70):g.progress;
 const loadFraction=hasAdjustableGranulationLoad(device)?granulationLoadFraction(g.loadKg):undefined;
 const control:GranulationControls={
  powered:state.powered,running:state.running,guardClosed:state.guardClosed,binderAdded:state.binderAdded===true,
  filterShaking:active&&state.filterShaking===true,soundEnabled:state.soundEnabled===true,
  preview:{settings:g.settings,loaded:state.sample,progress:growth,current:g.current,
   moisture:g.moisture,part:inspected,loadFraction,discharged:device==='hsg'?g.phase==='collected':undefined,
   oversize:device==='dry'?Math.max(0,.43-.29*g.settings[1]+.035*(g.settings[2]-2)):0},
  permits:command=>active&&allowsGalleryCommand(state,command),
  command:command=>onOperate?.('granulation',command),
 };
 const loadAnchor=profile.parts[0].position;
 const previewOut=g.phase==='finished'&&(device==='wet'||device==='dry');
 const output=g.phase==='collected'||previewOut;
 const partPosition:Point=part?.model==='Granulation.FBD.ProductBowl'&&!state.guardClosed
  ?[part.position[0]-.35,part.position[1],part.position[2]+1.05]:part?.position??origin;
 return <group name={'LGTC.Granulation.Focus.'+device}>
  <group ref={source} visible={!solo} name="LGTC.Granulation.Machine" key={device} position={[0,.04,-.25]} scale={profile.scale}>
   {device==='hsg'?<HighShearGranulator position={origin} controls={control} charge={state.sample}/>:
    device==='fbd'?<FluidBedDryer position={origin} controls={control}/>:
    <SievingMachine position={origin} label={profile.short.toUpperCase()} type={device==='wet'?'WET_SIEVE':'DRY_SIEVE'} onOperate={ignore} controls={control}/>}
   {state.sample&&g.phase==='loaded'&&(device==='wet'||device==='dry')&&
    <BatchMaterial position={[loadAnchor[0],loadAnchor[1]-.06,loadAnchor[2]]} processed={device==='dry'} amount={0}/>}
   {output&&<group name="LGTC.Granulation.Result">
    <BatchMaterial position={previewOut?[.21,.51,.53]:[.77,.15,.83]} processed={device!=='hsg'} amount={g.progress} loadFraction={loadFraction}/>
    {g.phase==='collected'&&<CanvasSign text={profile.output} width={.83} height={.16} position={[.77,.09,1.08]} bg="#285262"/>}
   </group>}
   {part&&<group name="LGTC.Granulation.PartHighlight" userData={{part:part.label}}>
    <ComponentLocator point={partPosition}/>
   </group>}
  </group>
  {solo&&<EquipmentPartStage key={solo.model} source={source} node={solo.model} label={solo.label} orientation={state.partOrientation} active={active}/>}
 </group>;
}
