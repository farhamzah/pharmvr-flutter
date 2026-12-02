import {useLayoutEffect,useRef} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import {Group,MathUtils} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {FormulationButton,FormulationConsole,MachineGuard,StainlessBox,Steel,useFormulationMotion,type FormulationLifecycleProps,type XYZ} from './FormulationHardware';

const stations=[
 {label:'PISAHKAN',at:[-.62,1.60,.21]},{label:'ISI',at:[-.06,1.60,.37]},
 {label:'TUTUP',at:[.58,1.60,.24]},{label:'SORTIR',at:[1.08,.99,.78]},
] as const;
const rotation=Math.PI/4;

function Capsule({body,cap,color,at=[0,0,0],open=false,pellet=false}:{body:string;cap:string;color:string;at?:XYZ;open?:boolean;pellet?:boolean}){
 const r=.052,h=.105;
 return <group position={at}>
  <mesh position={[0,-.037,0]}><cylinderGeometry args={[r,r,h,16,1,true]}/><meshPhysicalMaterial color={body} side={2} roughness={.34} clearcoat={.36}/></mesh>
  <mesh position={[0,-.089,0]}><sphereGeometry args={[r,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2]}/><meshStandardMaterial color={body} roughness={.35}/></mesh>
  {open&&<mesh position={[0,.007,0]}><cylinderGeometry args={[r*.76,r*.76,.026,14]}/><meshStandardMaterial color={color} roughness={.76}/></mesh>}
  {open&&pellet&&[-1,0,1].map(i=><mesh key={i} position={[i*.023,.025,(i%2)*.012]}>
   <sphereGeometry args={[.015,10,7]}/><meshStandardMaterial color={color} roughness={.57}/>
  </mesh>)}
  <group position={[0,open?.134:.044,0]}>
   <mesh position={[0,-.005,0]}><cylinderGeometry args={[r*1.07,r*1.07,.076,16]}/><meshPhysicalMaterial color={cap} roughness={.30} clearcoat={.40}/></mesh>
   <mesh position={[0,.032,0]}><sphereGeometry args={[r*1.07,16,8,0,Math.PI*2,0,Math.PI/2]}/><meshPhysicalMaterial color={cap} roughness={.30} clearcoat={.40}/></mesh>
  </group>
 </group>;
}

export default function CapsulePracticeModel({id,run,active,onOperate,onReady}:FormulationLifecycleProps){
 const f=run.formulation!,machine={id,run,active,send:(action:Parameters<typeof onOperate>[1])=>onOperate(id,action)};
 const turret=useRef<Group>(null),dose=useRef<Group>(null),closure=useRef<Group>(null),output=useRef<Group>(null),pockets=useRef<(Group|null)[]>([]);
 const shells=f.variant===1?['#f0dec2','#396f8a']:['#ebf2f3','#1b8980'];
 const color=f.variant===1?'#d89948':'#e8d0ac';
 useLayoutEffect(()=>{onReady(true);return()=>onReady(false);},[onReady]);
 useFormulationMotion(run,active,15/f.values[0],machine.send,(step,phase)=>{
  const spin=MathUtils.smoothstep(phase,0,.71);
  if(turret.current){
   turret.current.rotation.y=(step+spin)*rotation;
   turret.current.userData.steps=step;turret.current.userData.phase=phase;
  }
  const press=Math.sin(Math.PI*MathUtils.smoothstep(phase,.62,1));
  if(dose.current)dose.current.position.y=1.63-.148*press;
  if(closure.current)closure.current.position.y=1.55-.09*press;
  for(let i=0;i<pockets.current.length;i++){
   const pocket=pockets.current[i];
   if(pocket)pocket.position.y=(i===((3-step+16)%8)?.013*press:0);
  }
  if(output.current){
   const u=run.running?MathUtils.smoothstep(phase,.05,.72):.46;
   output.current.position.set(.75+u*.57,.95-u*.27,.49+u*.30+(f.lastRejected?u*.16:0));
   output.current.rotation.set(Math.PI/2,u*.5,.2);
  }
 });
 return <group name="LGTC.Formulation.CapsuleFiller">
  <StainlessBox at={[0,.063,.02]} size={[3.45,.12,1.63]}/>
  <StainlessBox at={[-.23,.53,.008]} size={[2.56,.84,1.28]}/>
  <StainlessBox at={[-.23,.97,.008]} size={[2.72,.091,1.40]}/>
  {[-.96,-.26,.49].map(x=><group key={x}>
   <StainlessBox at={[x,.61,.661]} size={[.63,.59,.035]} dark/>
   <StainlessBox at={[x+.22,.63,.692]} size={[.054,.11,.035]}/>
   {[-.034,0,.034].map(y=><StainlessBox key={y} at={[x-.10,.58+y,.683]} size={[.22,.011,.017]}/>)}
  </group>)}
  {[-1.53,1.08].flatMap(x=>[-.63,.61].map(z=><StainlessBox key={x+':'+z} at={[x,1.58,z]} size={[.055,1.26,.056]} dark/>))}
  {[-.62,.61].map(z=><StainlessBox key={z} at={[-.23,2.18,z]} size={[2.67,.063,.059]} dark/>)}
  <StainlessBox at={[-.22,1.56,-.64]} size={[2.48,1.09,.055]} dark/>
  {[-1.54,1.08].map(x=><mesh key={x} position={[x,1.57,-.022]} raycast={()=>{}}>
   <boxGeometry args={[.012,1.13,1.19]}/><meshPhysicalMaterial color="#97c9d7" transparent depthWrite={false} opacity={.13} roughness={.24}/>
  </mesh>)}
  <MachineGuard machine={machine} width={2.61} height={1.16} base={.996} z={.63}/>
  <StainlessBox at={[-.23,2.21,-.011]} size={[2.75,.099,1.34]}/>
  <CanvasSign text="PHARMVR · CAPSULE FILLER" width={1.21} height={.13} position={[-.24,2.22,.68]} bg="#14485d"/>
  <group position={[-1.43,2.33,-.27]}>
   <mesh><cylinderGeometry args={[.048,.048,.25,15]}/><Steel dark/></mesh>
   {['#48917a','#b89658','#a75153'].map((c,i)=><mesh key={c} position={[0,.04+i*.06,0]}>
    <cylinderGeometry args={[.052,.052,.053,16]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={(run.running?i===0:i===1)?.55:.04}/>
   </mesh>)}
  </group>
  <group position={[-.91,2.24,-.29]}>
   <mesh position={[0,.221,0]}><cylinderGeometry args={[.25,.094,.42,28,1,true]}/><meshPhysicalMaterial color="#c4d2d9" metalness={.75} roughness={.32} side={2}/></mesh>
   <mesh position={[0,.437,0]}><cylinderGeometry args={[.259,.261,.043,28]}/><Steel bright/></mesh>
   <Text position={[0,.20,.189]} fontSize={.047} color="#203645">CANGKANG</Text>
  </group>
  <FormulationButton {...machine} action="load" name="Load">
   <group position={[.44,2.21,-.24]}>
    <mesh position={[0,.199,0]}><cylinderGeometry args={[.226,.077,.36,28]}/><Steel bright/></mesh>
    <mesh position={[0,.389,0]}><cylinderGeometry args={[.234,.234,.037,28]}/><Steel/></mesh>
    <mesh position={[0,.103,.106]}><boxGeometry args={[.119,.12,.026]}/><meshStandardMaterial color={run.sample?color:'#3b6377'} roughness={.47}/></mesh>
    <Text position={[0,.251,.177]} fontSize={.047} color="#253a47">BAHAN</Text>
   </group>
  </FormulationButton>
  <group ref={turret} position={[-.22,1.158,-.016]} name="LGTC.Formulation.Turret">
   <mesh position={[0,-.096,0]}><cylinderGeometry args={[.674,.704,.172,42]}/><Steel dark/></mesh>
   <mesh><cylinderGeometry args={[.684,.684,.075,42]}/><Steel bright/></mesh>
   <mesh position={[0,.045,0]}><cylinderGeometry args={[.224,.254,.066,26]}/><Steel/></mesh>
   <mesh position={[0,.087,0]}><cylinderGeometry args={[.103,.112,.065,19]}/><Steel dark/></mesh>
   {Array.from({length:8},(_,i)=><group key={i} position={[.534*Math.cos(i*rotation),.055,.534*Math.sin(i*rotation)]}>
    <mesh><cylinderGeometry args={[.085,.078,.052,16]}/><Steel dark/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,.029,0]}><torusGeometry args={[.064,.009,8,16]}/><Steel bright/></mesh>
    <group ref={o=>{pockets.current[i]=o;}} visible={run.sample} scale={1.04+(1-f.values[2])*.075}>
     <Capsule at={[0,.096,0]} body={shells[0]} cap={shells[1]} color={color} open={f.cutaway&&(i+f.step+1)%8>=4&&(i+f.step+1)%8<=6} pellet={f.variant===1}/>
    </group>
   </group>)}
  </group>
  <group ref={dose} position={[-.26,1.63,.408]}>
   <mesh><cylinderGeometry args={[.102,.102,.205,18]}/><Steel bright/></mesh>
   <mesh position={[0,-.135,0]}><cylinderGeometry args={[.036,.036,.109,16]}/><Steel dark/></mesh>
  </group>
  <group ref={closure} position={[.34,1.55,.335]}>
   <mesh><cylinderGeometry args={[.094,.094,.185,18]}/><Steel bright/></mesh>
   <mesh position={[0,-.125,0]}><cylinderGeometry args={[.044,.044,.082,16]}/><Steel dark/></mesh>
  </group>
  <group visible={f.cutaway}>
   {stations.map(station=><CanvasSign key={station.label} text={station.label} width={.36} height={.088} position={[...station.at]} bg="#124f62"/>)}
  </group>
  <StainlessBox at={[.994,.942,.508]} size={[.61,.085,.295]} dark/>
  <StainlessBox at={[1.046,.987,.533]} size={[.32,.025,.203]}/>
  <StainlessBox at={[1.21,.57,.71]} size={[.71,.084,.43]}/>
  {[-1,1].map(side=><group key={side} position={[1.21,.607,.71+side*.125]}>
   <RoundedBox args={[.28,.076,.204]} radius={.026} smoothness={2}><meshStandardMaterial color={side===1?'#9f4a55':'#407e70'} roughness={.55}/></RoundedBox>
   <Text position={[0,.002,.104]} fontSize={.029} color="#fbf7ed">{side===1?'SORTIR':'LULUS'}</Text>
   {(side===1?f.rejected:f.accepted)>0&&<group position={[.04,.045,.034]} rotation={[Math.PI/2,0,0]} scale={.69}><Capsule body={shells[0]} cap={shells[1]} color={color}/></group>}
  </group>)}
  <group ref={output} position={[1.13,.77,.68]} rotation={[Math.PI/2,0,0]} visible={f.lastMass!==undefined} name="LGTC.Formulation.CapsuleOutput">
   <Capsule body={shells[0]} cap={shells[1]} color={color}/>
  </group>
  <FormulationConsole machine={machine} at={[1.46,1.46,.78]} rotation={-.15}/>
 </group>;
}
