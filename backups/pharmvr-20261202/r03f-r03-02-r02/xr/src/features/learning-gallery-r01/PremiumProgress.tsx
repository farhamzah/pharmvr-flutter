import {useEffect,useMemo} from 'react';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {progressSections,progressMessage,progressValue,type ProgressView} from '../../components/lobby/prototype/arrivalProgress';

/** Furniture stays inside the original seating footprint; no new navigation geometry. */
export function PremiumProgressSeats(){
 return <>{[-1,1].map(side=><group key={side} name="Progress lounge chair" position={[side*1.49,0,-9.27]} rotation={[0,side<0?Math.PI/2:-Math.PI/2,0]}>
  <RoundedBox args={[1.16,.18,.78]} position={[0,.24,0]} radius={.07} smoothness={4}><meshStandardMaterial color="#233b49" roughness={.55}/></RoundedBox>
  <RoundedBox args={[.91,.20,.66]} position={[0,.405,.025]} radius={.085} smoothness={5}><meshPhysicalMaterial color="#40667b" roughness={.72} sheen={.55} sheenColor="#7c9bab"/></RoundedBox>
  <RoundedBox args={[1.1,.65,.16]} position={[0,.63,-.335]} rotation={[-.11,0,0]} radius={.07} smoothness={5}><meshStandardMaterial color="#29485b" roughness={.62}/></RoundedBox>
  <RoundedBox args={[.88,.40,.11]} position={[0,.665,-.233]} rotation={[-.11,0,0]} radius={.05} smoothness={4}><meshPhysicalMaterial color="#496f84" roughness={.76} sheen={.4}/></RoundedBox>
  {[-1,1].map(s=><group key={s}>
   <RoundedBox args={[.12,.35,.76]} position={[s*.52,.475,0]} radius={.05} smoothness={4}><meshStandardMaterial color="#2b4859" roughness={.58}/></RoundedBox>
   <RoundedBox args={[.135,.065,.65]} position={[s*.52,.655,.025]} radius={.025} smoothness={3}><meshStandardMaterial color="#866d50" roughness={.48}/></RoundedBox>
   {[-1,1].map(z=><mesh key={z} position={[s*.44,.095,z*.26]}><cylinderGeometry args={[.025,.033,.19,12]}/><meshStandardMaterial color="#b1bac0" metalness={.85} roughness={.25}/></mesh>)}
  </group>)}
 </group>)}</>;
}

/** A readable visual projection of the existing ProgressView, never a separate data source. */
export function PremiumProgressMonitor({view}:{view:ProgressView}){
 const status=view.status,data='data' in view?view.data:undefined;
 const unavailableFields='data' in view?view.unavailableFields:undefined;
 const accountName=view.status==='restricted'?view.accountName:undefined;
 const texture=useMemo(()=>{
  const presentation:ProgressView=status==='ready'||status==='partial'
   ?{status,data:data??{},unavailableFields}
   :status==='restricted'?{status,accountName}:{status};
  const c=document.createElement('canvas');c.width=1600;c.height=768;const x=c.getContext('2d')!;
  const background=x.createLinearGradient(0,0,1600,768);
  background.addColorStop(0,'#15354a');background.addColorStop(1,'#091d2a');x.fillStyle=background;x.fillRect(0,0,1600,768);
  const card=(left:number,top:number,width:number,height:number,fill:string)=>{
   x.fillStyle=fill;x.beginPath();x.roundRect(left,top,width,height,15);x.fill();
  };
  const fit=(value:string,width:number)=>{
   let shown=value;
   while(shown.length&&x.measureText(shown).width>width)shown=shown.slice(0,-1);
   return shown===value?shown:shown.slice(0,-1)+'…';
  };
  x.fillStyle='#f3fbff';x.font='bold 59px Arial';x.fillText('Progres Saya',52,88);
  const needsAttention=status==='restricted'||status==='unavailable'||status==='partial';
  card(52,111,1496,59,needsAttention?'#3b382e':'#1c4153');
  x.fillStyle=needsAttention?'#ffe4ae':'#d3f4f8';x.font='30px Arial';
  x.fillText(fit(progressMessage[presentation.status],1440),77,150);
  progressSections.forEach(({title,fields},column)=>{
   const left=52+column*762;
   x.fillStyle='#9bdde4';x.font='bold 29px Arial';x.fillText(title,left,214);
   fields.forEach(([key,label],row)=>{
    const top=232+row*102;
    card(left,top,734,88,'#1b3b4d');
    x.fillStyle='#afcfd8';x.font='26px Arial';x.fillText(label,left+23,top+34);
    x.fillStyle='#f0f8fa';x.font='bold 32px Arial';
    x.fillText(fit(progressValue(presentation,key),688),left+23,top+68);
   });
  });
  card(52,658,1496,69,'#8cdbe1');
  x.fillStyle='#0b2e40';x.font='bold 30px Arial';x.fillText('Buka Monitor Progres',76,702);
  x.textAlign='right';x.font='26px Arial';x.fillText('Klik monitor, tekan E, atau pilih dengan kontrol VR',1521,702);
  const result=new THREE.CanvasTexture(c);result.colorSpace=THREE.SRGBColorSpace;result.anisotropy=4;
  return result;
 },[status,data,unavailableFields,accountName]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <group name="Premium progress account monitor" userData={{presentationOnly:true,status:view.status}}>
  <RoundedBox args={[3.48,1.74,.13]} radius={.065} smoothness={5}><meshPhysicalMaterial color="#72818b" metalness={.86} roughness={.24} clearcoat={.4}/></RoundedBox>
  <RoundedBox args={[3.40,1.66,.035]} position={[0,0,.072]} radius={.045} smoothness={4}><meshStandardMaterial color="#061520" metalness={.35} roughness={.27}/></RoundedBox>
  <mesh position={[0,0,.093]}><planeGeometry args={[3.32,1.594]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  <mesh position={[1.62,-.824,.09]}><circleGeometry args={[.009,12]}/><meshBasicMaterial color="#61d9df" toneMapped={false}/></mesh>
 </group>;
}
