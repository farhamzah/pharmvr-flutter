import {useEffect,useMemo} from 'react';
import * as THREE from 'three';

/** Visual specimens only; no formula, dose, production scenario or assessment. */
export function DosageForm({kind,logo}:{kind:'capsule'|'syrup';logo:THREE.Texture}){
 const label=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=960;
  const ctx=canvas.getContext('2d')!;
  const paper=ctx.createLinearGradient(0,0,1536,0);
  paper.addColorStop(0,'#e8e7df');paper.addColorStop(.24,'#fbfaf4');paper.addColorStop(.76,'#fbfaf4');paper.addColorStop(1,'#e8e7df');
  ctx.fillStyle=paper;ctx.fillRect(0,0,1536,960);
  // Restrained ink coverage, aligned print margins and a clear educational disclaimer.
  ctx.fillStyle='#123f50';ctx.fillRect(0,0,1536,64);
  ctx.textAlign='center';ctx.fillStyle='#f5fbfa';ctx.font='500 23px Arial';
  ctx.fillText('P H A R M V R   /   L E A R N I N G   C O L L E C T I O N',768,41);
  ctx.fillStyle='#159ba3';ctx.fillRect(0,64,1536,10);
  const image=logo.image as CanvasImageSource;
  if(image)ctx.drawImage(image,373,120,140,140);
  ctx.fillStyle='#143d4f';ctx.font='bold 107px Arial';ctx.fillText('PharmVR',830,223);
  ctx.font='24px Arial';ctx.fillStyle='#557780';ctx.fillText('PHARMACEUTICAL LEARNING GALLERY',768,287);
  ctx.strokeStyle='#a6c6c4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(145,319);ctx.lineTo(1391,319);ctx.stroke();
  ctx.fillStyle='#123f50';ctx.font='bold 126px Arial';ctx.fillText('SIRUP',768,456);
  ctx.fillStyle='#497078';ctx.font='29px Arial';ctx.fillText('CONTOH SEDIAAN CAIR',768,504);
  // A printed spoon and drop illustration; no fruit, dose or therapeutic claim.
  const seal=ctx.createLinearGradient(0,544,0,770);seal.addColorStop(0,'#e6f4ef');seal.addColorStop(1,'#c8e6df');
  ctx.fillStyle=seal;ctx.beginPath();ctx.ellipse(768,650,143,119,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#1c8a8e';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(768,650,143,119,0,0,Math.PI*2);ctx.stroke();
  ctx.save();ctx.translate(750,680);ctx.rotate(-.28);
  ctx.fillStyle='#fafdf9';ctx.strokeStyle='#42767a';ctx.lineWidth=5;
  ctx.beginPath();ctx.roundRect(-94,-15,169,30,15);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(91,0,45,31,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#cf9240';ctx.beginPath();ctx.ellipse(91,1,32,19,0,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.fillStyle='#be7d29';ctx.beginPath();ctx.moveTo(809,566);ctx.bezierCurveTo(799,583,787,599,787,610);ctx.bezierCurveTo(787,640,831,640,831,610);ctx.bezierCurveTo(831,599,819,583,809,566);ctx.fill();
  ctx.strokeStyle='#edc488';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(800,606);ctx.quadraticCurveTo(797,618,806,621);ctx.stroke();
  ctx.fillStyle='#527b7d';ctx.font='23px Arial';ctx.fillText('SPESIMEN VISUAL  /  DISPLAY 01',768,809);
  ctx.fillStyle='#143f50';ctx.fillRect(0,846,1536,114);
  ctx.fillStyle='#e9f6ef';ctx.font='bold 30px Arial';ctx.fillText('MODEL EDUKASI',768,894);
  ctx.fillStyle='#ccdfdd';ctx.font='23px Arial';ctx.fillText('Bukan obat / tidak untuk dikonsumsi',768,930);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
 },[logo]);
 useEffect(()=>()=>label.dispose(),[label]);
 const bottle=useMemo(()=>[[0,0],[.115,0],[.139,.025],[.145,.06],[.145,.36],[.136,.40],[.086,.46],[.075,.48],[.075,.54],[0,.54]].map(([r,y])=>new THREE.Vector2(r,y)),[]);
 if(kind==='capsule')return <group name="Dosage specimen CAPSULE" position={[0,.19,0]} rotation={[Math.PI/2,0,.25]} userData={{dosageForm:'KAPSUL',visualOnly:true}}>
  {[-1,1].map(side=><group key={side}>
   <mesh position={[0,side*.073,0]}><cylinderGeometry args={[.117,.117,.146,32]}/><meshPhysicalMaterial color={side<0?'#f1e8d3':'#1687a2'} roughness={.25} clearcoat={.65}/></mesh>
   <mesh position={[0,side*.146,0]} rotation={side<0?[Math.PI,0,0]:[0,0,0]}><sphereGeometry args={[.117,32,16,0,Math.PI*2,0,Math.PI/2]}/><meshPhysicalMaterial color={side<0?'#f1e8d3':'#1687a2'} roughness={.25} clearcoat={.65}/></mesh>
  </group>)}
  <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.117,.003,6,32]}/><meshStandardMaterial color="#c6ddd9" roughness={.35}/></mesh>
 </group>;
 return <group name="Dosage specimen SYRUP" position={[0,.067,0]} userData={{dosageForm:'SIRUP',visualOnly:true}}>
  <mesh><latheGeometry args={[bottle,40]}/><meshPhysicalMaterial color="#82431c" roughness={.22} clearcoat={.8} metalness={.03}/></mesh>
  <mesh position={[0,.56,0]}><cylinderGeometry args={[.091,.091,.085,32]}/><meshStandardMaterial color="#e6ebeb" roughness={.32} metalness={.25}/></mesh>
  <mesh position={[0,.526,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.087,.005,6,32]}/><meshStandardMaterial color="#9aa9af" metalness={.55} roughness={.28}/></mesh>
  <mesh position={[0,.231,0]} name="Printed wraparound PharmVR syrup label">
   <cylinderGeometry args={[.1466,.1466,.24,48,1,true,Math.PI/2-1.25,2.5]}/>
   <meshStandardMaterial map={label} color="#ffffff" roughness={.58} metalness={0}/>
  </mesh>
 </group>;
}
