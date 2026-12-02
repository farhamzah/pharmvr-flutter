import {useEffect,useMemo,useRef,useState} from 'react';
import {useThree} from '@react-three/fiber';
import type {ThreeEvent} from '@react-three/fiber';
import * as THREE from 'three';
import {planningImpact,labels} from './domain.js';
import {scheduleProblems} from './schedule.js';
import {useStation} from './stationModel.js';
import {Box,WorldButton,WorldLabel} from './WorldUI.js';

const revisionReason='Revisi rencana latihan setelah meninjau dependensi, ketersediaan FBD dan dampak material.';
export function CommandWall(){
  const {gl}=useThree();
  const m=useStation(),snapshot=m.snapshot;
  const [selected,setSelected]=useState('FBD'),[delta,setDelta]=useState(0);
  const wall=useRef<THREE.Group>(null),drag=useRef<{id:string;pointer:number;x:number}|null>(null);
  const plane=useMemo(()=>new THREE.Plane(),[]),point=useMemo(()=>new THREE.Vector3(),[]);
  useEffect(()=>()=>{delete gl.domElement.dataset.ppicDrag;},[gl]);
  if(!snapshot)return null;
  const problems=scheduleProblems(snapshot),impacts=planningImpact(snapshot);
  const localX=(e:ThreeEvent<PointerEvent>)=>{
    if(!wall.current)return 0;
    const normal=new THREE.Vector3(0,0,1).applyQuaternion(wall.current.getWorldQuaternion(new THREE.Quaternion()));
    plane.setFromNormalAndCoplanarPoint(normal,wall.current.getWorldPosition(new THREE.Vector3()));
    if(!e.ray.intersectPlane(plane,point))return 0;
    return wall.current.worldToLocal(point.clone()).x;
  };
  return <group ref={wall} name="PPIC-Command-Wall">
    <Box at={[0,0,-.12]} size={[10.2,3.3,.20]} color="#0e263a" metalness={.48}/>
    <WorldLabel lines={['01 / PRODUCTION COMMAND WALL',`SIM-TAB-001 · ${snapshot.order.quantity_tablets.toLocaleString('id-ID')} tablet sintetis · Rencana v${snapshot.plan.version}`]} width={9.6} height={.52} at={[0,1.25,.002]}/>
    {[0,4,8,12,16,20].map(h=><WorldLabel key={h} lines={[h+'h']} width={.4} height={.17} at={[-2.5+h*.34,.84,.005]} bg="#0e263a" align="center"/>)}
    {snapshot.plan.operations.map((op,i)=>{
      const y=.57-i*.205,conflict=op.id==='FBD'&&problems.some(p=>p.includes('maintenance'));
      return <group key={op.id}>
        <WorldLabel lines={[op.title]} width={2} height={.18} at={[-3.8,y,.005]} bg="#0e263a"/>
        <Box at={[.92,y,-.015]} size={[7.15,.153,.02]} color="#1d394b"/>
        {op.resource==='FBD-01'&&<Box at={[-2.5+4*.34,y,.007]} size={[4*.34,.155,.024]} color="#6c4830"/>}
        <group onPointerDown={e=>{if(m.panel)return;e.stopPropagation();gl.domElement.dataset.ppicDrag='1';setSelected(op.id);drag.current={id:op.id,pointer:e.pointerId,x:localX(e)};(e.target as {setPointerCapture?:(id:number)=>void}|null)?.setPointerCapture?.(e.pointerId);}}
          onPointerMove={e=>{if(drag.current?.pointer===e.pointerId)setDelta(Math.round((localX(e)-drag.current.x)/.34*2)/2);}}
          onPointerUp={e=>{if(drag.current?.pointer!==e.pointerId)return;e.stopPropagation();drag.current=null;delete gl.domElement.dataset.ppicDrag;(e.target as {releasePointerCapture?:(id:number)=>void}|null)?.releasePointerCapture?.(e.pointerId);}}
          onPointerCancel={()=>{drag.current=null;delete gl.domElement.dataset.ppicDrag;setDelta(0);}}>
          <Box at={[-2.5+(op.start+op.duration/2)*.34,y,.033]} size={[op.duration*.34,.16,.035]} color={conflict?'#bc794a':selected===op.id?'#49cfbd':'#377e95'}/>
        </group>
      </group>;
    })}
    <WorldLabel lines={[problems[0]??'Dependensi dan jendela mesin sesuai rencana.', 'Material: '+impacts.filter(p=>p.status!=='MATERIAL_READY').length+' tahap belum siap · Perencanaan bersyarat']} width={9.6} height={.29} at={[0,-1.23,.005]} bg={problems.length?'#5b382b':'#143e47'}/>
    <WorldButton text="Pilih tahap" width={1.3} at={[-3.8,-1.65,.03]} onActivate={()=>{const ops=snapshot.plan.operations;setSelected(ops[(ops.findIndex(o=>o.id===selected)+1)%ops.length].id);setDelta(0);}}/>
    <WorldLabel lines={[selected+'  '+(delta>=0?'+':'')+delta+'h']} width={2.4} height={.25} at={[-1.75,-1.65,.005]}/>
    <WorldButton text="− 30m" width={.83} at={[-.02,-1.65,.03]} onActivate={()=>setDelta(d=>d-.5)}/><WorldButton text="+ 30m" width={.83} at={[.97,-1.65,.03]} onActivate={()=>setDelta(d=>d+.5)}/>
    <WorldButton text="Simpan revisi" width={1.46} at={[2.4,-1.65,.03]} disabled={m.state.busy||delta===0} accent onActivate={()=>void m.workspace.shiftOperation(selected,delta,revisionReason)}/>
    <WorldButton text="Ajukan rencana" width={1.46} at={[4.1,-1.65,.03]} disabled={m.state.busy||problems.length>0||snapshot.plan.status!=='DRAFT'} onActivate={()=>void m.workspace.submitPlan()}/>
    <WorldLabel lines={['Seret kartu, lalu simpan revisi. Slot 30 menit · perubahan mengikuti dependensi.']} width={9.6} height={.22} at={[0,-1.98,.005]} bg="#19394a"/>
  </group>;
}
