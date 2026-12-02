import {useEffect,useMemo,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import JourneyTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {qaInteractionAllowed} from './hostBoundary';
import {useQa} from './state';
import {Box,Label} from './Architecture';
import {equipment,equipmentReading,type EquipmentId,type EquipmentState} from './reviewEquipment';

const dark = '#223945';
const steel = '#a9bac0';
const slate = '#506c76';
const active = '#5ee2bf';
type V3 = [number,number,number];

function Lamp({on,at}:{on:boolean;at:V3}){
 return <mesh position={at}><sphereGeometry args={[.014,9,6]}/><meshBasicMaterial color={on?active:'#53686b'}/></mesh>;
}

function CaseBody({size,at=[0,0,0],color=dark}:{size:V3;at?:V3;color?:string}){
 return <RoundedBox args={size} position={at} radius={.025} smoothness={2}><meshStandardMaterial color={color} roughness={.39} metalness={.18}/></RoundedBox>;
}

function DeskScanner({state}:{state:EquipmentState['scanner']}){
 return <>
  <CaseBody size={[.63,.096,.51]} at={[0,.047,0]}/>
  <Box p={[0,.103,-.017]} s={[.53,.013,.38]} c="#2b5362" metal={.32} rough={.23}/>
  <Box p={[0,.111,-.015]} s={[.30,.007,.35]} c="#eeeade" rough={.87}/>
  <group position={[0,.116,-.015]} rotation={[-Math.PI/2,0,0]}>
   <Label at={[0,.012,.002]} lines={['SOP · '+(state.sample===0?'02':'01')]} w={.275} h={.067} bg="#e5ece8" color="#173847"/>
   {[-.06,-.085,-.11].map(y=><Box key={y} p={[0,y,.002]} s={[.19,.004,.001]} c="#9ba9a5"/>)}
   {state.read&&<Box p={[0,-.15,.006]} s={[.32,.008,.006]} c={active}/>}
  </group>
  <group position={[0,.116,-.239]} rotation={[-.72,0,0]}>
   <CaseBody size={[.63,.055,.48]} at={[0,0,.229]} color="#859ca2"/>
   <Box p={[0,.03,.23]} s={[.50,.005,.36]} c="#a8bab9" metal={.45}/>
  </group>
  <Box p={[.192,.056,.26]} s={[.067,.026,.011]} c="#091f2d"/>
  <Lamp at={[.253,.056,.267]} on={state.powered}/>
 </>;
}

function Recorder({state}:{state:EquipmentState['recorder']}){
 const heights=[.12,.10,.045,.052,.085];
 return <>
  <CaseBody size={[.60,.40,.26]} at={[0,.225,0]}/>
  <Box p={[0,.23,.135]} s={[.51,.295,.016]} c="#0c2636" rough={.27}/>
  <Box p={[0,.153,.149]} s={[.41,.004,.01]} c="#809da9"/>
  {heights.map((height,i)=><Box key={i} p={[-.181+i*.09,.159+height/2,.149]} s={[.049,height,.01]} c={i<=state.index?'#62d2bf':'#2f5564'}/>)}
  <Label at={[0,.332,.151]} lines={['LOG FBD · SIMULASI']} w={.46} h={.07}/>
  {[-.11,.0,.11].map(x=><Box key={x} p={[x,.095,.15]} s={[.052,.028,.018]} c="#457280" rough={.43}/>)}
  <Lamp at={[.22,.074,.148]} on={state.playing}/>
  <Box p={[0,.034,-.04]} s={[.49,.066,.36]} c={slate} metal={.35}/>
 </>;
}

function Port({at}:{at:V3}){
 return <mesh position={at}><cylinderGeometry args={[.026,.026,.055,9]}/><meshStandardMaterial color="#ba9a66" metalness={.76} roughness={.29}/></mesh>;
}

function Calibrator({state}:{state:EquipmentState['calibrator']}){
 const hose=useMemo(()=>{
  const path=new THREE.CatmullRomCurve3([
   new THREE.Vector3(.051,.348,-.025),new THREE.Vector3(.111,.405,-.087),
   new THREE.Vector3(.260,.331,-.145),new THREE.Vector3(.29,.190,-.13),
  ]);
  return new THREE.TubeGeometry(path,18,.013,7);
 },[]);
 useEffect(()=>()=>hose.dispose(),[hose]);
 return <>
  <CaseBody size={[.29,.335,.16]} at={[-.074,.185,.013]} color="#254052"/>
  <CaseBody size={[.215,.123,.008]} at={[-.074,.24,.097]} color="#0b2731"/>
  <Label at={[-.074,.239,.103]} lines={[state.read?'49 Pa':state.zeroed?'0 Pa':state.powered?'— Pa':'OFF']} w={.198} h={.083} color={state.powered?'#a8e8d5':'#a9b6ba'}/>
  <Label at={[-.074,.127,.10]} lines={['DIFFERENTIAL']} w={.209} h={.047}/>
  {[-.153,-.074,.003].map((x,i)=><Box key={x} p={[x,.077,.103]} s={[.035,.032,.013]} c={i===0?'#287f87':'#728e96'}/>)}
  <Port at={[-.126,.369,-.025]}/><Port at={[.046,.369,-.025]}/>
  <CaseBody size={[.21,.168,.182]} at={[.289,.093,-.122]} color="#627a84"/>
  <Port at={[.29,.189,-.13]}/>
  <mesh geometry={hose} dispose={null}><meshStandardMaterial color="#308497" roughness={.54}/></mesh>
  <Box p={[.083,.014,.028]} s={[.64,.029,.365]} c={steel} metal={.48}/>
 </>;
}

function LabelReader({state}:{state:EquipmentState['reader']}){
 return <>
  <CaseBody at={[-.108,.03,.025]} size={[.25,.06,.22]} color={slate}/>
  <group position={[-.12,.142,-.02]} rotation={[.29,0,-.12]}>
   <CaseBody at={[0,.127,.015]} size={[.21,.11,.235]}/>
   <CaseBody at={[0,0,.047]} size={[.075,.229,.083]}/>
   <Box p={[0,.127,.136]} s={[.152,.067,.012]} c="#0a1d22" rough={.25}/>
   <Box p={[0,.128,.143]} s={[.12,.016,.003]} c={state.read?'#bf3e46':'#587173'}/>
   <Lamp at={[.065,.188,.055]} on={state.powered}/>
  </group>
  <CaseBody at={[.177,.039,.098]} size={[.24,.076,.19]} color={state.sample===0?'#adbfba':'#b29975'}/>
  <group position={[.177,.082,.102]} rotation={[-Math.PI/2,0,0]}>
   <Box p={[0,0,.001]} s={[.162,.089,.002]} c="#f2eee3"/>
   {Array.from({length:13},(_,i)=><Box key={i} p={[-.062+i*.01,.004,.003]} s={[i%3===1?.006:.003,.049,.003]} c="#273738"/>)}
   {state.read&&<Box p={[0,-.01,.009]} s={[.145,.004,.003]} c="#d0655e"/>}
  </group>
 </>;
}

export function EquipmentModel({id,at}:{id:EquipmentId;at:V3}){
 const state=useQa(s=>s.equipment),{camera,gl}=useThree();
 const world=useRef<THREE.Group>(null);
 const points=useMemo(()=>({eye:new THREE.Vector3(),tool:new THREE.Vector3()}),[]);
 const device=equipment[id],reading=equipmentReading(state,id);
 const canUse=()=>{
  if(!world.current)return false;
  (gl.xr.isPresenting?gl.xr.getCamera():camera).getWorldPosition(points.eye);
  world.current.getWorldPosition(points.tool);
  const current=useQa.getState();
  return qaInteractionAllowed()&&!current.paused&&current.area===device.room&&Math.hypot(points.eye.x-points.tool.x,points.eye.z-points.tool.z)<2.25;
 };
 return <group ref={world} position={at} name={'qa-equipment-'+id}>
  <JourneyTouchTarget id={'qa-equipment-'+id} label={'Gunakan '+device.title.toLowerCase()} canActivate={canUse} onSelect={()=>useQa.getState().open(device.room,'equipment')}>
   {id==='scanner'&&<DeskScanner state={state.scanner}/>}
   {id==='recorder'&&<Recorder state={state.recorder}/>}
   {id==='calibrator'&&<Calibrator state={state.calibrator}/>}
   {id==='reader'&&<LabelReader state={state.reader}/>}
   <Box p={[0,.067,.376]} s={[.56,.13,.12]} c="#164f60"/>
   <Label at={[0,.081,.439]} lines={['GUNAKAN ALAT']} w={.53} h={.064} bg="#164f60" color="#c8eee8"/>
  </JourneyTouchTarget>
  <Label at={[0,.404,-.27]} lines={[device.title,reading.title]} w={.83} h={.175} bg="#163846"/>
 </group>;
}
