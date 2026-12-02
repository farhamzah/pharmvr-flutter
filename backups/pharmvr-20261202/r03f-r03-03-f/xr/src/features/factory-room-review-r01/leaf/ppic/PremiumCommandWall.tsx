import {bindDragRelease} from '../host/dragRelease.js';
import {useHostInteraction} from '../host/HostInteraction.js';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useThree,type ThreeEvent} from '@react-three/fiber';
import * as THREE from 'three';
import {planningImpact,labels} from './domain.js';
import {scheduleProblems} from './schedule.js';
import {useStation} from './stationModel.js';
import {Box,WorldButton,WorldLabel} from './WorldUI.js';
import {Solid,ScreenFrame} from './PremiumPrimitives.js';

const revisionReason='Revisi rencana latihan setelah meninjau dependensi, ketersediaan FBD dan dampak material.';
export function PremiumCommandWall(){
  const {gl}=useThree(),gesture=useHostInteraction(),m=useStation(),snapshot=m.snapshot;
  const [selected,setSelected]=useState('FBD'),[delta,setDelta]=useState(0);
  const wall=useRef<THREE.Group>(null),drag=useRef<{id:string;pointer:number;x:number}|null>(null);
  const plane=useMemo(()=>new THREE.Plane(),[]),point=useMemo(()=>new THREE.Vector3(),[]);
  useEffect(()=>bindDragRelease(gl.domElement,window,document,()=>{drag.current=null;gesture(false);}),[gl,gesture]);
  if(!snapshot)return null;
  const problems=scheduleProblems(snapshot),impacts=planningImpact(snapshot);
  const horizon=Math.max(24,...snapshot.plan.operations.map(op=>op.start+op.duration)),hourUnit=3.25/horizon,startX=-2.34;
  const localX=(e:ThreeEvent<PointerEvent>)=>{
    if(!wall.current)return 0;
    const normal=new THREE.Vector3(0,0,1).applyQuaternion(wall.current.getWorldQuaternion(new THREE.Quaternion()));
    plane.setFromNormalAndCoplanarPoint(normal,wall.current.getWorldPosition(new THREE.Vector3()));
    if(!e.ray.intersectPlane(plane,point))return 0;return wall.current.worldToLocal(point.clone()).x;
  };
  return <group ref={wall} name="PPIC-Command-Wall">
    <ScreenFrame at={[-1.36,0,0]} size={[5.17,1.84]}/>
    <ScreenFrame at={[2.73,0,0]} size={[2.46,1.84]}/>
    <WorldLabel lines={['PRODUCTION SCHEDULE']} width={3.25} height={.18} at={[-2.17,.73,.096]} bg="#102433" color="#b7e7df"/>
    <WorldLabel lines={['SIM-TAB-001 · '+snapshot.order.quantity_tablets.toLocaleString('id-ID')+' tablet · v'+snapshot.plan.version]} width={4.82} height={.115} at={[-1.37,.51,.096]} bg="#102433" color="#92aeb9"/>
    {Array.from({length:7},(_,i)=>i*4).map(h=><WorldLabel key={h} lines={[h+'h']} width={.23} height={.11} at={[startX+h*hourUnit,.32,.096]} bg="#102433" color="#7a9caa" align="center"/>)}
    {snapshot.plan.operations.map((op,i)=>{
      const y=.13-i*.127,conflict=op.id==='FBD'&&problems.some(p=>p.includes('maintenance'));
      return <group key={op.id}>
        <WorldLabel lines={[op.title]} width={1.22} height={.12} at={[-3.27,y,.096]} bg="#102433" color="#b7d2d5"/>
        <Box at={[-.72,y,.097]} size={[3.25,.09,.008]} color="#1b3446"/>
        {op.resource==='FBD-01'&&<Box at={[startX+4*hourUnit,y,.108]} size={[4*hourUnit,.091,.008]} color="#624831"/>}
        <group onPointerDown={e=>{if(m.panel)return;e.stopPropagation();gesture(true);setSelected(op.id);drag.current={id:op.id,pointer:e.pointerId,x:localX(e)};(e.target as {setPointerCapture?:(id:number)=>void}|null)?.setPointerCapture?.(e.pointerId);}}
          onPointerMove={e=>{if(drag.current?.pointer===e.pointerId)setDelta(Math.round((localX(e)-drag.current.x)/hourUnit*2)/2);}}
          onPointerUp={e=>{if(drag.current?.pointer!==e.pointerId)return;e.stopPropagation();drag.current=null;gesture(false);(e.target as {releasePointerCapture?:(id:number)=>void}|null)?.releasePointerCapture?.(e.pointerId);}}
          onPointerCancel={()=>{drag.current=null;gesture(false);setDelta(0);}}>
          <Solid at={[startX+(op.start+op.duration/2)*hourUnit,y,.121]} size={[Math.max(.035,op.duration*hourUnit),.091,.014]} color={conflict?'#bf8c56':selected===op.id?'#4bbaa9':'#3c8294'} radius={.014} metalness={.08} roughness={.55}/>
        </group>
      </group>;
    })}
    <WorldLabel lines={['MATERIAL READINESS']} width={2.15} height={.15} at={[2.73,.73,.096]} bg="#102433" color="#bae8df"/>
    {impacts.map((p,i)=><group key={p.operation}>
      <WorldLabel lines={['PENIMBANGAN','PRIMARY PACKING','SECONDARY PACKING'].slice(i,i+1)} width={2.12} height={.12} at={[2.73,.38-i*.43,.096]} bg="#102433" color="#93adb7"/>
      <WorldLabel lines={[labels[p.status]]} width={2.12} height={.18} at={[2.73,.20-i*.43,.096]} bg="#102433" color={p.status==='MATERIAL_READY'?'#69d1b0':'#d5ab75'}/>
      <Box at={[2.73,.07-i*.43,.103]} size={[2.03,.009,.005]} color="#2e4959"/>
    </group>)}
    <WorldLabel lines={[snapshot.requisitions.length+' PURCHASE REQUISITION']} width={2.12} height={.105} at={[2.73,-.83,.096]} bg="#102433" color="#93adb7"/>
    <Solid at={[0,-1.155,.015]} size={[7.96,.39,.07]} color="#a9b9be" metalness={.65} radius={.025}/>
    <WorldLabel lines={[problems[0]??'Dependensi dan jendela mesin sesuai rencana.']} width={7.72} height={.12} at={[0,-1.014,.057]} bg="#213a49" color={problems.length?'#e2bd8a':'#b3dcd2'}/>
    <WorldButton text="Pilih tahap" width={1.03} height={.19} at={[-3.33,-1.22,.068]} onActivate={()=>{const ops=snapshot.plan.operations;setSelected(ops[(ops.findIndex(o=>o.id===selected)+1)%ops.length].id);setDelta(0);}}/>
    <WorldLabel lines={[selected+'  '+(delta>=0?'+':'')+delta+'h']} width={1.5} height={.18} at={[-2,-1.22,.060]} bg="#1b3c50" align="center"/>
    <WorldButton text="− 30m" width={.65} height={.19} at={[-.85,-1.22,.068]} onActivate={()=>setDelta(d=>d-.5)}/>
    <WorldButton text="+ 30m" width={.65} height={.19} at={[-.10,-1.22,.068]} onActivate={()=>setDelta(d=>d+.5)}/>
    <WorldButton text="Simpan revisi" width={1.42} height={.19} at={[1.05,-1.22,.068]} disabled={m.state.busy||delta===0} accent onActivate={()=>void m.workspace.shiftOperation(selected,delta,revisionReason)}/>
    <WorldButton text="Ajukan rencana" width={1.53} height={.19} at={[2.66,-1.22,.068]} disabled={m.state.busy||problems.length>0||snapshot.plan.status!=='DRAFT'} onActivate={()=>void m.workspace.submitPlan()}/>
    <WorldLabel lines={['Seret kartu lalu simpan revisi · slot 30 menit · perubahan mengikuti dependensi']} width={7.75} height={.13} at={[0,-1.49,.10]} bg="transparent" color="#415e69" align="center"/>
  </group>;
}
