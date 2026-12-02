import {RoundedBox, Text} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useEffect, useMemo, useRef} from 'react';
import {CanvasTexture, CatmullRomCurve3, MathUtils, SRGBColorSpace, Vector3, type Group, type Mesh} from 'three';
import {HPLCModule} from '../../components/qc/AnalyticalInstruments';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {SteelTable} from './ExhibitModel';
import {allowsGalleryCommand, type GalleryMachineControls, type GalleryRun, type MachineCommand} from './galleryEquipment';

type Point = [number,number,number];
const duration = 12;
const tubes: Point[][] = [
  [[-.46,1.18,-.056],[-.66,1.17,-.07],[-.67,.16,-.03],[-.608,.15,.10]],
  [[-.265,1.18,-.056],[-.69,1.13,-.11],[-.70,.135,.02],[-.608,.15,.10]],
  [[-.608,.15,.10],[-.655,.19,.22],[-.65,.34,.23],[-.594,.35,.24]],
  [[-.594,.35,.24],[-.655,.37,.245],[-.654,.585,.24],[-.609,.594,.22]],
  [[-.609,.594,.22],[-.648,.64,.24],[-.647,.775,.24],[-.607,.79,.22]],
  [[-.107,.76,.19],[-.071,.70,.18],[-.061,.24,.14],[-.052,.18,.14]],
];

function chromatogram(canvas: CanvasTexture, state: GalleryRun, elapsed: number) {
  const {width,height} = canvas.image;
  const g=canvas.image.getContext('2d') as CanvasRenderingContext2D;
  g.fillStyle='#0b2030';g.fillRect(0,0,width,height);
  g.fillStyle='#e4f4fa';g.font='bold 33px Arial';g.fillText('HPLC  /  KROMATOGRAM',31,53);
  g.fillStyle='#88c8db';g.font='bold 22px Arial';g.fillText('LATIHAN',739,51);
  const status=!state.powered?'Daya mati':state.running?(elapsed<1.45?'Injeksi vial':'Perekaman berjalan'):
    elapsed>=duration?'Analisis selesai':elapsed>0?'Analisis dihentikan':state.sample?'Vial siap':state.flowReady?'Aliran pelarut siap':'Siapkan aliran pelarut';
  g.fillStyle='#9fd1df';g.font='24px Arial';g.fillText(status,31,91);
  const left=64,right=833,top=135,bottom=340;
  g.strokeStyle='#31505e';g.lineWidth=2;
  for(let y=top;y<=bottom;y+=41){g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();}
  g.strokeStyle='#89aebd';g.beginPath();g.moveTo(left,top);g.lineTo(left,bottom);g.lineTo(right,bottom);g.stroke();
  g.fillStyle='#b6ced8';g.font='20px Arial';g.fillText('Sinyal relatif',67,124);g.fillText('Waktu setelah injeksi →',573,372);
  if(!state.powered||elapsed<=0){canvas.needsUpdate=true;return;}
  const fraction=Math.min(1,elapsed/duration);
  const signal=(f:number)=>.52*Math.exp(-((f-.34)**2)/.0017)+.82*Math.exp(-((f-.68)**2)/.0027);
  g.strokeStyle='#63e4ba';g.lineWidth=4;g.beginPath();
  for(let x=0;x<=Math.floor(fraction*185);x++){
    const f=x/185,y=bottom-7-signal(f)*185;
    if(x===0)g.moveTo(left,y);else g.lineTo(left+f*(right-left),y);
  }
  g.stroke();
  g.fillStyle='#e0f6f1';g.font='21px Arial';
  [.34,.68].forEach((peak,i)=>{if(fraction>peak+.07)g.fillText('Puncak '+(i+1),left+peak*(right-left)-40,bottom-24-signal(peak)*185);});
  canvas.needsUpdate=true;
}

export default function GalleryHPLC({state,active,focused,onOperate,completed=false}:{
 state:GalleryRun;active:boolean;focused:boolean;onOperate?:GalleryMachineControls;completed?:boolean;
}){
 const aspect=useThree(({size})=>size.width/Math.max(1,size.height));
 const scale=Math.min(focused?2.03:1.78,.99+.65*aspect);
 const door=useRef<Group>(null),vial=useRef<Group>(null),needle=useRef<Mesh>(null),flow=useRef<Group>(null);
 const motion=useRef({time:0,wasRunning:false,ended:false,mark:-1});
 const curves=useMemo(()=>tubes.map(path=>new CatmullRomCurve3(path.map(point=>new Vector3(...point)))),[]);
 const screen=useMemo(()=>{const c=document.createElement('canvas');c.width=880;c.height=388;const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;},[]);
 const send=(command:MachineCommand)=>onOperate?.('hplc',command);
 const allow=(command:MachineCommand)=>active&&focused&&!!onOperate&&allowsGalleryCommand(state,command);
 useEffect(()=>()=>screen.dispose(),[screen]);
 useEffect(()=>{
  const m=motion.current;
  if(!focused||!state.powered){
   m.time=0;m.ended=false;m.wasRunning=false;m.mark=-1;
   if(!focused){
    if(door.current)door.current.rotation.y=0;
    vial.current?.position.set(-.018,.089,.20);
   }
  }
  if(completed){m.time=duration;m.ended=true;}
  chromatogram(screen,state,state.running&&!m.wasRunning?0:m.time);
 },[completed,focused,screen,state]);
 usePresentationFrame(({clock},dt)=>{
  if(!active||!focused||document.hidden)return;
  const m=motion.current;
  if(door.current)door.current.rotation.y=MathUtils.damp(door.current.rotation.y,state.guardClosed?0:-1.76,10,dt);
  if(vial.current){
   const p=vial.current.position;
   p.x=MathUtils.damp(p.x,state.sample?-.35:-.018,7,dt);
   p.y=MathUtils.damp(p.y,state.sample ? .335 : .089,7,dt);
   p.z=MathUtils.damp(p.z,state.sample ? .246 : .20,7,dt);
  }
  if(state.running&&!m.wasRunning){m.time=0;m.ended=false;m.mark=-1;}
  m.wasRunning=state.running;
  if(!state.powered)m.time=0;
  const seated=vial.current&&Math.abs(vial.current.position.x+.35)<.016;
  const closed=door.current&&Math.abs(door.current.rotation.y)<.12;
  if(state.running&&seated&&closed)m.time=Math.min(duration,m.time+dt);
  if(needle.current){
   const dip=state.running?MathUtils.smoothstep(m.time,.23,.53)*(1-MathUtils.smoothstep(m.time,.93,1.31)):0;
   needle.current.position.y=.42-.068*dip;
  }
  if(flow.current&&state.flowReady){
   flow.current.children.forEach((point,i)=>{
    const route=curves[i];point.position.copy(route.getPointAt((clock.elapsedTime*.54+i*.20)%1));
    point.visible=state.running||i<2;
   });
  }
  const mark=Math.floor(m.time*5);
  if(mark!==m.mark){m.mark=mark;chromatogram(screen,state,m.time);}
  if(state.running&&!m.ended&&m.time>=duration){m.ended=true;send('stop');}
 });
 const led=state.powered?'#79d8b3':'#526d77';
 const buttons=[
  {command:'prepare',title:'ALIRKAN',x:.176,color:'#9cc6d3'},
  {command:'start',title:'MULAI',x:.394,color:'#7dd4ae'},
  {command:'stop',title:'STOP',x:.612,color:'#e68c80'},
 ] as const;
 return <group name="LGTC.Room-model.hplc">
  <SteelTable/>
  <RoundedBox args={[3.25,.024,1.45]} position={[0,1.114,0]} radius={.012} smoothness={2}><meshStandardMaterial color="#445e6b" roughness={.65}/></RoundedBox>
  <RoundedBox args={[3.22,2.10,.055]} position={[0,2.18,-.744]} radius={.025} smoothness={2}><meshStandardMaterial color="#294d60" roughness={.83}/></RoundedBox>
  <group name={focused?'LGTC.HPLC.Focus':'LGTC.HPLC.Overview'} position={[.006,1.127,.01]} scale={scale}>
   <RoundedBox args={[.535,.054,.535]} position={[-.36,.029,0]} radius={.012} smoothness={3}><meshStandardMaterial color="#496472" metalness={.27} roughness={.46}/></RoundedBox>
   <HPLCModule position={[-.36,.144,0]} label="POMPA" galleryStatus={state.flowReady?'Pelarut mengalir':'Fase gerak A / B'} color="#beced5" statusColor={led}/>
   <HPLCModule position={[-.36,.594,0]} label="KOLOM" galleryStatus="Pemisahan komponen" color="#beced5" statusColor={led}/>
   <HPLCModule position={[-.36,.789,0]} label="DETEKTOR UV" galleryStatus={state.running?'Merekam sinyal':'Membaca puncak'} color="#beced5" statusColor={led}/>
   <group name="LGTC.HPLC.Autosampler">
    {[-.598,-.122].map(x=><mesh key={x} position={[x,.359,.194]}>
     <boxGeometry args={[.026,.175,.14]}/><meshStandardMaterial color="#849eaa" metalness={.24} roughness={.48}/>
    </mesh>)}
    <RoundedBox args={[.5,.224,.368]} position={[-.36,.369,-.071]} radius={.015} smoothness={2}><meshStandardMaterial color="#aabaC3" metalness={.21} roughness={.43}/></RoundedBox>
    <RoundedBox args={[.449,.145,.026]} position={[-.36,.351,.119]} radius={.008} smoothness={2}><meshStandardMaterial color="#1d3442" roughness={.63}/></RoundedBox>
    <mesh position={[-.362,.294,.246]}><boxGeometry args={[.325,.024,.084]}/><meshStandardMaterial color="#647f8e" roughness={.43}/></mesh>
    {[-.458,-.35,-.242].map(x=><mesh key={x} position={[x,.307,.249]} rotation={[-Math.PI/2,0,0]}>
     <torusGeometry args={[.016,.003,6,18]}/><meshStandardMaterial color="#8ca9b7" roughness={.42}/>
    </mesh>)}
    <mesh ref={needle} position={[-.35,.42,.246]} name="LGTC.HPLC.Needle"><cylinderGeometry args={[.005,.005,.06,12]}/><meshStandardMaterial color="#d7e3e6" metalness={.49} roughness={.28}/></mesh>
    <mesh position={[-.36,.46,.25]}><planeGeometry args={[.44,.04]}/><meshBasicMaterial color="#263f4b"/></mesh>
    <Text position={[-.36,.46,.255]} fontSize={.022} color="#daecf1" fontWeight="bold">AUTOSAMPLER</Text>
    <group ref={door} position={[-.585,.35,.279]} name="LGTC.HPLC.Door">
     <RoundedBox args={[.45,.152,.014]} position={[.225,0,0]} radius={.009} smoothness={2}
      onClick={allow('guard')?e=>{e.stopPropagation();send('guard');}:undefined}><meshStandardMaterial color="#83becf" transparent opacity={.22} depthWrite={false} roughness={.24}/></RoundedBox>
     <RoundedBox args={[.036,.05,.018]} position={[.41,0,.011]} radius={.004} smoothness={2}
      onClick={allow('guard')?e=>{e.stopPropagation();send('guard');}:undefined}><meshStandardMaterial color="#8ba5b2" roughness={.35}/></RoundedBox>
    </group>
   </group>
   <RoundedBox args={[.538,.046,.50]} position={[-.36,.907,0]} radius={.012} smoothness={2}><meshStandardMaterial color="#637d89" roughness={.55}/></RoundedBox>
   {[-.46,-.265].map((x,i)=><group key={x} position={[x,1.025,-.056]}>
    <mesh><cylinderGeometry args={[.077,.081,.187,24]}/><meshPhysicalMaterial color="#c8e3ed" transparent opacity={.48} roughness={.22} depthWrite={false}/></mesh>
    <mesh position={[0,-.043,0]}><cylinderGeometry args={[.072,.073,.08,24]}/><meshStandardMaterial color="#8cc1d2" transparent opacity={.53} depthWrite={false}/></mesh>
    <mesh position={[0,.097,0]}><cylinderGeometry args={[.036,.062,.044,20]}/><meshStandardMaterial color="#aac3d0" roughness={.34}/></mesh>
    <mesh position={[0,.133,0]}><cylinderGeometry args={[.038,.038,.036,20]}/><meshStandardMaterial color="#3e5865" roughness={.64}/></mesh>
    <Text position={[0,.009,.083]} fontSize={.045} color="#163748" fontWeight="bold">{i===0?'A':'B'}</Text>
   </group>)}
   <group ref={vial} position={[-.018,.089,.20]} name="LGTC.HPLC.Vial"
     onClick={allow('load')?e=>{e.stopPropagation();send('load');}:undefined}>
    <mesh><cylinderGeometry args={[.022,.022,.057,20]}/><meshStandardMaterial color="#c78d47" roughness={.31} metalness={.13}/></mesh>
    <mesh position={[0,.032,0]}><cylinderGeometry args={[.023,.023,.012,20]}/><meshStandardMaterial color="#233d4a" roughness={.6}/></mesh>
   </group>
   <RoundedBox args={[.144,.022,.15]} position={[-.021,.024,.195]} radius={.009} smoothness={2}><meshStandardMaterial color="#678490" roughness={.47}/></RoundedBox>
   <group position={[-.052,.083,.13]}>
    <mesh><cylinderGeometry args={[.043,.052,.15,20]}/><meshStandardMaterial color="#687a82" roughness={.51}/></mesh>
    <mesh position={[0,.079,0]}><cylinderGeometry args={[.027,.027,.02,16]}/><meshStandardMaterial color="#293d47" roughness={.63}/></mesh>
   </group>
   {curves.map((curve,i)=><mesh key={i}><tubeGeometry args={[curve,24,.006,6,false]}/><meshStandardMaterial color={i===5?'#bb9864':'#8bc0d1'} metalness={.19} roughness={.52}/></mesh>)}
   {state.flowReady&&<group ref={flow} name="LGTC.HPLC.Flow">{curves.map((_,i)=><mesh key={i}><sphereGeometry args={[.011,8,6]}/><meshBasicMaterial color="#82eac6"/></mesh>)}</group>}
   <RoundedBox args={[.37,.031,.275]} position={[.401,.024,.013]} radius={.012} smoothness={2}><meshStandardMaterial color="#283e49" roughness={.56}/></RoundedBox>
   <RoundedBox args={[.089,.355,.076]} position={[.401,.192,-.062]} radius={.011} smoothness={2}><meshStandardMaterial color="#435963" roughness={.41}/></RoundedBox>
   <RoundedBox args={[.687,.388,.048]} position={[.398,.488,-.045]} radius={.015} smoothness={3}><meshStandardMaterial color="#263e4b" roughness={.49}/></RoundedBox>
   <mesh position={[.398,.511,-.019]} name="LGTC.HPLC.Screen"><planeGeometry args={[.649,.286]}/><meshBasicMaterial map={screen} toneMapped={false}/></mesh>
   {buttons.map(({command,title,x,color})=><group key={command} position={[x,.327,-.014]} name={'LGTC.HPLC.Key.'+command}>
    <RoundedBox args={[.183,.052,.014]} radius={.007} smoothness={2}
     onClick={allow(command)?e=>{e.stopPropagation();send(command);}:undefined}>
     <meshStandardMaterial color={allow(command)?color:'#718692'} roughness={.53}/>
    </RoundedBox><Text position={[0,0,.011]} color="#173441" fontSize={.019} fontWeight="bold">{title}</Text>
   </group>)}
  </group>
  <CanvasSign text="KROMATOGRAFI CAIR (HPLC)" sub="Pelarut → Pompa → Injeksi → Kolom → Detektor" width={3.22} height={.30} position={[0,.78,.86]} bg="#17445c"/>
 </group>;
}

