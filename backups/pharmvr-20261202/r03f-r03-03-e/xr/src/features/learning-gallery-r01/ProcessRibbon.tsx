import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
export default function ProcessRibbon(){
 const texture=useMemo(()=>{
 const c=document.createElement('canvas');c.width=2400;c.height=440;const x=c.getContext('2d')!;
 const gradient=x.createLinearGradient(0,0,0,440);gradient.addColorStop(0,'#0c5277');gradient.addColorStop(.5,'#126c8d');gradient.addColorStop(1,'#083b60');x.fillStyle=gradient;x.fillRect(0,0,2400,440);
 x.strokeStyle='#3d9cbb';x.lineWidth=1;
 for(let i=0;i<2400;i+=70){x.beginPath();x.moveTo(i,0);x.lineTo(i,440);x.stroke();}
 for(let y=0;y<440;y+=70){x.beginPath();x.moveTo(0,y);x.lineTo(2400,y);x.stroke();}
 const labels=['SERBUK','GRANUL','TABLET'];
 labels.forEach((label,i)=>{
 const at=440+i*760;x.fillStyle='#f5fcff';x.textAlign='center';x.font='600 52px Arial';x.fillText(label,at,360);
 if(i<2){x.font='56px Arial';x.fillStyle='#7be9fa';x.fillText('>',at+380,210);}
 x.strokeStyle='#80e5ed';x.lineWidth=3;x.beginPath();x.arc(at,180,115,0,Math.PI*2);x.stroke();
 x.fillStyle=i===1?'#d8c6a2':'#f5f2e6';
 if(i<2)for(let k=0;k<70;k++){const a=k*2.4,r=80*Math.sqrt((k+1)/70);x.beginPath();x.arc(at+Math.cos(a)*r,185+Math.sin(a)*r,i===0?3:7,0,Math.PI*2);x.fill();}
 else for(const [dx,dy] of [[-38,-35],[35,-5],[-30,40]]){x.beginPath();x.ellipse(at+dx,180+dy,38,22,-.15,0,Math.PI*2);x.fill();x.strokeStyle='#bcc8cc';x.lineWidth=3;x.beginPath();x.moveTo(at+dx-22,180+dy);x.lineTo(at+dx+22,180+dy);x.stroke();}
 });const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
 },[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <group position={[0,4,-32.2]}>
 <mesh rotation={[0,0,0]}><cylinderGeometry args={[2.75,2.75,1.18,80,1,true,-Math.PI/2,Math.PI]}/><meshBasicMaterial map={texture} transparent opacity={.92} side={THREE.DoubleSide} toneMapped={false}/></mesh>
 {[.61,-.61].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[2.75,.025,8,80,Math.PI]}/><meshBasicMaterial color="#8ae6f3" toneMapped={false}/></mesh>)}
 </group>;
}
