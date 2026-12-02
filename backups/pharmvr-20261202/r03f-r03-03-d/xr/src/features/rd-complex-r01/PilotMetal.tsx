import {CanvasTexture, EquirectangularReflectionMapping, MeshStandardMaterial, SRGBColorSpace} from 'three';
import {RoundedBox} from '@react-three/drei';
import {useMemo} from 'react';

// Small, local reflection atlas for satin steel. No environment download or second scene capture.
function reflectionAtlas(){
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=64;
  const ctx=canvas.getContext('2d')!;
  const light=ctx.createLinearGradient(0,0,0,64);
  for(const [y,color] of [[0,'#e1eff3'],[.34,'#a9bdc5'],[.49,'#4e646d'],[.54,'#263a43'],[.73,'#84939c'],[1,'#cad3d4']] as const)light.addColorStop(y,color);
  ctx.fillStyle=light;ctx.fillRect(0,0,128,64);
  for(const [x,w] of [[5,12],[31,4],[53,18],[90,8],[111,3]]){
    ctx.fillStyle='#f9fdff';ctx.fillRect(x,12,w,10);ctx.fillStyle='#637781';ctx.fillRect(x+1,25,2,18);
  }
  const texture=new CanvasTexture(canvas);
  texture.mapping=EquirectangularReflectionMapping;texture.colorSpace=SRGBColorSpace;
  return texture;
}
const atlas=reflectionAtlas();
export const pilotMetal=(color:string,roughness:number,metalness:number)=>
  new MeshStandardMaterial({color,roughness,metalness,envMap:atlas,envMapIntensity:.87});
export const skin=pilotMetal('#c3cdce',.30,.79), trim=pilotMetal('#dde2e1',.18,.88),
  dark=pilotMetal('#42535b',.44,.59), seal=pilotMetal('#263236',.79,.06), enamel=pilotMetal('#bcc7c9',.48,.30);
export type Pt=[number,number,number];
export function Body({at,size,material=skin,r=.018}:{at:Pt;size:Pt;material?:MeshStandardMaterial;r?:number}){
  const dimensions=useMemo(()=>size,[size[0],size[1],size[2]]);
  return <RoundedBox position={at} args={dimensions} radius={r} smoothness={1} material={material}/>;
}
export function TubeSection({at,top,bottom=top,length,material=skin,rotation=[0,0,0],segments=32}:{at:Pt;top:number;bottom?:number;length:number;material?:MeshStandardMaterial;rotation?:Pt;segments?:number}){
  return <mesh position={at} rotation={rotation} material={material}><cylinderGeometry args={[top,bottom,length,segments]}/></mesh>;
}
export function Castor({at}:{at:Pt}){
  return <group position={at}>
    <TubeSection at={[0,.023,0]} top={.055} length={.040} material={seal} rotation={[0,0,Math.PI/2]} segments={14}/>
    <TubeSection at={[0,.023,0]} top={.025} length={.052} material={trim} rotation={[0,0,Math.PI/2]} segments={12}/>
    <Body at={[0,.082,-.014]} size={[.052,.071,.060]} material={dark} r={.007}/>
  </group>;
}
