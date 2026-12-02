import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
export type Vec3=[number,number,number];
export function Box({at,size,color='#16354b',metalness=.2,roughness=.5}:{at:Vec3;size:Vec3;color?:string;metalness?:number;roughness?:number}) {
  return <mesh position={at} receiveShadow castShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metalness} roughness={roughness}/></mesh>;
}
export function WorldLabel({lines,width=2,height=.5,at=[0,0,0],bg='#122d43',color='#e9f8fa',align='left'}:{
  lines:string[];width?:number;height?:number;at?:Vec3;bg?:string;color?:string;align?:'left'|'center';
}) {
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.max(16,Math.round(1024*height/width));
    const ctx=canvas.getContext('2d')!;ctx.clearRect(0,0,canvas.width,canvas.height);if(bg!=='transparent'){ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(0,0,canvas.width,canvas.height,8);ctx.fill();}
    ctx.fillStyle=color;ctx.textBaseline='middle';ctx.textAlign=align;
    const font=canvas.height/Math.max(1,lines.length)*.66;
    lines.forEach((line,i)=>{ctx.font=(i===0?'650 ':'450 ')+(i===0?font:font*.92)+'px "Segoe UI", Arial';ctx.fillText(line,align==='center'?512:34,(i+.5)*canvas.height/lines.length,align==='center'?960:950);});
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
  },[lines.join('\n'),width,height,bg,color,align]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh position={at}><planeGeometry args={[width,height]}/><meshBasicMaterial map={texture} toneMapped={false} transparent alphaTest={.008} depthWrite={false}/></mesh>;
}
