import {useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Group,InstancedMesh,MathUtils,Object3D} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {FormulationButton,FormulationConsole,StainlessBox,Steel,useFormulationMotion,type FormulationLifecycleProps,type XYZ} from './FormulationHardware';
import {InspectionTag,JacketedTank,Paddle,ProcessPipe,TankLiquid,TankMotor} from './TankParts';

const loopPipe:XYZ[]=[[-.19,.33,.21],[-.39,.234,.56],[-.91,.243,.55],[-1.12,.34,.40],[-1.11,1.35,.36],[-.85,1.51,.22],[-.568,1.53,.09]];
const dispatchPipe:XYZ[]=[[.22,.31,.06],[.44,.266,.29],[.75,.263,.28],[1.09,.44,.20],[1.15,1.10,.12],[1.347,1.14,.045]];
const beads=73;

export default function SyrupPracticeModel({id,run,active,onOperate,onReady}:FormulationLifecycleProps){
 const f=run.formulation!,liquid=f.liquid!,machine={id,run,active,send:(action:Parameters<typeof onOperate>[1])=>onOperate(id,action)};
 const shaft=useRef<Group>(null),particles=useRef<InstancedMesh>(null),flowSeconds=useRef(0);
 const model=useMemo(()=>new Object3D(),[]);
 const [transfer,setTransfer]=useState(0);
 useLayoutEffect(()=>{onReady(true);return()=>onReady(false);},[onReady]);
 useFormulationMotion(run,active,f.values[2]/40,machine.send,(step,fraction)=>{
  if(shaft.current)shaft.current.userData.steps=step+(fraction||0);
 });
 usePresentationFrame((_,dt)=>{
  if(!active||document.hidden)return;
  if(liquid.transferred)flowSeconds.current=Math.min(3.7,flowSeconds.current+dt);else flowSeconds.current=0;
  const volume=Math.round((flowSeconds.current/3.7)*20)/20;
  if(transfer!==volume)setTransfer(volume);
  const part=shaft.current;
  if(part&&run.running)part.rotation.y=(part.rotation.y+f.values[0]*Math.PI/30*dt*.53)%(2*Math.PI);
  const bed=particles.current;if(!bed)return;
  const left=1-liquid.dissolved/100;
  for(let i=0;i<beads;i++){
   const a=i*2.399+(part?.rotation.y??0)*(.22+(i%8)*.10);
   const radius=.09+.41*((i%17)/17);
   const float=run.running?Math.sin(a*2+(i%7))*.044:0;
   model.position.set(Math.sin(a)*radius,.626+(i%8)*.031+(1-left)*.136+float,Math.cos(a)*radius);
   model.scale.setScalar(run.sample&&!liquid.transferred&&i/beads<left?.72+((i*7)%10)*.053:0);
   model.updateMatrix();bed.setMatrixAt(i,model.matrix);
  }
  bed.instanceMatrix.needsUpdate=true;
 });
 const fill=liquid.water?(run.sample?.60:.48):0,flow=liquid.loop&&run.running;
 return <group name="LGTC.Formulation.SyrupTank">
  <StainlessBox at={[0,.05,.11]} size={[3.65,.095,1.77]}/>
  <JacketedTank machine={machine} tag="TANGKI SIRUP">
   <group ref={shaft} name="LGTC.Formulation.Agitator"><Paddle/></group>
   <TankLiquid color={run.sample?'#e2aa49':'#7acadd'} level={Math.max(0,fill*(1-transfer))} visible={f.cutaway}/>
   <instancedMesh ref={particles} args={[undefined,undefined,beads]} frustumCulled={false} visible={f.cutaway&&run.sample&&!liquid.transferred} raycast={()=>{}} name="LGTC.Formulation.SyrupParticles">
    <dodecahedronGeometry args={[.021,0]}/><meshStandardMaterial color="#f6e0af" roughness={.84}/>
   </instancedMesh>
  </JacketedTank>
  <ProcessPipe points={loopPipe} flow={flow} active={active}/>
  <ProcessPipe points={dispatchPipe} flow={liquid.transferred&&transfer<1} active={active}/>
  <StainlessBox at={[-.94,.121,.57]} size={[.53,.068,.392]}/>
  <TankMotor at={[-.908,.276,.557]} accent="#517a88"/>
  <FormulationButton {...machine} action="form-loop" name="RecirculationValve">
   <group position={[-1.098,.51,.425]} rotation={[Math.PI/2,0,0]}>
    <mesh><cylinderGeometry args={[.097,.097,.058,18]}/>
     <meshStandardMaterial color={liquid.loop?'#178875':'#93754d'} roughness={.46} metalness={.44}/>
    </mesh>
    <StainlessBox at={[.02,.055,0]} size={[.16,.034,.043]}/>
   </group>
  </FormulationButton>
  <group position={[1.342,0,0]} name="LGTC.Formulation.SyrupReceiver" userData={{received:transfer}}>
   <mesh position={[0,.60,0]}><cylinderGeometry args={[.305,.305,.80,29,1,true,f.cutaway?Math.PI/2:0,f.cutaway?Math.PI:Math.PI*2]}/>
    <meshPhysicalMaterial color="#adbfc7" metalness={.73} roughness={.3} side={2}/>
   </mesh>
   <mesh position={[0,1.018,0]}><cylinderGeometry args={[.26,.307,.08,29]}/><Steel bright/></mesh>
   <mesh position={[0,.197,0]}><cylinderGeometry args={[.307,.278,.075,29]}/><Steel bright/></mesh>
   <TankLiquid color="#dfa348" level={.56*transfer} detached vesselRadius={.265} visible={f.cutaway}/>
   <CanvasSign text="PENAMPUNG" width={.49} height={.107} position={[0,.936,.303]} bg="#164c5e"/>
  </group>
  <FormulationConsole machine={machine} at={[1.31,1.55,.68]} rotation={-.16}/>
  {f.cutaway&&<>
   <InspectionTag text="Agitator" at={[-.19,1.43,.657]}/>
   <CanvasSign text="SIRKULASI" sub={flow?'Pompa aktif':'Pompa siaga'} width={.49} height={.146} position={[-.995,.83,.552]} bg="#1b5366"/>
  </>}
 </group>;
}
