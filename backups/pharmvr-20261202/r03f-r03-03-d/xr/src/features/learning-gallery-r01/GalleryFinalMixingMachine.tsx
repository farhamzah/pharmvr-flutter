import {useEffect,useLayoutEffect,useRef,type ReactNode,type RefObject} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import {type Group,type InstancedMesh,MathUtils,Object3D} from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {IBCBlender,createFinalMixerAudio} from '../../components/mixing/MixingMachine';
import {RoomEquipmentPreview} from '../../components/production-kit/roomEquipmentPreview';
import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {allowsGalleryCommand,type GalleryRun,type GalleryMachineControls,type MachineCommand} from './galleryEquipment';
import {mixingControls,mixingPages,mixingParameters,mixingSettingActions,mixingStations,mixingStatus,mixingSteppers,type MixingKind,type MixingReadings} from './galleryMixing';
import {MixingGranules} from './MixingGranules';

type XYZ=[number,number,number];
type MixerInteraction={state:GalleryRun;active:boolean;send:(action:MachineCommand)=>void};

function SteelSurface({light=false,seeInside=false}:{light?:boolean;seeInside?:boolean}){
 return <meshPhysicalMaterial color={seeInside?'#789baa':light?'#d0d9dc':'#a8b9bf'} roughness={light?.28:.36} metalness={seeInside?.15:.81}
  clearcoat={seeInside?0:.15} clearcoatRoughness={.32} transparent={seeInside} opacity={seeInside?.25:1} depthWrite={!seeInside}/>;
}
function Rail({at,size,finish='steel'}:{at:XYZ;size:XYZ;finish?:'steel'|'dark'|'warm'}){
 return <RoundedBox position={at} args={size} radius={Math.min(.018,...size.map(n=>n/3))} smoothness={2} castShadow>
  {finish==='steel'?<SteelSurface/>:<meshStandardMaterial color={finish==='dark'?'#344854':'#d2a85c'} metalness={.45} roughness={.45}/>}
 </RoundedBox>;
}
function Bearing({at,r=.14}:{at:XYZ;r?:number}){
 return <group position={at} rotation={[0,0,Math.PI/2]}>
  <mesh><cylinderGeometry args={[r,r,.105,28]}/><SteelSurface light/></mesh>
  <mesh position={[0,.058,0]}><cylinderGeometry args={[r*.62,r*.62,.037,24]}/><meshStandardMaterial color="#435762" metalness={.76} roughness={.39}/></mesh>
  {[0,1,2,3].map(i=><mesh key={i} position={[r*.79*Math.cos(i*Math.PI/2),.059,r*.79*Math.sin(i*Math.PI/2)]}>
   <cylinderGeometry args={[.014,.014,.019,6]}/><SteelSurface light/>
  </mesh>)}
 </group>;
}
function Upright({x,height,drive=false}:{x:number;height:number;drive?:boolean}){
 return <group position={[x,0,0]}>
  <Rail at={[0,.042,0]} size={[.38,.078,.70]}/>
  <Rail at={[0,height/2,0]} size={[.225,height,.43]}/>
  <Rail at={[0,height-.28,.223]} size={[.171,.42,.019]} finish="dark"/>
  {[-1,1].flatMap(u=>[-1,1].map(v=><mesh key={u+':'+v} position={[u*.135,.091,v*.27]}>
   <cylinderGeometry args={[.027,.027,.031,6]}/><SteelSurface light/>
  </mesh>))}
  {drive&&<group position={[-.23,height-.19,-.045]}>
   <Rail at={[0,0,0]} size={[.34,.36,.40]} finish="dark"/>
   {[-.13,-.08,-.03,.02,.07,.12].map(y=><Rail key={y} at={[0,y,-.217]} size={[.244,.022,.04]}/>)}
   <Bearing at={[-.176,0,0]} r={.09}/>
  </group>}
 </group>;
}
function DrumBody({cutaway=false,tag='GRANUL LATIHAN'}:{cutaway?:boolean;tag?:string}){
 return <group name="LGTC.Mixing.DrumShell">
  <mesh castShadow={!cutaway}><cylinderGeometry args={[.444,.437,1.088,44,1,true,cutaway?Math.PI/2:0,cutaway?Math.PI:Math.PI*2]}/><SteelSurface light seeInside={cutaway}/></mesh>
  {cutaway&&[-.441,.441].map(x=><Rail key={x} at={[x,0,.002]} size={[.021,1.06,.022]}/>)}
  {[-.552,.552].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.452,.451,.037,44]}/><SteelSurface light seeInside={cutaway}/></mesh>)}
  {[-.491,-.369,.363,.488].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}>
   <torusGeometry args={[.442,.019,10,40]}/><SteelSurface light/>
  </mesh>)}
  <mesh position={[0,.585,0]}><cylinderGeometry args={[.443,.444,.031,42]}/><meshStandardMaterial color="#405259" metalness={.56} roughness={.47}/></mesh>
  <mesh position={[0,.612,0]}><cylinderGeometry args={[.423,.435,.024,42]}/><SteelSurface light/>
  </mesh>
  <Rail at={[0,.650,0]} size={[.20,.034,.060]}/>
  <Rail at={[.433,.555,.14]} size={[.075,.075,.095]} finish="dark"/>
  {!cutaway&&<CanvasSign text={tag} sub="LOT LAT-MIX-01" width={.41} height={.155} position={[0,.055,.448]} bg="#dfebeb" fg="#183d4a"/>}
 </group>;
}

function MixerTarget({control,id,name,children}:{control:MixerInteraction;id:MachineCommand;name?:string;children:ReactNode}){
 const action=[...mixingControls(control.state),...mixingPages,...mixingSettingActions(control.state)].find(c=>c.id===id);
 return <UnifiedInteractable ui id={'mixing-control-'+id} label={action?.label??id}
  disabled={!control.active||!allowsGalleryCommand(control.state,id)} onSelect={()=>control.send(id)}>
  <group name={name}>{children}</group>
 </UnifiedInteractable>;
}

type ShellProps={rotor:RefObject<Group>;s:GalleryRun;control:MixerInteraction;contents:ReactNode};
function DrumMixer({rotor,s,control,contents}:ShellProps){
 const drum=useRef<Group>(null),clamps=useRef<Group>(null);
 usePresentationFrame((_,dt)=>{
  if(drum.current)drum.current.position.y=MathUtils.damp(drum.current.position.y,s.sample?0:-.17,9,dt);
  if(clamps.current)clamps.current.position.y=MathUtils.damp(clamps.current.position.y,s.clamped?0:.11,12,dt);
 });
 return <group name="LGTC.Mixing.DrumMixer">
  <Upright x={-.94} height={1.64} drive/>
  <Rail at={[-.30,.069,0]} size={[1.56,.13,.73]}/>
  <Bearing at={[-.80,1.42,0]} r={.166}/>
  <group ref={rotor} position={[0,1.42,0]} name="LGTC.Mixing.Rotor">
   <Rail at={[-.533,0,0]} size={[.16,.89,.46]}/>
   <Rail at={[0,-.67,.01]} size={[.91,.119,.63]}/>
   <mesh position={[-.68,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.07,.07,.43,24]}/><SteelSurface light/></mesh>
   {!s.mixingDischarged&&<group ref={drum} position={[0,-.17,0]}>
    <DrumBody cutaway={s.mixingCutaway}/>
    {contents}
   </group>}
   <group ref={clamps} position={[0,.11,0]}>
    <mesh position={[0,.34,0]} rotation={[Math.PI/2,0,0]}>
     <torusGeometry args={[.466,.028,10,36,Math.PI*1.53]}/><SteelSurface/>
    </mesh>
    <Rail at={[-.49,.35,0]} size={[.088,.19,.226]}/>
    <MixerTarget control={control} id="clamp" name="LGTC.Mixing.ClampHandle">
     <RoundedBox position={[.425,.332,.24]} args={[.20,.105,.078]} radius={.018} smoothness={2}>
      <meshStandardMaterial color={s.clamped?'#168171':'#d3a556'} metalness={.38} roughness={.42}/>
     </RoundedBox>
    </MixerTarget>
   </group>
   <Rail at={[.47,-.43,.0]} size={[.094,.51,.246]}/>
  </group>
  {s.mixingDischarged&&<group position={[.51,.70,.80]} scale={.77} name="LGTC.Mixing.Discharged">
   <DrumBody tag="DRUM DITURUNKAN"/>
   <Rail at={[0,-.66,0]} size={[1.03,.18,.94]}/>
   {[-.35,.35].map(x=><mesh key={x} position={[x,-.79,.30]} rotation={[0,0,Math.PI/2]}>
    <cylinderGeometry args={[.092,.092,.075,20]}/><meshStandardMaterial color="#344854" roughness={.78}/>
   </mesh>)}
  </group>}
 </group>;
}

function VLeg({side,cutaway,clamped,open}:{side:number;cutaway:boolean;clamped:boolean;open:boolean}){
 const lid=useRef<Group>(null);
 usePresentationFrame((_,dt)=>{
  if(lid.current)lid.current.rotation.z=MathUtils.damp(lid.current.rotation.z,open?1.22:0,12,dt);
 });
 return <group position={[side*.395,.095,0]} rotation={[0,0,-side*.524]}>
  <mesh castShadow={!cutaway}><cylinderGeometry args={[.337,.337,1.153,42,1,true,cutaway?Math.PI/2:0,cutaway?Math.PI:Math.PI*2]}/><SteelSurface light seeInside={cutaway}/></mesh>
  {cutaway&&[-.335,.335].map(x=><Rail key={x} at={[x,0,.002]} size={[.017,1.08,.021]}/>)}
  <mesh position={[0,.548,0]}><cylinderGeometry args={[.361,.355,.068,42]}/><SteelSurface light/></mesh>
  <mesh position={[0,.579,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.354,.012,8,40]}/><meshStandardMaterial color="#37505b" metalness={.40} roughness={.53}/></mesh>
  <group ref={lid} position={[-.337,.587,0]}>
   <mesh position={[.337,.014,0]}><cylinderGeometry args={[.346,.349,.036,42]}/><SteelSurface light seeInside={cutaway}/></mesh>
   <Rail at={[.337,.057,.033]} size={[.17,.035,.06]}/>
  </group>
  <Rail at={[.337,clamped?.582:.655,.104]} size={[.076,.072,.115]} finish={clamped?'dark':'warm'}/>
  <mesh position={[0,-.47,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.339,.012,8,40]}/><SteelSurface light/></mesh>
 </group>;
}
function VBlender({rotor,s,control,contents}:ShellProps){
 const cutaway=Boolean(s.mixingCutaway);
 return <group name="LGTC.Mixing.VBlender">
  <Rail at={[0,.060,0]} size={[2.81,.111,.75]}/>
  <Upright x={-1.24} height={1.73} drive/>
  <Upright x={1.24} height={1.73}/>
  {[-1,1].map(side=><Bearing key={side} at={[side*1.105,1.43,0]} r={.151}/>)}
  <group ref={rotor} position={[0,1.43,0]} name="LGTC.Mixing.Rotor">
   <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.068,.068,2.22,26]}/><SteelSurface light/></mesh>
   {[-1,1].map(side=><VLeg key={side} side={side} cutaway={cutaway} clamped={s.clamped} open={side===1&&!s.guardClosed&&!s.clamped&&!s.sample&&!s.mixingDischarged}/>)}
   <mesh position={[0,-.400,0]} scale={[1,.76,.92]}><sphereGeometry args={[.400,33,18]}/><SteelSurface light seeInside={cutaway}/></mesh>
   <mesh position={[0,-.681,0]}><cylinderGeometry args={[.238,.108,.196,32]}/><SteelSurface light seeInside={cutaway}/></mesh>
   <mesh position={[0,-.797,0]}><cylinderGeometry args={[.145,.145,.045,32]}/><SteelSurface light/></mesh>
   <group position={[.092,-.792,.01]} rotation={[0,0,s.mixingDischarged?-.75:0]}>
    <Rail at={[.059,0,0]} size={[.218,.034,.038]} finish="dark"/>
   </group>
   <MixerTarget control={control} id="clamp" name="LGTC.Mixing.ClampHandle">
    <RoundedBox position={[.78,.64,.27]} args={[.145,.072,.079]} radius={.014} smoothness={2}>
     <meshStandardMaterial color={s.clamped?'#168171':'#bd9046'} metalness={.35} roughness={.45}/>
    </RoundedBox>
   </MixerTarget>
   {contents}
  </group>
 </group>;
}

function MixerGuard({control,halfWidth}:{control:MixerInteraction;halfWidth:number}){
 const gate=useRef<Group>(null),closed=control.state.guardClosed;
 useLayoutEffect(()=>{if(gate.current)gate.current.rotation.y=closed?0:-1.28;},[]);
 usePresentationFrame((_,dt)=>{
  if(gate.current)gate.current.rotation.y=MathUtils.damp(gate.current.rotation.y,closed?0:-1.28,12,dt);
 });
 const h=1.08,w=halfWidth*.97;
 return <group position={[0,.05,1.04]} name="LGTC.Mixing.Guard">
  {[-1,1].map(side=><group key={side}>
   <Rail at={[side*halfWidth,h/2,0]} size={[.057,h,.061]} finish="dark"/>
   <Rail at={[side*halfWidth,h/2,-.56]} size={[.052,h,.055]}/>
   <Rail at={[side*halfWidth,h-.035,-.28]} size={[.052,.043,.58]}/>
   <mesh position={[side*halfWidth,.55,-.28]} raycast={()=>{}}>
    <boxGeometry args={[.007,.88,.52]}/><meshPhysicalMaterial color="#8eafb9" roughness={.20} metalness={.07} transparent opacity={.14} depthWrite={false}/>
   </mesh>
  </group>)}
  <mesh position={[halfWidth*.50,.555,.005]} raycast={()=>{}}>
   <boxGeometry args={[w,.88,.012]}/><meshPhysicalMaterial color="#9abcc6" roughness={.20} metalness={.07} transparent opacity={.12} depthWrite={false}/>
  </mesh>
  <Rail at={[halfWidth*.50,.123,.005]} size={[w,.043,.042]}/>
  <Rail at={[halfWidth*.50,1.004,.005]} size={[w,.045,.046]}/>
  <Rail at={[.014,.554,.005]} size={[.048,.940,.048]} finish="dark"/>
  <group ref={gate} position={[-halfWidth+.035,.095,.012]} name="LGTC.Mixing.GuardLeaf">
   <mesh position={[w/2,.469,0]} raycast={()=>{}}>
    <boxGeometry args={[w,.878,.012]}/><meshPhysicalMaterial color="#a2c2cb" roughness={.19} metalness={.07} transparent opacity={.13} depthWrite={false}/>
   </mesh>
   <Rail at={[w/2,.025,0]} size={[w,.044,.045]}/>
   <Rail at={[w/2,.910,0]} size={[w,.046,.045]}/>
   <Rail at={[.026,.469,0]} size={[.045,.91,.046]}/>
   <Rail at={[w-.027,.469,0]} size={[.045,.91,.046]}/>
   <MixerTarget control={control} id="guard" name="LGTC.Mixing.GuardHandle">
    <RoundedBox args={[.159,.085,.063]} radius={.018} smoothness={2} position={[w-.092,.560,.05]}>
     <meshStandardMaterial color="#d0a64e" metalness={.41} roughness={.44}/>
    </RoundedBox>
   </MixerTarget>
   <Text position={[w/2,.180,.026]} fontSize={.029} color="#213b48" fontWeight="bold">PELINDUNG MESIN</Text>
  </group>
 </group>;
}

function PanelKey({control,id,label,x,y,color,name,width=.151,height=.077}:{control:MixerInteraction;id:MachineCommand;label:string;x:number;y:number;color:string;name:string;width?:number;height?:number}){
 const enabled=allowsGalleryCommand(control.state,id);
 return <MixerTarget id={id} name={'LGTC.Mixing.HMI.'+name} control={control}>
  <group position={[x,y,.066]}>
   <RoundedBox args={[width,height,.031]} radius={.014} smoothness={2} castShadow>
    <meshStandardMaterial color={enabled?color:'#49616b'} roughness={.46} metalness={.16}/>
   </RoundedBox>
   <Text position={[0,0,.018]} fontSize={.020} fontWeight="bold" color="#f2fbff">{label}</Text>
  </group>
 </MixerTarget>;
}
function MixerConsole({kind,control,x}:{kind:MixingKind;control:MixerInteraction;x:number}){
 const {state}=control,settings=mixingParameters(state);
 const parametersOpen=state.mixingPage==='parameters';
 return <group position={[x,1.10,.84]} rotation={[0,-.22,0]} name="LGTC.Mixing.HMI">
  <Rail at={[0,-.56,-.065]} size={[.088,1.00,.115]}/>
  <Rail at={[0,-1.067,-.065]} size={[.36,.06,.41]}/>
  <RoundedBox args={[.584,.522,.122]} radius={.042} smoothness={4} castShadow>
   <meshPhysicalMaterial color="#324752" roughness={.44} metalness={.38} clearcoat={.12}/>
  </RoundedBox>
  {parametersOpen?<>
   <Rail at={[0,.116,.057]} size={[.509,.179,.014]} finish="dark"/>
   {mixingSteppers.map(({field,less,more},i)=>{
    const y=.172-i*.056,label=field==='fill'?'ISI (%)':field==='rpm'?'RPM':'PUTARAN';
    return <group key={field} name={'LGTC.Mixing.HMI.Setting.'+field}>
     <PanelKey control={control} id={less} label="−" x={-.192} y={y} color="#226579" name={field+'-less'} width={.072} height={.041}/>
     <Text position={[0,y,.082]} fontSize={.025} fontWeight="bold" color="#ecfafc">{label+'  '+settings[field]}</Text>
     <PanelKey control={control} id={more} label="+" x={.192} y={y} color="#226579" name={field+'-more'} width={.072} height={.041}/>
    </group>;
   })}
  </>:<CanvasSign text={state.powered?mixingStatus(state).toUpperCase():'OFF'} sub={mixingStations[kind].code+' · '+settings.rpm+' RPM · '+settings.turns+' PUTARAN'} width={.509} height={.177} position={[0,.114,.063]} bg="#101f29" fg={state.running?'#a4f4d3':'#d7e8ed'}/>}
  <PanelKey control={control} id="power" label="DAYA" x={-.170} y={-.027} color="#20687e" name="Power"/>
  <PanelKey control={control} id="start" label="MULAI" x={0} y={-.027} color="#237859" name="Start"/>
  <PanelKey control={control} id="stop" label="STOP" x={.170} y={-.027} color="#a02d39" name="Stop"/>
  <PanelKey control={control} id="load" label={kind==='v-blender'?'ISI':'PASANG'} x={-.170} y={-.115} color="#24677b" name="Load"/>
  <PanelKey control={control} id="clamp" label={state.clamped?'LEPAS':'KUNCI'} x={0} y={-.115} color="#6d572f" name="Clamp"/>
  <PanelKey control={control} id="mixing-unload" label="BONGKAR" x={.170} y={-.115} color="#24677b" name="Unload"/>
  <PanelKey control={control} id={parametersOpen?'mix-page-controls':'mix-page-parameters'} label={parametersOpen?'KONTROL':'PARAMETER'} x={0} y={-.207} color="#216276" name="Parameters" width={.491} height={.064}/>
  <mesh position={[-.235,.213,.065]}><circleGeometry args={[.014,14]}/><meshBasicMaterial color={state.running?'#7cec9c':state.powered?'#e9bf69':'#778a8f'}/></mesh>
 </group>;
}
function Receiver({position,empty,scale=1}:{position:XYZ;empty:boolean;scale?:number}){
 return <group position={position} scale={[1,scale,1]} name={empty?'LGTC.Mixing.Receiver':'LGTC.Mixing.Discharged'}>
  <mesh position={[0,.127,0]}><cylinderGeometry args={[.251,.222,.237,32,1,true]}/><meshPhysicalMaterial side={2} color="#aebfc6" metalness={.68} roughness={.38}/></mesh>
  <mesh position={[0,.012,0]}><cylinderGeometry args={[.226,.226,.027,32]}/><SteelSurface/></mesh>
  <mesh position={[0,.249,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.248,.014,9,32]}/><SteelSurface light/></mesh>
  <CanvasSign text="GRANUL LATIHAN" width={.31} height={.083} position={[0,.108,.245]} bg="#183f51"/>
  {!empty&&<mesh position={[0,.115,0]} scale={[1,.22,1]}><sphereGeometry args={[.208,22,12]}/><meshStandardMaterial color="#dec393" roughness={.94}/></mesh>}
 </group>;
}

function FallingBatch({at,height}:{at:XYZ;height:number}){
 const drops=useRef<InstancedMesh>(null),time=useRef(0),obj=useRef(new Object3D());
 usePresentationFrame((_,dt)=>{
  const grains=drops.current;
  if(!grains||time.current>1.18)return;
  time.current+=dt;
  grains.visible=time.current<=1.18;
  for(let i=0;i<31;i++){
   const age=time.current-i*.014,t=MathUtils.clamp(age/.55,0,1),shape=obj.current;
   shape.position.set(Math.sin(i*2.4)*(.028+t*.064),-height*t*t,Math.cos(i*2.4)*.031);
   shape.scale.setScalar(age>0&&t<1?1:0);
   shape.updateMatrix();
   grains.setMatrixAt(i,shape.matrix);
  }
  grains.instanceMatrix.needsUpdate=true;
 });
 return <instancedMesh ref={drops} args={[undefined,undefined,31]} position={at} visible={false}
  frustumCulled={false} raycast={()=>{}} name="LGTC.Mixing.DischargeFlow">
  <sphereGeometry args={[.018,7,5]}/><meshStandardMaterial color="#ddbe88" roughness={.93}/>
 </instancedMesh>;
}

export default function GalleryFinalMixingMachine({kind,state,active,onOperate,onReady,onReadings}:{
 kind:MixingKind;state:GalleryRun;active:boolean;onOperate:GalleryMachineControls;onReady:(value:boolean)=>void;onReadings:(reading:MixingReadings)=>void;
}){
 const rotor=useRef<Group>(null),control:MixerInteraction={state,active,send:action=>onOperate('mixing',action)};
 const parkingSent=useRef(false),speed=useRef(0),turned=useRef(0),started=useRef(false),targetSent=useRef(false);
 const settings=mixingParameters(state);
 const revolution=2*Math.PI;
 const halfWidth=kind==='ibc'?1.53:kind==='drum'?1.06:1.42;
 useLayoutEffect(()=>{onReady(true);return()=>onReady(false);},[onReady]);
 usePresentationFrame((_,dt)=>{
  const part=rotor.current;
  if(!part||!active||document.hidden)return;
  if(state.running){
   if(!started.current){started.current=true;turned.current=0;targetSent.current=false;}
   speed.current=MathUtils.damp(speed.current,settings.rpm*revolution/60,4,dt);
   const angle=Math.min(settings.turns*revolution-turned.current,speed.current*dt);
   turned.current+=angle;
   part.userData.turns=turned.current/revolution;
   part.rotation.x=(part.rotation.x+angle)%revolution;
   parkingSent.current=false;
   if(!targetSent.current&&turned.current>=settings.turns*revolution-1e-6){
    targetSent.current=true;
    control.send('stop');
   }
   return;
  }
  started.current=false;
  if(state.mixingParking){
   speed.current=0;
   const angle=part.rotation.x,target=Math.round(angle/revolution)*revolution;
   part.rotation.x=MathUtils.damp(angle,target,10,dt);
   if(Math.abs(part.rotation.x-target)>.014||parkingSent.current)return;
   part.rotation.x=0;
   parkingSent.current=true;
   control.send('mixing-parked');
  }else parkingSent.current=false;
 },-2);
 useEffect(()=>{
  let motor:ReturnType<typeof createFinalMixerAudio>=null;
  const sync=()=>{
   const enabled=active&&state.running&&state.soundEnabled&&!isPresentationPaused()&&!document.hidden;
   if(enabled&&!motor){
    try{
     const playing=createFinalMixerAudio();
     motor=playing;
     void playing?.context.resume().catch(()=>{if(motor===playing){motor?.stop();motor=null;}});
    }catch{motor=null;}
   }else if(!enabled&&motor){motor.stop();motor=null;}
  };
  sync();
  const pause=subscribePresentationPause(sync);
  document.addEventListener('visibilitychange',sync);
  return()=>{pause();document.removeEventListener('visibilitychange',sync);motor?.stop();};
 },[active,state.running,state.soundEnabled]);
 const contents=state.sample?<MixingGranules kind={kind} rotor={rotor} moving={active&&(state.running||Boolean(state.mixingParking))} visible={Boolean(state.mixingCutaway)} parameters={settings} turns={turned} onRead={onReadings}/>:null;
 return <group name={'LGTC.Mixing.Focus.'+kind}>
  <Rail at={[0,.038,.16]} size={[3.78,.076,2.38]}/>
  {kind==='ibc'?<group position={[0,0,.74]} scale={.95}>
   <RoomEquipmentPreview.Provider value={{visual:state,stores:new Map()}}>
    <IBCBlender gallery={{rotor,cutaway:Boolean(state.mixingCutaway),binDocked:state.sample||Boolean(state.mixingDischarged),contents}}/>
   </RoomEquipmentPreview.Provider>
   <MixerTarget id="clamp" control={control} name="LGTC.Mixing.ClampHandle">
    <RoundedBox position={[.98,1.52,.286]} args={[.19,.088,.074]} radius={.016} smoothness={2}>
     <meshStandardMaterial color={state.clamped?'#168171':'#d3a556'} roughness={.43} metalness={.43}/>
    </RoundedBox>
   </MixerTarget>
  </group>:kind==='drum'?<DrumMixer rotor={rotor} s={state} control={control} contents={contents}/>:
    <VBlender rotor={rotor} s={state} control={control} contents={contents}/>}
  {kind!=='drum'&&(state.guardClosed===false||state.mixingDischarged)&&<Receiver
   position={kind==='ibc'?[0,.084,-.20]:[0,.091,.025]} scale={kind==='ibc'?.70:1} empty={!state.mixingDischarged}/>}
  {state.mixingDischarged&&kind!=='drum'&&<FallingBatch at={kind==='ibc'?[0,.322,-.20]:[0,.623,.025]} height={kind==='ibc'?.16:.47}/>}
  <MixerGuard control={control} halfWidth={halfWidth}/>
  <MixerConsole kind={kind} control={control} x={halfWidth+.32}/>
 </group>;
}
