import {RoundedBox,Text} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useRef,useState} from 'react';
import {CatmullRomCurve3,MathUtils,Vector3,type Group} from 'three';
import {EnvironmentalMonitoringSet} from '../../components/common/architecture/EnvironmentalMonitoringSet';
import {InteractiveObject} from '../../components/common/interaction/InteractiveObject';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {allowsGalleryCommand,type GalleryMachineControls,type GalleryRun} from './galleryEquipment';
import {SteelTable} from './ExhibitModel';

const connections=[
 new CatmullRomCurve3([[-.94,1.94,-.52],[-.94,2.22,-.53],[-.20,2.22,-.53],[.60,2.22,-.53],[.60,1.65,-.51]].map(p=>new Vector3(...p))),
 new CatmullRomCurve3([[-.15,1.94,-.52],[-.15,2.12,-.53],[.74,2.12,-.53],[.74,1.65,-.51]].map(p=>new Vector3(...p))),
];
export default function GalleryEnvironmentMonitor({state,focused,active,onOperate}:{
 state:GalleryRun;focused:boolean;active:boolean;onOperate?:GalleryMachineControls;
}){
 const aspect=useThree(({size})=>size.width/Math.max(1,size.height));
 const scale=Math.min(focused ? 1 : .91,.36+.57*aspect);
 const door=useRef<Group>(null),current=useRef({value:16,shown:16});
 const [pressure,setPressure]=useState(16);
 const open=state.running&&!state.guardClosed;
 const canMoveDoor=focused&&active&&allowsGalleryCommand(state,'guard');
 usePresentationFrame((_,dt)=>{
  if(!active||document.hidden)return;
  if(door.current)door.current.rotation.y=MathUtils.damp(door.current.rotation.y,open?-1.2:0,9,dt);
  const gauge=current.current;
  gauge.value=state.running?MathUtils.damp(gauge.value,open?3:16,2.9,dt):16;
  const reading=Math.round(gauge.value);
  if(reading!==gauge.shown){
   gauge.shown=reading;
   setPressure(reading);
  }
 });
 return <group name="LGTC.Room-model.environment-monitor">
  <SteelTable/>
  <RoundedBox args={[3.29,.027,1.39]} position={[0,1.12,0]} radius={.014} smoothness={2}>
   <meshStandardMaterial color="#46616f" roughness={.61}/>
  </RoundedBox>
  <group scale={scale} position={[0,1.14*(1-scale),0]} name={focused?'LGTC.Environment.Focus':'LGTC.Environment.Overview'}>
   <RoundedBox args={[3.24,1.74,.080]} position={[0,1.99,-.629]} radius={.041} smoothness={3}>
    <meshStandardMaterial color="#305569" roughness={.81}/>
   </RoundedBox>
   <group position={[-.55,1.17,-.437]}>
    {[-.413,.413].map(x=><mesh key={x} position={[x,.558,0]}><boxGeometry args={[.061,1.16,.122]}/><meshStandardMaterial color="#94b3be" metalness={.43} roughness={.41}/></mesh>)}
    <mesh position={[0,1.139,0]}><boxGeometry args={[.887,.075,.121]}/><meshStandardMaterial color="#94b3be" metalness={.43} roughness={.41}/></mesh>
    <group ref={door} position={[-.379,.559,.015]} name="LGTC.Environment.Door">
     <RoundedBox args={[.746,1.075,.047]} position={[.373,0,0]} radius={.012} smoothness={2}>
      <meshStandardMaterial color="#7295a2" roughness={.46} metalness={.22}/>
     </RoundedBox>
     <mesh position={[.371,.223,.027]}><planeGeometry args={[.482,.411]}/><meshStandardMaterial color="#496e7c" roughness={.46}/></mesh>
     <mesh position={[.371,.223,.030]}><planeGeometry args={[.412,.334]}/><meshStandardMaterial color="#aacfda" transparent opacity={.45} depthWrite={false} roughness={.17}/></mesh>
     <InteractiveObject enabled={canMoveDoor} onSelect={()=>onOperate?.('environment-monitor','guard')}>
      <RoundedBox name="LGTC.Environment.Handle" args={[.032,.201,.059]} position={[.662,-.038,.04]} radius={.008} smoothness={2}>
       <meshStandardMaterial color="#d5e1e4" metalness={.54} roughness={.38}/>
      </RoundedBox>
     </InteractiveObject>
    </group>
   </group>
   {[{x:-.94,color:'#7dd9df',label:'A'},{x:-.15,color:'#d4b98b',label:'B'}].map(port=><group key={port.label}>
    <mesh rotation={[Math.PI/2,0,0]} position={[port.x,1.943,-.539]}>
     <cylinderGeometry args={[.043,.043,.073,18]}/><meshStandardMaterial color={port.color} roughness={.50}/>
    </mesh>
    <Text position={[port.x,2.000,-.479]} fontSize={.074} color="#ddedf2" fontWeight="bold">{port.label}</Text>
   </group>)}
   {connections.map((curve,i)=><mesh key={i}><tubeGeometry args={[curve,28,.017,8,false]}/><meshStandardMaterial color={i?'#ac946e':'#6ea8bb'} roughness={.46}/></mesh>)}
   <group position={[.681,1.822,-.501]} scale={2.64} name="LGTC.Environment.Instruments">
    <EnvironmentalMonitoringSet position={[0,0,0]} rotationY={0} dpValue={state.running?pressure:0}
     tempValue={23} rhValue={51} readingAvailable={state.running}/>
   </group>
   <RoundedBox args={[2.83,.329,.051]} position={[.02,2.553,-.550]} radius={.018} smoothness={2}>
    <meshStandardMaterial color="#173746" roughness={.78}/>
   </RoundedBox>
   <Text position={[.02,2.61,-.520]} color="#dff6f7" fontSize={.090} fontWeight="bold">
    {state.running?'23 °C   ·   RH 51%   ·   '+pressure+' Pa':'Suhu —   ·   RH —   ·   — Pa'}
   </Text>
   <Text position={[.02,2.492,-.519]} color="#b3d7df" fontSize={.072}>
    {state.running?(open?'Pintu terbuka · Pembacaan simulasi':'Pintu tertutup · Pembacaan simulasi'):'Nyalakan panel untuk mulai'}
   </Text>
   <CanvasSign text="PORT A DAN B" sub="Perbedaan tekanan di kedua sisi pintu" width={2.67} height={.22} position={[0,1.136,.857]} bg="#17445c"/>
  </group>
 </group>;
}

