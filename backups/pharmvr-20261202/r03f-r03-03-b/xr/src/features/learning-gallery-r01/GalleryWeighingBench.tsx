import {useLayoutEffect,useRef,type RefObject} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import {type Group,MathUtils,Vector3} from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {PrecisionScale,WeighingTable,WeighingDemoBoat} from '../../components/weighing/props/WeighingProps';
import {BalanceTarget,type BalanceModelControls} from '../../components/weighing/props/BalancePracticeModel';
import {BALANCE_DOSE_MS,balanceKinds,balanceMaterial,balanceProfiles,balanceReceiptFields,isBalanceKind,type BalanceKind} from '../../components/weighing/balancePractice';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {jarPowder,panRest,spatulaRest,vesselRest} from './balanceGrabGeometry';
import {useGalleryBalanceGrab} from './useGalleryBalanceGrab';
import {balanceBenchSide,BENCH_OPERATOR_LOCAL_Z} from './weighingBenchLayout';
import type {GalleryMachineControls,GalleryRun} from './galleryEquipment';

function MaterialJar(){
 return <group position={[jarPowder[0],.89,jarPowder[2]]} name="LGTC.Weighing.MaterialJar">
  <RoundedBox args={[.144,.106,.126]} position={[0,.061,0]} radius={.014} smoothness={4} castShadow>
   <meshPhysicalMaterial color="#966027" roughness={.37} metalness={.07} clearcoat={.24}/>
  </RoundedBox>
  <mesh position={[0,.118,0]} rotation={[-Math.PI/2,0,0]}>
   <torusGeometry args={[.066,.008,8,32]}/><meshStandardMaterial color="#b69868" roughness={.33}/>
  </mesh>
  {[.105,.112].map(y=><mesh key={y} position={[0,y,0]} rotation={[-Math.PI/2,0,0]}>
   <torusGeometry args={[.070,.0024,6,32]}/><meshStandardMaterial color="#c1a47b" roughness={.44}/>
  </mesh>)}
  <mesh position={[0,.111,0]} scale={[1,.12,1]} name="LGTC.Weighing.JarPowder">
   <sphereGeometry args={[.060,20,10]}/><meshStandardMaterial color="#e9debf" roughness={.99}/>
  </mesh>
  <RoundedBox args={[.133,.073,.005]} position={[0,.058,.064]} radius={.004} smoothness={2}>
   <meshStandardMaterial color="#f8f5ea" roughness={.82}/>
  </RoundedBox>
  <group position={[-.059,.088,.068]}>
   <Text fontSize={.0112} maxWidth={.12} lineHeight={1.02} anchorX="left" anchorY="top" fontWeight="bold" color="#1a3846">
    {balanceMaterial.name}
   </Text>
   <Text position={[0,-.037,0]} fontSize={.0095} anchorX="left" color="#304956">{balanceMaterial.code}</Text>
   <Text position={[0,-.049,0]} fontSize={.0086} anchorX="left" color="#304956">{balanceMaterial.lot}</Text>
   <Text position={[0,-.061,0]} fontSize={.0086} anchorX="left" color="#304956">{balanceMaterial.analysis}</Text>
  </group>
  <mesh position={[.142,.012,.026]}>
   <cylinderGeometry args={[.054,.055,.019,24]}/><meshStandardMaterial color="#283f49" roughness={.61}/>
  </mesh>
  <mesh position={[.142,.022,.026]} rotation={[-Math.PI/2,0,0]}>
   <torusGeometry args={[.045,.002,6,24]}/><meshStandardMaterial color="#5c7076" roughness={.5}/>
  </mesh>
 </group>;
}

function ThermalPrinter({demo}:{demo:BalanceModelControls}){
 const receipt=demo.state.receipt,paper=useRef<Group>(null),motion=useRef(0);
 const serial=receipt?.serial;
 useLayoutEffect(()=>{
  motion.current=0;
  if(paper.current){paper.current.scale.y=.015;paper.current.position.y=.003;}
 },[serial]);
 usePresentationFrame((_,dt)=>{
  if(!paper.current||!receipt||motion.current>=1)return;
  motion.current=Math.min(1,motion.current+dt/.74);
  const feed=MathUtils.smoothstep(motion.current,0,1);
  paper.current.scale.y=Math.max(.015,feed);
  paper.current.position.y=feed*.122;
 });
 return <group position={[-.475,.89,-.119]} name="LGTC.Weighing.Printer">
  <RoundedBox args={[.227,.102,.163]} position={[0,.052,0]} radius={.018} smoothness={3} castShadow>
   <meshStandardMaterial color="#32464f" roughness={.51} metalness={.27}/>
  </RoundedBox>
  <RoundedBox args={[.214,.034,.155]} position={[0,.097,-.002]} radius={.011} smoothness={3}>
   <meshStandardMaterial color="#e3eaed" roughness={.48} metalness={.17}/>
  </RoundedBox>
  <mesh position={[0,.115,.038]}><boxGeometry args={[.152,.003,.012]}/><meshStandardMaterial color="#1b2a30" roughness={.65}/></mesh>
  <Text position={[-.08,.056,.085]} fontSize={.012} anchorX="left" color="#e4f0f3" fontWeight="bold">PRINTER</Text>
  <BalanceTarget demo={demo} action="print-weight" label="Cetak hasil latihan">
   <RoundedBox name="LGTC.Weighing.Print" args={[.066,.039,.012]} position={[.063,.054,.084]} radius={.006} smoothness={2}>
    <meshStandardMaterial color={demo.state.recorded===undefined?'#455762':'#227767'} roughness={.51}/>
   </RoundedBox>
   <Text position={[.063,.054,.092]} color="#f8fafa" fontSize={.0107}>CETAK</Text>
  </BalanceTarget>
  <mesh position={[-.079,.033,.084]}><circleGeometry args={[.005,12]}/><meshBasicMaterial color={receipt?'#8ee1b9':'#92aab0'}/></mesh>
  {receipt&&<group position={[0,.118,.04]} rotation={[-.18,0,0]} name="LGTC.Weighing.Receipt">
   <group ref={paper}>
    <RoundedBox args={[.193,.244,.003]} radius={.001} smoothness={2} name="LGTC.Weighing.PrintedPaper">
     <meshStandardMaterial color="#fffdf1" roughness={.93}/>
    </RoundedBox>
    <Text position={[-.085,.105,.003]} anchorX="left" fontSize={.012} fontWeight="bold" color="#142f3a">{'LABEL LATIHAN #'+receipt.serial}</Text>
    <Text position={[-.085,.083,.003]} anchorX="left" fontSize={.010} fontWeight="bold" color="#142f3a">{balanceMaterial.name}</Text>
    {balanceReceiptFields(demo.kind,receipt).map(({label,value},i)=><Text key={label}
     position={[-.085,.059-i*.019,.003]} anchorX="left" fontSize={i===4?.011:.0087} fontWeight={i===4?'bold':'normal'}
     name={i===4?'LGTC.Weighing.PrintedMass':undefined} color="#1b3b48">{label+'  '+value}</Text>)}
   </group>
  </group>}
 </group>;
}

function RestPad({x,z,width,label}:{x:number;z:number;width:number;label:string}){
 return <group position={[x,.894,z]}>
  <RoundedBox args={[width,.008,.219]} radius={.003} smoothness={2} receiveShadow>
   <meshStandardMaterial color="#50676e" roughness={.80}/>
  </RoundedBox>
  <Text position={[0,.006,.090]} rotation={[-Math.PI/2,0,0]} fontSize={.011} color="#eef8fa" fontWeight="bold">{label}</Text>
 </group>;
}

function BenchTools({demo,station}:{demo:BalanceModelControls;station:RefObject<Group>}){
 const vessel=useRef<Group>(null),spatula=useRef<Group>(null),spoonPowder=useRef<Group>(null),falling=useRef<Group>(null);
 const held=useGalleryBalanceGrab(demo,{station,vessel,spatula,spoonPowder});
 const poseTime=useRef(1),doseTime=useRef(1);
 const panPosition=useRef(new Vector3(...panRest)),vesselPosition=useRef(new Vector3(...vesselRest));
 const onPan=demo.state.boatOnPan,dose=demo.state.dose;
 const initialBoat=useRef(onPan?panRest:vesselRest);
 useLayoutEffect(()=>{
  const boat=vessel.current;
  if(!boat||held.current?.tool==='vessel')return;
  const target=onPan?panPosition.current:vesselPosition.current;
  poseTime.current=boat.position.distanceTo(target)<.02?1:0;
 },[onPan,held]);
 useLayoutEffect(()=>{
  doseTime.current=dose?0:1;
  if(falling.current)falling.current.visible=false;
  if(!dose&&spatula.current&&!held.current){
   spatula.current.position.fromArray(spatulaRest);
   spatula.current.rotation.set(0,Math.PI/2,0);
  }
 },[dose,demo.state.revision,held]);
 usePresentationFrame((_,dt)=>{
  const boat=vessel.current,tool=spatula.current,powder=falling.current;
  if(boat&&poseTime.current<1&&held.current?.tool!=='vessel'){
   poseTime.current=Math.min(1,poseTime.current+dt/.40);
   const t=onPan?poseTime.current:1-poseTime.current;
   boat.position.lerpVectors(vesselPosition.current,panPosition.current,t);
   boat.position.y+=Math.sin(Math.PI*t)*.081;
  }
  if(!tool||!dose||doseTime.current>=1||held.current)return;
  doseTime.current=Math.min(1,doseTime.current+dt/(BALANCE_DOSE_MS/1000));
  const t=doseTime.current;
  const dip=Math.sin(Math.PI*Math.min(1,t/.28));
  const swing=Math.sin(Math.PI*MathUtils.clamp((t-.20)/.80,0,1));
  const toward=Math.min(1,swing*1.16);
  const aim=dose==='add'?toward:Math.sin(Math.PI*t);
  tool.position.set(MathUtils.lerp(spatulaRest[0],.077,aim),spatulaRest[1]+dip*.118+aim*.225,MathUtils.lerp(spatulaRest[2]-.066*dip,.12,aim));
  tool.rotation.set(0,MathUtils.lerp(Math.PI/2,Math.PI,aim),.38*aim);
  if(powder){
   const fall=MathUtils.clamp((t-.48)/.22,0,1);
   powder.visible=dose==='add'&&fall>0&&fall<1;
   powder.position.y=.11*(1-fall*fall);
  }
 });
 const spec=balanceProfiles[demo.kind];
 return <>
  <RestPad x={-.415} z={.179} width={.232} label="WADAH"/>
  <RestPad x={.442} z={.199} width={.269} label="BAHAN / SPATULA"/>
  <BalanceTarget demo={demo} action="load" label={onPan?'Angkat wadah':'Letakkan wadah di piring timbang'}>
   <group ref={vessel} position={initialBoat.current} scale={demo.kind==='analytical'?.70:.93} name={onPan?'LGTC.Weighing.OnPan':'LGTC.Weighing.StandbyBoat'}>
    <WeighingDemoBoat portion={demo.state.material/(2*spec.target)}/>
   </group>
  </BalanceTarget>
  <MaterialJar/>
  <BalanceTarget demo={demo} action="weigh" label="Tambah satu takaran dengan spatula">
   <group ref={spatula} name="LGTC.Weighing.Spatula" position={spatulaRest} rotation={[0,Math.PI/2,0]}>
    <RoundedBox args={[.102,.014,.026]} radius={.005} smoothness={3} position={[-.046,.002,0]}>
     <meshStandardMaterial color="#acbbc1" metalness={.82} roughness={.37}/>
    </RoundedBox>
    <RoundedBox args={[.053,.010,.068]} radius={.0045} smoothness={3} position={[.033,.002,0]}>
     <meshStandardMaterial color="#bac8cb" metalness={.80} roughness={.28}/>
    </RoundedBox>
    <mesh position={[.063,.003,0]} scale={[1,.27,.68]}>
     <sphereGeometry args={[.029,20,10]}/><meshStandardMaterial color="#d0dade" metalness={.79} roughness={.34}/>
    </mesh>
    <group ref={spoonPowder} position={[.063,.012,0]} visible={false}>
     <mesh scale={[1,.23,.59]}><sphereGeometry args={[.023,14,8]}/><meshStandardMaterial color="#e8ddbb" roughness={.99}/></mesh>
    </group>
   </group>
  </BalanceTarget>
  <group position={[0,1.070,.12]}>
   <group ref={falling} visible={false}>{Array.from({length:8},(_,i)=><mesh key={i}
    position={[Math.sin(i*2.4)*.015,i*.006,Math.cos(i*2.4)*.012]}>
    <sphereGeometry args={[.0028,7,5]}/><meshStandardMaterial color="#f2dfa6" roughness={.95}/>
   </mesh>)}</group>
  </group>
 </>;
}

function BenchInstrument({kind,state,focused,active,onOperate}:{kind:BalanceKind;state:GalleryRun;focused?:BalanceKind;active:boolean;onOperate?:GalleryMachineControls}){
 const station=useRef<Group>(null),balance=state.balances?.[kind];
 if(!balance)return null;
 const spec=balanceProfiles[kind],demo:BalanceModelControls={kind,state:balance,active:active&&focused===kind,command:action=>onOperate?.('weighing',action)};
 const equipment=<group name={'LGTC.Weighing.Station.'+kind} position={[balanceBenchSide(kind),0,0]}>
  <group position={[0,.89,0]} scale={1.30}><group ref={station} position={[0,-.89,0]}>
   <PrecisionScale demo={demo}/>
   <BenchTools station={station} demo={demo}/>
   <ThermalPrinter demo={demo}/>
  </group></group>
  <CanvasSign text={spec.name.toUpperCase()} sub={spec.decimals+' DESIMAL · '+spec.readability} width={1.52} height={.166} position={[0,.780,.514]} bg={kind==='analytical'?'#195663':'#244863'}/>
 </group>;
 return focused===kind?equipment:
  <UnifiedInteractable ui id={'lgtc-weigh-focus-'+kind} label={'Fokus '+spec.name.toLowerCase()} disabled={!active} onSelect={()=>onOperate?.('weighing',kind==='precision'?'focus-precision':'focus-analytical')}>
   {equipment}
  </UnifiedInteractable>;
}

export function GalleryWeighingBench({state,active,onOperate}:{state:GalleryRun;active:boolean;onOperate?:GalleryMachineControls}){
 const focus=isBalanceKind(state.device)?state.device:undefined;
 return <group name="LGTC.Weighing.Bench">
  <group scale={[1.98,1,1.26]}><WeighingTable stainless/></group>
  {balanceKinds.map(kind=>(!focus||focus===kind)&&<BenchInstrument key={kind} kind={kind} state={state} focused={focus} active={active} onOperate={onOperate}/>)}
  {focus&&<pointLight position={[balanceBenchSide(focus)+.28,1.84,1.07]} intensity={3.1} distance={3.1} color="#eefaff"/>}
  {balanceKinds.filter(kind=>!focus||kind===focus).map(kind=><group key={kind} position={[balanceBenchSide(kind),.012,BENCH_OPERATOR_LOCAL_Z]} rotation={[-Math.PI/2,0,0]}>
   <CanvasSign text="TITIK OPERATOR" width={.88} height={.24} position={[0,0,0]} bg="#205869"/>
  </group>)}
 </group>;
}
