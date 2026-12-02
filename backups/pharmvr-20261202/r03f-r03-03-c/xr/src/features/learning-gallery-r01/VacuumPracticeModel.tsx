import {useLayoutEffect,useMemo,useRef} from 'react';
import {Group,InstancedMesh,Object3D} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {FormulationButton,FormulationConsole,StainlessBox,Steel,useFormulationMotion,type FormulationLifecycleProps,type XYZ} from './FormulationHardware';
import {JacketedTank,Paddle,ProcessPipe,TankLiquid,TankMotor} from './TankParts';

const gasLine:XYZ[]=[[.365,1.745,-.22],[.55,1.94,-.25],[.87,1.94,-.26],[1.13,1.74,-.22],[1.15,.85,.09],[1.165,.49,.30]];
const returnLine:XYZ[]=[[-.17,.341,-.03],[-.42,.257,.17],[-.87,.286,.18],[-1.07,.58,.15],[-1.05,1.13,.06],[-.91,1.365,.012],[-.598,1.39,.01]];
const bubbleCount=58;

export default function VacuumPracticeModel({id,run,active,onOperate,onReady}:FormulationLifecycleProps){
 const f=run.formulation!,batch=f.vacuum!,machine={id,run,active,send:(action:Parameters<typeof onOperate>[1])=>onOperate(id,action)};
 const scraper=useRef<Group>(null),highShear=useRef<Group>(null),bubbles=useRef<InstancedMesh>(null),orbit=useRef(0);
 const shape=useMemo(()=>new Object3D(),[]);
 useLayoutEffect(()=>{onReady(true);return()=>onReady(false);},[onReady]);
 useFormulationMotion(run,active,1.26,machine.send,(step,fraction)=>{
  if(scraper.current)scraper.current.userData.steps=step+fraction;
 });
 usePresentationFrame((_,dt)=>{
  if(!active||document.hidden)return;
  if(run.running){
   orbit.current+=dt;
   if(scraper.current)scraper.current.rotation.y=(scraper.current.rotation.y+dt*f.values[0]*.073)%(Math.PI*2);
   if(highShear.current)highShear.current.rotation.y=(highShear.current.rotation.y+dt*f.values[1]*.0048)%(Math.PI*2);
  }
  const field=bubbles.current;if(!field)return;
  for(let i=0;i<bubbleCount;i++){
   const a=i*2.397+orbit.current*.44,r=.11+.41*((i%11)/11);
   const drift=(i*.387+orbit.current*(.23+(i%8)*.024))%1;
   shape.position.set(r*Math.cos(a),.60+.58*drift,r*Math.sin(a));
   shape.scale.setScalar(run.sample&&i<bubbleCount*batch.air/100?.42+((i*17)%9)*.106:0);
   shape.updateMatrix();field.setMatrixAt(i,shape.matrix);
  }
  field.instanceMatrix.needsUpdate=true;
 });
 const gasFlow=run.running&&batch.enabled,pressure=Math.round(batch.pressure);
 return <group name="LGTC.Formulation.VacuumMixer">
  <StainlessBox at={[0,.048,.05]} size={[3.62,.092,1.82]}/>
  <JacketedTank machine={machine} tag="VACUUM MIXER">
   <group ref={scraper} name="LGTC.Formulation.Scraper"><Paddle radius={.492} scraper/></group>
   <group ref={highShear} position={[.041,.649,-.039]} name="LGTC.Formulation.Homogenizer">
    <mesh><cylinderGeometry args={[.142,.145,.065,22]}/><Steel dark/></mesh>
    {Array.from({length:8},(_,i)=><group key={i} rotation={[0,i*Math.PI/4,0]}>
     <StainlessBox at={[.126,.04,0]} size={[.14,.031,.038]}/>
    </group>)}
   </group>
   <TankLiquid color={batch.dispersion>82?'#eadcba':'#d8ad83'} level={run.sample?.59:0} visible={f.cutaway}/>
   <instancedMesh ref={bubbles} args={[undefined,undefined,bubbleCount]} frustumCulled={false} visible={f.cutaway&&run.sample}
    raycast={()=>{}} name="LGTC.Formulation.VacuumBubbles">
    <sphereGeometry args={[.027,11,8]}/>
    <meshPhysicalMaterial color="#f4fcff" metalness={.14} roughness={.17} transparent opacity={.72} depthWrite={false}/>
   </instancedMesh>
  </JacketedTank>
  <ProcessPipe points={gasLine} radius={.039} flow={gasFlow} active={active} color="#bceefa"/>
  <ProcessPipe points={returnLine} flow={run.running} active={active} color="#eac584"/>
  <StainlessBox at={[1.14,.18,.19]} size={[.66,.24,.52]} dark/>
  <TankMotor at={[1.16,.47,.18]} accent="#49698a"/>
  <CanvasSign text="POMPA VAKUM" width={.49} height={.115} position={[1.125,.229,.462]} bg="#18526a"/>
  <group position={[.90,1.23,.50]} name="LGTC.Formulation.VacuumGauge">
   <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.167,.167,.067,27]}/><Steel dark/></mesh>
   <mesh position={[0,0,.036]}><circleGeometry args={[.145,28]}/><meshStandardMaterial color="#dce9eb" roughness={.34}/></mesh>
   {[-1,0,1].map(i=><mesh key={i} position={[i*.106,.032,.039]} rotation={[0,0,-i*.71]}>
    <boxGeometry args={[.009,.026,.007]}/><meshBasicMaterial color="#365267"/>
   </mesh>)}
   <group rotation={[0,0,(101-pressure)/80*2.3-1.15]}>
    <mesh position={[0,.046,.052]}><boxGeometry args={[.012,.126,.014]}/><meshBasicMaterial color="#b25c46"/></mesh>
   </group>
   <CanvasSign text={pressure+' kPa abs.'} width={.247} height={.062} position={[0,-.070,.058]} bg="#17475f"/>
  </group>
  <FormulationButton {...machine} action="form-vacuum" name="VacuumValve">
   <group position={[1.13,.83,.213]}>
    <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.083,.083,.084,19]}/>
     <meshStandardMaterial color={batch.enabled?'#2b8e7c':'#946e44'} roughness={.45} metalness={.51}/></mesh>
    <StainlessBox at={[.012,0,.071]} size={[.15,.034,.045]}/>
   </group>
  </FormulationButton>
  <FormulationButton {...machine} action="form-vent" name="VentValve">
   <group position={[.72,1.939,-.23]}>
    <mesh><cylinderGeometry args={[.072,.072,.043,18]}/><meshStandardMaterial color="#b8864d" roughness={.49} metalness={.43}/></mesh>
    <StainlessBox at={[0,.036,0]} size={[.120,.039,.052]}/>
   </group>
  </FormulationButton>
  <FormulationConsole machine={machine} at={[1.37,1.60,.77]} rotation={-.16}/>
  {f.cutaway&&<>
   <CanvasSign text="SCRAPER" sub="Menggerakkan massa dekat dinding" width={.54} height={.145} position={[-.737,1.42,.53]} bg="#18536b"/>
   <CanvasSign text="HOMOGENIZER" sub="Rotor-stator pada dasar" width={.55} height={.139} position={[-.92,.73,.43]} bg="#18536b"/>
  </>}
 </group>;
}
