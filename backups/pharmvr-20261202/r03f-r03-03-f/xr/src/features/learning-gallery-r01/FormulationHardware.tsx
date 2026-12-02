import {RoundedBox,Text} from '@react-three/drei';
import {MathUtils,Group} from 'three';
import {useEffect,useRef,type ReactNode} from 'react';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {allowsGalleryCommand,type GalleryRun,type MachineCommand,type GalleryMachineControls} from './galleryEquipment';
import {FORMULATION,formulationAdjust,formulationControls,formulationNumber,formulationPages,formulationSettings,formulationStatus,type FormulationId} from './formulation';

export type XYZ=[number,number,number];
export type FormulationMachineProps={
 id:FormulationId;run:GalleryRun;active:boolean;send:(action:MachineCommand)=>void;
};

export function Steel({dark=false,bright=false}:{dark?:boolean;bright?:boolean}){
 return <meshPhysicalMaterial color={dark?'#596e79':bright?'#d0dce2':'#aabac2'}
  metalness={dark?.63:.82} roughness={dark?.36:.30} clearcoat={.14} clearcoatRoughness={.42}/>;
}

export function StainlessBox({at,size,dark=false}:{at:XYZ;size:XYZ;dark?:boolean}){
 return <RoundedBox args={size} position={at} radius={Math.min(.035,...size.map(n=>n*.24))} smoothness={2} castShadow>
  <Steel dark={dark}/>
 </RoundedBox>;
}

export function FormulationButton({run,active,send,action,name,children}:Pick<FormulationMachineProps,'run'|'active'|'send'>&{
 action:MachineCommand;name:string;children:ReactNode;
}){
 const label=[...formulationControls(run),...formulationPages,...formulationSettings(run)].find(item=>item.id===action)?.label??name;
 return <UnifiedInteractable ui id={'formulation-'+action} label={label} disabled={!active||!allowsGalleryCommand(run,action)} onSelect={()=>send(action)}>
  <group name={'LGTC.Formulation.'+name}>{children}</group>
 </UnifiedInteractable>;
}

function ConsoleKey({machine,action,name,title,at,tone='#235d70',width=.123,height=.070}:{
 machine:FormulationMachineProps;action:MachineCommand;name:string;title:string;at:XYZ;tone?:string;width?:number;height?:number;
}){
 const enabled=allowsGalleryCommand(machine.run,action);
 return <FormulationButton {...machine} action={action} name={'HMI.'+name}>
  <group position={at}>
   <RoundedBox args={[width,height,.025]} radius={.011} smoothness={2}><meshStandardMaterial color={enabled?tone:'#4b5c67'} roughness={.4}/></RoundedBox>
   <Text position={[0,0,.015]} fontSize={height<.060?.019:.027} color="#f2fcff" fontWeight={700}>{title}</Text>
  </group>
 </FormulationButton>;
}

export function FormulationConsole({machine,at,rotation=0}:{machine:FormulationMachineProps;at:XYZ;rotation?:number}){
 const {id,run}=machine,f=run.formulation!;
 const p=FORMULATION[id],parameterPage=f.view==='parameters';
 return <group position={at} rotation={[0,rotation,0]} name="LGTC.Formulation.HMI">
  <StainlessBox at={[0,-.46,-.055]} size={[.086,.79,.09]} dark/>
  <StainlessBox at={[0,0,0]} size={[.635,.473,.116]} dark/>
  {parameterPage?<>
   <StainlessBox at={[0,.102,.052]} size={[.546,.197,.027]} dark/>
   {p.params.map((item,i)=>{
    const y=.16-i*.056;
    return <group key={item.label}>
     <ConsoleKey machine={machine} action={formulationAdjust[i].less} name={'Less.'+i} title="−" at={[-.213,y,.080]} width={.067} height={.046}/>
     <Text position={[0,y,.076]} color="#f2fbff" fontSize={.022} fontWeight={650}>{item.label+' '+formulationNumber(item,f.values[i])}</Text>
     <ConsoleKey machine={machine} action={formulationAdjust[i].more} name={'More.'+i} title="+" at={[.213,y,.080]} width={.067} height={.046}/>
    </group>;
   })}
  </>:<CanvasSign text={formulationStatus(run).toUpperCase()} sub={p.machine} width={.55} height={.169} position={[0,.109,.062]} bg="#111e2a" fg={run.running?'#9ff3d4':'#d7eaf0'}/>}
  <ConsoleKey machine={machine} action="power" name="Power" title="DAYA" at={[-.200,-.035,.073]}/>
  <ConsoleKey machine={machine} action="start" name="Start" title="MULAI" at={[0,-.035,.073]} tone="#236d54"/>
  <ConsoleKey machine={machine} action="stop" name="Stop" title="STOP" at={[.200,-.035,.073]} tone="#9c3847"/>
  <ConsoleKey machine={machine} action={parameterPage?'form-controls':'form-parameters'} name="Parameters" title={parameterPage?'KONTROL':'PARAMETER'} at={[-.127,-.145,.073]} width={.275}/>
  <ConsoleKey machine={machine} action="form-cutaway" name="Cutaway" title={f.cutaway?'BODI':'DALAM'} at={[.171,-.145,.073]} width={.18}/>
 </group>;
}

export function MachineGuard({machine,width,height,base,z}:{machine:FormulationMachineProps;width:number;height:number;base:number;z:number}){
 const door=useRef<Group>(null),open=!machine.run.guardClosed;
 useEffect(()=>{if(door.current)door.current.rotation.y=open?-1.32:0;},[]);
 usePresentationFrame((_,dt)=>{
  if(door.current)door.current.rotation.y=MathUtils.damp(door.current.rotation.y,open?-1.32:0,10,dt);
 });
 return <group position={[0,base,z]} name="LGTC.Formulation.Guard">
  <group ref={door} position={[-width/2,0,0]}>
   <mesh position={[width/2,height/2,.004]} raycast={()=>{}}>
    <boxGeometry args={[width-.046,height-.046,.013]}/>
    <meshPhysicalMaterial color="#a8d3e0" transparent opacity={machine.run.formulation?.cutaway?.10:.22} depthWrite={false} metalness={.06} roughness={.19}/>
   </mesh>
   {[.022,height-.022].map(y=><StainlessBox key={y} at={[width/2,y,0]} size={[width,.043,.043]} dark/>)}
   {[.022,width-.022].map(x=><StainlessBox key={x} at={[x,height/2,0]} size={[.043,height,.043]} dark/>)}
   <FormulationButton {...machine} action="guard" name="GuardHandle">
    <RoundedBox position={[width-.09,height*.57,.06]} args={[.094,.167,.082]} radius={.019} smoothness={2}>
     <meshStandardMaterial color="#bf995e" metalness={.45} roughness={.36}/>
    </RoundedBox>
   </FormulationButton>
  </group>
 </group>;
}

export function useFormulationMotion(run:GalleryRun,active:boolean,seconds:number,send:FormulationMachineProps['send'],paint:(step:number,fraction:number)=>void){
 const phase=useRef({step:0,time:0,sent:false});
 usePresentationFrame((_,delta)=>{
  const step=run.formulation?.step??0,motion=phase.current;
  if(!run.sample||motion.step!==step){motion.step=step;motion.time=0;motion.sent=false;}
  if(!active||document.hidden)return;
  if(run.running)motion.time=Math.min(seconds,motion.time+delta);
  paint(step,motion.time/seconds);
  if(run.running&&motion.time>=seconds&&!motion.sent){motion.sent=true;send('form-advance');}
 });
}
export type FormulationLifecycleProps={id:FormulationId;run:GalleryRun;active:boolean;onOperate:GalleryMachineControls;onReady:(ready:boolean)=>void};
