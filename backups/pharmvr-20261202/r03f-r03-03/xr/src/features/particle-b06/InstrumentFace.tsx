import {brandedMachine} from '../rd-machine-branding/labels';
import {useEffect,useMemo} from 'react';
import {CanvasTexture,SRGBColorSpace} from 'three';
import type {Method} from './study';

/** Printed process schematic on the existing simulated panel; no live measurement is implied. */
export function InstrumentFace({method}:{method:Method}){
 const wet=method==='wurster';
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=320;
  const c=canvas.getContext('2d')!;c.fillStyle='#dee2e3';c.fillRect(0,0,512,320);
  c.fillStyle='#283642';c.fillRect(0,0,512,62);c.fillStyle='white';c.font='bold 29px Arial';
  c.fillText(brandedMachine(wet?'Penyalut Partikel':'Pengering Semprot'),20,42,472);
  c.fillStyle='#54616b';c.font='18px Arial';c.fillText('Diagram proses',20,92);
  c.lineWidth=6;c.strokeStyle='#546c7a';c.lineJoin='round';
  function path(pts:number[][]){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
  path([[42,202],[100,202],[100,153],[183,153]]);path([[320,144],[386,144],[386,216],[459,216]]);
  c.fillStyle='#acbdc7';c.beginPath();c.moveTo(181,122);c.lineTo(321,122);c.lineTo(321,182);c.lineTo(260,230);c.lineTo(242,230);c.lineTo(181,182);c.closePath();c.fill();c.stroke();
  if(wet){path([[232,150],[232,196]]);path([[270,150],[270,196]]);}else path([[248,118],[248,147],[237,169]]);
  c.fillStyle='#31404b';c.font='18px Arial';c.fillText('Udara',20,244);c.fillText(wet?'Filter':'Siklon',380,244);
  c.fillStyle='#c5ccd0';c.fillRect(0,272,512,48);c.fillStyle='#364450';c.font='bold 17px Arial';c.fillText('R&D   /   S11',20,303);
  const t=new CanvasTexture(canvas);t.colorSpace=SRGBColorSpace;t.anisotropy=4;return t;
 },[wet]);useEffect(()=>()=>texture.dispose(),[texture]);
 return <mesh position={[wet?.38:.99,1.39,.198]}><planeGeometry args={[.264,.177]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>;
}
