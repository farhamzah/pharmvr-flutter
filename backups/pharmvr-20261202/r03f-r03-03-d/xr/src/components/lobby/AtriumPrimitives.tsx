import React,{useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
export type Block={p:[number,number,number];s:[number,number,number];r?:[number,number,number]};
export function Blocks({items,color,metalness=0,roughness=.7}:{items:Block[];color:string;metalness?:number;roughness?:number}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{const o=new THREE.Object3D();items.forEach((v,i)=>{o.position.set(...v.p);o.scale.set(...v.s);o.rotation.set(...(v.r??[0,0,0]));o.updateMatrix();ref.current!.setMatrixAt(i,o.matrix);});ref.current!.instanceMatrix.needsUpdate=true;ref.current!.computeBoundingSphere();},[items]);
 return <instancedMesh ref={ref} args={[undefined,undefined,items.length]} castShadow receiveShadow><boxGeometry/><meshStandardMaterial color={color} roughness={roughness} metalness={metalness}/></instancedMesh>;
}
/** Original raster signage drawn with the device's system font; no downloadable font dependency. */
export function CanvasSign({text,sub='',width=2,height=.5,bg='#173e43',fg='#f5f0e4',position=[0,0,0],rotation=[0,0,0],wrap=false}:{text:string;sub?:string;width?:number;height?:number;bg?:string;fg?:string;position?:[number,number,number];rotation?:[number,number,number];wrap?:boolean}){
 const tex=useMemo(()=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.max(128,Math.round(1024*height/width));const x=c.getContext('2d')!;x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`600 ${Math.min(c.height*(sub?.28:.42),90)}px Arial`;if(wrap){x.font='400 34px Arial';const lines:string[]=[];let line='';for(const word of text.split(' ')){const next=line?line+' '+word:word;if(x.measureText(next).width>c.width*.87&&line){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);lines.forEach((v,i)=>x.fillText(v,c.width/2,c.height/2+(i-(lines.length-1)/2)*43));}else x.fillText(text,c.width/2,c.height*(sub?.36:.5),c.width*.92);if(sub){x.font=`400 ${Math.min(c.height*.15,32)}px Arial`;x.fillStyle=fg;x.fillText(sub,c.width/2,c.height*.73,c.width*.91);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;return t;},[text,sub,width,height,bg,fg,wrap]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <mesh position={position} rotation={rotation}><planeGeometry args={[width,height]}/><meshBasicMaterial map={tex} toneMapped={false}/></mesh>;
}
