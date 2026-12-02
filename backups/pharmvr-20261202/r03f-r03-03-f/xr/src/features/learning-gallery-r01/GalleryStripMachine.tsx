import {useMemo,useRef,type RefObject} from 'react';
import {RoundedBox} from '@react-three/drei';
import {DoubleSide,MathUtils,Vector3,type Group} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {EquipmentPartStage} from './EquipmentPartStage';
import {isPackingSampleView} from './equipmentPart';
import {PracticePartMarker} from './GalleryCoatingMachine';
import {allowsGalleryCommand,type GalleryMachineControls,type GalleryRun,type MachineCommand} from './galleryEquipment';
import {stripPractice} from './packingPractice';
import {PackingPracticeSample,StripCard,packingSpecimen} from './PackingPracticeSamples';
import {usePackingMachineSound} from './packingPracticeSound';

type Point=[number,number,number];
const steel={color:'#bdc7cc',metalness:.61,roughness:.29};
const trim={color:'#354b55',metalness:.55,roughness:.35};
const foil={color:'#c6d2db',metalness:.63,roughness:.27};
const leftPath:Point[]=[[-1.11,2.04,0],[-.82,1.84,0],[-.48,1.59,0],[-.21,1.34,0]];
const rightPath:Point[]=[[.99,1.74,0],[.65,1.82,0],[.23,1.68,0],[-.17,1.34,0]];
const joined:Point[]=[[-.19,1.34,0],[-.19,1.13,0],[-.19,.908,0]];

function PanelSteel({position,size,color=steel.color}:{position:Point;size:Point;color?:string}){
 return <RoundedBox args={size} position={position} radius={.029} smoothness={3} castShadow>
  <meshStandardMaterial {...steel} color={color}/>
 </RoundedBox>;
}

function Roll({diameter=.45,width=.47,loaded=true,moving=true}:{
 diameter?:number;width?:number;loaded?:boolean;moving?:boolean;
}){
 return <>
  <mesh rotation={[Math.PI/2,0,0]}>
   <cylinderGeometry args={[diameter*.5,diameter*.5,width,26]}/><meshStandardMaterial {...foil} color={loaded?foil.color:'#536974'}/>
  </mesh>
  <group position={[0,0,width*.52]}>
   <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[diameter*.20,diameter*.20,.054,18]}/><meshStandardMaterial {...trim}/></mesh>
   <mesh><torusGeometry args={[diameter*.43,.010,6,26]}/><meshStandardMaterial {...foil}/></mesh>
   {moving&&[0,Math.PI*.72,Math.PI*1.37].map(angle=><group key={angle} rotation={[0,0,angle]}>
    <mesh position={[diameter*.33,0,.017]}><boxGeometry args={[diameter*.14,.014,.012]}/><meshStandardMaterial color="#2e6277" roughness={.47}/></mesh>
   </group>)}
  </group>
 </>;
}

function FoilWeb({points,color,running,rate,name}:{
 points:Point[];color:string;running:boolean;rate:number;name:string;
}){
 const marks=useRef<Group>(null),phase=useRef(0);
 const path=useMemo(()=>{
  let along=0;
  return points.slice(1).map((end,index)=>{
   const start=points[index],dx=end[0]-start[0],dy=end[1]-start[1];
   const length=Math.hypot(dx,dy),part={start,end,length,along,angle:Math.atan2(dy,dx)};
   along+=length;
   return part;
  });
 },[points]);
 const last=path[path.length-1],distance=last.along+last.length;
 usePresentationFrame((_,dt)=>{
  if(!marks.current||!running)return;
  phase.current=(phase.current+dt*.61*rate)%distance;
  for(const [i,mark] of marks.current.children.entries()){
   const d=(phase.current+i*distance/marks.current.children.length)%distance;
   const segment=path.find(item=>d<item.along+item.length)??last;
   const fraction=(d-segment.along)/segment.length;
   mark.position.set(MathUtils.lerp(segment.start[0],segment.end[0],fraction),MathUtils.lerp(segment.start[1],segment.end[1],fraction),.294);
   mark.rotation.z=segment.angle;
  }
 });
 return <group name={name}>
  {path.map(({start,end,angle,length},i)=><group key={i} position={[(start[0]+end[0])/2,(start[1]+end[1])/2,0]} rotation={[0,0,angle]}>
   <mesh rotation={[-Math.PI/2,0,0]}>
    <planeGeometry args={[length+.004,.56]}/><meshStandardMaterial {...foil} side={DoubleSide}/>
   </mesh>
   <mesh position={[0,0,.283]}>
    <boxGeometry args={[length+.004,.014,.018]}/><meshStandardMaterial color={color} metalness={.23} roughness={.47}/>
   </mesh>
  </group>)}
  <group ref={marks} visible={running}>
   {[0,1,2].map(i=><mesh key={i} position={[points[0][0],points[0][1],.294]}>
    <boxGeometry args={[.058,.017,.015]}/><meshBasicMaterial color="#d4f8f1"/>
   </mesh>)}
  </group>
 </group>;
}

function Key({name,label,position,onSelect,enabled,color='#326171'}:{
 name:string;label:string;position:Point;onSelect:()=>void;enabled:boolean;color?:string;
}){
 return <UnifiedInteractable id={'strip-'+name} label={label} disabled={!enabled} onSelect={onSelect}>
  <group position={position}>
   <mesh><boxGeometry args={[.225,.124,.04]}/><meshStandardMaterial color={enabled?color:'#566e78'} roughness={.37}/></mesh>
   <CanvasSign text={label} width={.214} height={.102} position={[0,0,.022]} bg={enabled?color:'#506973'}/>
  </group>
 </UnifiedInteractable>;
}

export function GalleryStripMachine({state,active,onOperate}:{state:GalleryRun;active:boolean;onOperate?:GalleryMachineControls}){
 const model=useRef<Group>(null),sample=useRef<Group>(null),rollA=useRef<Group>(null),rollB=useRef<Group>(null),door=useRef<Group>(null);
 const leftNip=useRef<Group>(null),rightNip=useRef<Group>(null),perforator=useRef<Group>(null),knife=useRef<Group>(null);
 const feed=useRef<Group>(null),out=useRef<Group>(null),clock=useRef(0);
 const practice=state.practice!,part=practice.view==='parts'?stripPractice.parts[practice.part]:undefined;
 const sampleView=isPackingSampleView(state);
 const inspect=sampleView&&state.partFocused;
 const solo=part&&state.partFocused&&!state.running?part:undefined;
 const running=state.running&&active,cut=practice.phase==='cutting';
 const [cadence,temp,pressure]=practice.settings,rate=cadence/36;
 usePackingMachineSound(running&&state.soundEnabled===true,cadence);

 usePresentationFrame((_,dt)=>{
  if(door.current)door.current.rotation.y=MathUtils.damp(door.current.rotation.y,state.guardClosed?0:-1.16,10,dt);
  if(!running)return;
  clock.current=(clock.current+dt*rate)%240;
  const t=clock.current;
  if(rollA.current)rollA.current.rotation.z-=dt*.83*rate;
  if(rollB.current)rollB.current.rotation.z+=dt*.78*rate;
  if(leftNip.current)leftNip.current.rotation.z-=dt*3.2*rate;
  if(rightNip.current)rightNip.current.rotation.z+=dt*3.2*rate;
  if(perforator.current&&cut)perforator.current.rotation.z-=dt*3.8*rate;
  if(knife.current)knife.current.position.z=cut?-.09*Math.max(0,Math.sin(t*6.2))**3:0;
  if(feed.current)for(const [i,tablet] of feed.current.children.entries()){
   const drop=(t*.9+Math.floor(i/2)*.25)%1;
   tablet.position.x=MathUtils.lerp(-.34,-.19,drop);
   tablet.position.y=MathUtils.lerp(2.13,1.39,drop);
   tablet.position.z=(i%2===0?-.106:.106)+(i===1&&practice.exercise==='case'?drop*.12:0);
   tablet.rotation.x=drop*.55;
  }
  if(out.current&&cut)for(const [i,card] of out.current.children.entries()){
   const travel=(t*.46+i*.34)%1;
   const slide=Math.max(0,(travel-.30)/.70);
   const drop=Math.min(1,travel/.30);
   card.position.x=MathUtils.lerp(-.19,1.45,slide);
   card.position.y=MathUtils.lerp(.972,.770,drop);
   card.rotation.z=MathUtils.lerp(Math.PI/2,0,drop);
  }
 });
 const send=(cmd:MachineCommand)=>()=>{if(active&&allowsGalleryCommand(state,cmd))onOperate?.('blister',cmd);};
 const enabled=(id:MachineCommand)=>active&&!solo&&!inspect&&allowsGalleryCommand(state,id);
 const activePhase=stripPractice.steps.find(step=>step.phase===practice.phase);
 const stateText=running?activePhase?.label??'BERJALAN':sampleView?'PERIKSA STRIP':state.powered?'SIAGA':'DAYA MATI';
 const rotor=(ref:RefObject<Group>,x:number)=><group ref={ref} position={[x,0,0]}><Roll width={.58} diameter={.285}/></group>;

 return <group name={'LGTC.Packaging.Focus.'+(cut||sampleView?'outfeed':'process')}>
  <group visible={!solo&&!inspect}>
   <group ref={model} name="Packing.Strip.Line" position={[0,.15,-.04]}>
    <PanelSteel position={[0,.315,0]} size={[3.81,.63,1.27]}/>
    <PanelSteel position={[0,.695,0]} size={[3.84,.13,1.28]} color="#d2d9dc"/>
    <PanelSteel position={[0,1.63,-.43]} size={[3.47,1.79,.16]} color="#9aaab3"/>
    {[-1.29,-.42,.45,1.32].map(x=><group key={x} position={[x,.36,.64]}>
     <PanelSteel position={[0,0,0]} size={[.81,.47,.042]} color="#adbac1"/>
     <mesh position={[.30,.045,.029]}><boxGeometry args={[.028,.145,.037]}/><meshStandardMaterial {...trim}/></mesh>
     <mesh position={[-.30,-.36,-.18]}><boxGeometry args={[.19,.104,.27]}/><meshStandardMaterial {...trim}/></mesh>
    </group>)}
    <group name="Packing.Strip.UpperRoll" position={[-1.28,2.04,.006]}>
     <group ref={rollA}><Roll diameter={.57} loaded={practice.supply}/></group>
     <CanvasSign text="FOIL A" width={.43} height={.14} position={[0,.366,.251]} bg="#295f70"/>
    </group>
    <group name="Packing.Strip.LowerRoll" position={[.98,1.53,.006]}>
     <group ref={rollB}><Roll diameter={.503} loaded={practice.supply}/></group>
     <CanvasSign text="FOIL B" width={.43} height={.14} position={[0,-.355,.251]} bg="#315677"/>
    </group>
    {[[-.82,1.835],[-.49,1.565],[.65,1.79],[.25,1.64]].map(([x,y])=><group key={x} position={[x,y-.04,0]}>
     <Roll diameter={.083} width={.58} moving={false}/>
    </group>)}
    {practice.supply&&<>
     <FoilWeb name="Packing.Strip.FoilUpperPath" points={leftPath} color="#4caaa4" running={running} rate={rate}/>
     <FoilWeb name="Packing.Strip.FoilLowerPath" points={rightPath} color="#729bbd" running={running} rate={rate}/>
    </>}
    <group name="Packing.Strip.Hopper" position={[-.34,2.42,.016]}>
     <mesh>
      <cylinderGeometry args={[.38,.27,.182,28,1,true]}/><meshStandardMaterial {...steel} side={DoubleSide}/>
     </mesh>
     <mesh position={[0,.095,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[.374,.019,8,29]}/><meshStandardMaterial {...foil}/>
     </mesh>
     <mesh position={[0,-.093,0]}>
      <cylinderGeometry args={[.27,.165,.089,24]}/><meshStandardMaterial {...trim}/>
     </mesh>
     {state.sample&&practice.phase!=='collected'&&Array.from({length:7},(_,i)=><mesh key={i}
      position={[Math.cos(i*2.1)*.231,-.025,Math.sin(i*2.1)*.218]}>
      <cylinderGeometry args={[.031,.031,.019,12]}/><meshStandardMaterial color="#f4e0b9" roughness={.60}/>
     </mesh>)}
     {[-.11,.11].map(z=><group key={z} position={[.052,-.276,z]} rotation={[0,0,.31]}>
      <PanelSteel position={[0,0,0]} size={[.114,.348,.109]}/>
      <mesh position={[.059,0,0]}><boxGeometry args={[.013,.318,.076]}/><meshStandardMaterial color="#698793" metalness={.48} roughness={.39}/></mesh>
     </group>)}
    </group>
    <group ref={feed} visible={state.sample&&(!activePhase||practice.phase==='feeding'||practice.phase==='sealing')&&!sampleView} name="Packing.Strip.Feed">
     {Array.from({length:8},(_,i)=><mesh key={i} position={[-.32,2.10-Math.floor(i/2)*.112,i%2?.106:-.106]}>
      <cylinderGeometry args={[.033,.033,.017,13]}/><meshStandardMaterial color="#f2dcab" roughness={.61}/>
     </mesh>)}
    </group>
    <group position={[-.19,1.34,0]} name="Packing.Strip.SealRollers">
     <PanelSteel position={[0,0,-.329]} size={[.67,.374,.114]} color="#778c95"/>
     {rotor(leftNip,-.145)}{rotor(rightNip,.145)}
    </group>
    {practice.supply&&(practice.phase==='sealing'||cut)&&<FoilWeb name="Packing.Strip.JoinedWeb" points={joined} color="#789ca9" running={running} rate={rate}/>}
    <group name="Packing.Strip.Perforator" position={[-.335,1.125,0]} ref={perforator}>
     <Roll width={.54} diameter={.173}/>
     {Array.from({length:8},(_,i)=><mesh key={i} rotation={[0,0,i*Math.PI/8]}>
      <boxGeometry args={[.176,.013,.032]}/><meshStandardMaterial {...trim}/>
     </mesh>)}
    </group>
    <group name="Packing.Strip.Cutter" position={[-.195,.971,.022]}>
     <PanelSteel position={[-.225,0,-.032]} size={[.12,.22,.64]}/>
     <PanelSteel position={[.226,0,-.032]} size={[.12,.22,.64]}/>
     <group ref={knife}>
      <mesh position={[0,0,.271]}><boxGeometry args={[.390,.051,.041]}/><meshStandardMaterial {...foil}/></mesh>
      <mesh position={[0,0,-.279]}><boxGeometry args={[.397,.046,.033]}/><meshStandardMaterial {...trim}/></mesh>
     </group>
    </group>
    <group name="Packing.Strip.Outfeed" position={[.68,.735,0]}>
     <PanelSteel position={[0,0,0]} size={[1.93,.062,.61]} color="#677f89"/>
     {Array.from({length:12},(_,i)=><mesh key={i} position={[-.88+i*.16,.019,0]} rotation={[Math.PI/2,0,0]}>
      <cylinderGeometry args={[.025,.025,.556,10]}/><meshStandardMaterial {...trim}/>
     </mesh>)}
    </group>
    <group ref={out} visible={cut} name="Packing.Strip.Cards">
     {[0,1,2].map(i=><group key={i} position={[-.19+i*.47,.77,0]}><StripCard finding={i===0?practice.finding:undefined}/></group>)}
    </group>
    <group position={[-.16,1.59,.385]} name="Packing.Strip.Guard">
     <group ref={door} position={[-.93,0,0]}>
      <group position={[.93,0,0]}>
       <mesh><boxGeometry args={[1.86,1.37,.024]}/><meshPhysicalMaterial color="#bfdae6" transparent opacity={.11} depthWrite={false} roughness={.13}/></mesh>
       {[-.688,.688].map(y=><mesh key={y} position={[0,y,.016]}><boxGeometry args={[1.90,.039,.051]}/><meshStandardMaterial {...trim}/></mesh>)}
       {[-.929,.929].map(x=><mesh key={x} position={[x,0,.016]}><boxGeometry args={[.038,1.37,.051]}/><meshStandardMaterial {...trim}/></mesh>)}
       <PanelSteel position={[.84,.039,.06]} size={[.044,.18,.078]} color="#5f8191"/>
      </group>
     </group>
    </group>
    <PanelSteel position={[1.37,2.10,.375]} size={[.94,.572,.118]} color="#254653"/>
    <CanvasSign text={stateText} sub={cadence+' siklus/mnt · '+temp+' °C · '+pressure+' bar'} width={.865} height={.292} position={[1.37,2.183,.44]} bg="#103342"/>
    <Key name="power" label="DAYA" position={[1.105,1.927,.449]} enabled={enabled('power')} onSelect={send('power')}/>
    <Key name="guard" label={state.guardClosed?'BUKA':'TUTUP'} position={[1.37,1.927,.449]} enabled={enabled('guard')} onSelect={send('guard')}/>
    <Key name="motor" label={running?'STOP':'START'} position={[1.635,1.927,.449]} enabled={enabled(running?'stop':'start')}
     onSelect={send(running?'stop':'start')} color={running?'#8b4352':'#217a67'}/>
    <CanvasSign text="STRIP PACKING" sub="Dua lembar foil · segel · perforasi · potong" width={1.83} height={.238} position={[-.39,.391,.687]} bg="#184b5c"/>
    {part&&<PracticePartMarker point={part.point} name={part.name}/>}
   </group>
   {sampleView&&<group ref={sample}><PackingPracticeSample practice={practice}/></group>}
  </group>
  {solo&&<EquipmentPartStage key={solo.model} source={model} node={solo.model} label={solo.name} orientation={state.partOrientation} active={active}/>}
  {inspect&&<EquipmentPartStage key={packingSpecimen} source={sample} node={packingSpecimen} label="Sampel strip tablet" orientation={state.partOrientation} active={active}/>}
 </group>;
}
