import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {Blocks,CanvasSign,type Block} from '../AtriumPrimitives';
import {AtriumPlant} from './AtriumPlant';
import {targets} from './arrivalLayout';

type Vec=[number,number,number];
type PortalIcon='book'|'factory'|'progress';
const destinationOrder=['learning','factory','progress'] as const;
const portalNotes=['01  /  Galeri pembelajaran','02  /  Akses akun PharmVR','03  /  Laporan akun PharmVR'];
const icons:PortalIcon[]=['book','factory','progress'];

function drawIcon(ctx:CanvasRenderingContext2D,icon:PortalIcon){
  ctx.save();
  ctx.translate(68,40);
  ctx.strokeStyle='#d0eaff';
  ctx.lineWidth=12;
  ctx.lineJoin='round';
  ctx.lineCap='round';
  ctx.beginPath();
  if(icon==='book'){
    ctx.moveTo(55,25);ctx.quadraticCurveTo(24,9,5,18);ctx.lineTo(5,95);
    ctx.quadraticCurveTo(29,88,55,101);
    ctx.quadraticCurveTo(85,88,106,95);ctx.lineTo(106,18);
    ctx.quadraticCurveTo(80,9,55,25);ctx.lineTo(55,101);
  }else if(icon==='factory'){
    ctx.moveTo(7,96);ctx.lineTo(7,55);ctx.lineTo(39,39);ctx.lineTo(39,58);
    ctx.lineTo(68,39);ctx.lineTo(68,59);ctx.lineTo(79,59);
    ctx.lineTo(84,17);ctx.lineTo(104,17);ctx.lineTo(109,96);ctx.closePath();
  }else{
    ctx.rect(10,71,19,23);ctx.rect(44,52,19,42);ctx.rect(78,27,19,67);
  }
  ctx.stroke();
  ctx.restore();
}

export function WayfindingSign({title,detail,width,height,at,dark=false,icon}:{
  title:string;detail:string;width:number;height:number;at:Vec;dark?:boolean;icon?:PortalIcon;
}){
  const texture=useMemo(()=>{
    const c=document.createElement('canvas');
    c.width=1024;
    c.height=Math.round(c.width*height/width);
    const ctx=c.getContext('2d')!;
    const base=icon?220:c.width/2;
    if(icon)drawIcon(ctx,icon);
    ctx.fillStyle=dark?'#19374d':'#edf8ff';
    ctx.textAlign=icon?'left':'center';
    ctx.textBaseline='middle';
    ctx.font=dark?'800 169px Arial':'700 91px Arial';
    ctx.fillText(title,base,c.height*(dark?.43:.36),icon?688:1000);
    ctx.fillStyle=dark?'#344c55':'#c5dfed';
    ctx.font=dark?'700 37px Arial':'600 38px Arial';
    ctx.fillText(detail,base,c.height*.77,icon?688:1000);
    if(icon){
      ctx.strokeStyle='#d3eaff';
      ctx.lineWidth=10;
      ctx.lineCap='round';
      ctx.lineJoin='round';
      ctx.beginPath();
      ctx.moveTo(946,c.height*.25);ctx.lineTo(973,c.height*.37);ctx.lineTo(946,c.height*.49);
      ctx.stroke();
    }
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  },[title,detail,width,height,dark,icon]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh position={at}><planeGeometry args={[width,height]}/>
    <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false}/>
  </mesh>;
}

function arch(outerWidth:number,outerHeight:number,outerRadius:number,innerWidth:number,innerHeight:number,innerRadius:number){
  const a=outerWidth/2,b=innerWidth/2;
  const shape=new THREE.Shape();
  shape.moveTo(-a,0);
  shape.lineTo(-a,outerHeight-outerRadius);
  shape.quadraticCurveTo(-a,outerHeight,-a+outerRadius,outerHeight);
  shape.lineTo(a-outerRadius,outerHeight);
  shape.quadraticCurveTo(a,outerHeight,a,outerHeight-outerRadius);
  shape.lineTo(a,0);
  shape.lineTo(b,0);
  shape.lineTo(b,innerHeight-innerRadius);
  shape.quadraticCurveTo(b,innerHeight,b-innerRadius,innerHeight);
  shape.lineTo(-b+innerRadius,innerHeight);
  shape.quadraticCurveTo(-b,innerHeight,-b,innerHeight-innerRadius);
  shape.lineTo(-b,0);
  shape.closePath();
  return shape;
}
const stoneArch=arch(4.25,3.99,.66,3.13,2.94,.30);
const metalArch=arch(3.92,3.80,.58,3.13,2.94,.30);
const portalLight=arch(3.20,3.01,.34,3.10,2.91,.30);
const casing={depth:.285,bevelEnabled:true,bevelThickness:.042,bevelSize:.045,bevelSegments:2,curveSegments:14};
const inset={depth:.085,bevelEnabled:true,bevelThickness:.025,bevelSize:.027,bevelSegments:2,curveSegments:14};

export function AtriumPortals(){
  return <>{destinationOrder.map((key,i)=><group key={key} position={[targets[key].x,0,0]}>
    <group position={[0,.018,-4.93]}>
      <mesh>
        <extrudeGeometry args={[stoneArch,casing]}/>
        <meshStandardMaterial color="#d4cbbb" metalness={.30} roughness={.34}/>
      </mesh>
      <mesh position={[0,0,.248]}>
        <extrudeGeometry args={[metalArch,inset]}/>
        <meshPhysicalMaterial color={i===0?'#214e70':i===1?'#1b4364':'#254c66'} metalness={.35} roughness={.28} clearcoat={.45}/>
      </mesh>
      <mesh position={[0,0,.364]}>
        <shapeGeometry args={[portalLight,16]}/>
        <meshBasicMaterial color={i===1?'#a9e0ff':'#d4efff'} toneMapped={false}/>
      </mesh>
      <WayfindingSign title={targets[key].title} detail={portalNotes[i]} width={3.38} height={.65} at={[0,3.38,.369]} icon={icons[i]}/>
    </group>
  </group>)}</>;
}

const arrivalWall:Block[]=[
  {p:[-5.59,2.92,9.93],s:[6.83,5.84,.30]},
  {p:[5.59,2.92,9.93],s:[6.83,5.84,.30]},
  {p:[0,4.45,9.93],s:[4.36,2.80,.30]},
  {p:[0,-.05,11.29],s:[4.31,.10,2.97]},
  {p:[0,3.07,11.28],s:[4.31,.18,2.96]},
  {p:[-2.15,1.51,11.27],s:[.10,3.06,3.0]},
  {p:[2.15,1.51,11.27],s:[.10,3.06,3.0]},
  {p:[0,1.52,12.78],s:[4.37,3.10,.14]},
];
const arrivalFins:Block[]=[];
for(const side of [-1,1]){
  for(let i=0;i<12;i++){
    arrivalFins.push({p:[side*(3.38+i*.144),2.56,9.744],s:[.051,4.51,.096]});
  }
}
const arrivalArch=arch(4.82,4.19,.70,3.86,3.06,.36);
const arrivalInlay=arch(4.54,4.04,.64,3.86,3.06,.36);
const arrivalTrim=arch(3.91,3.12,.40,3.83,3.04,.36);

/** The arrival glazing is a visual backdrop inside the existing rear-wall collision. */
export function AtriumArrivalWall(){
  return <>
    <Blocks items={arrivalWall} color="#c5bdac" roughness={.48}/>
    <Blocks items={arrivalFins} color="#a69376" metalness={.19} roughness={.47}/>
    <group position={[0,.018,9.977]} rotation={[0,Math.PI,0]}>
      <mesh>
        <extrudeGeometry args={[arrivalArch,casing]}/>
        <meshStandardMaterial color="#ddd3c4" metalness={.25} roughness={.38}/>
      </mesh>
      <mesh position={[0,0,.248]}>
        <extrudeGeometry args={[arrivalInlay,inset]}/>
        <meshPhysicalMaterial color="#455965" metalness={.45} roughness={.30} clearcoat={.42}/>
      </mesh>
      <mesh position={[0,0,.364]}>
        <shapeGeometry args={[arrivalTrim,16]}/>
        <meshBasicMaterial color="#ffe5bb" toneMapped={false}/>
      </mesh>
      <WayfindingSign title="Arrival Atrium" detail="P H A R M V R  /  O R I E N T A S I" width={3.66} height={.64} at={[0,3.55,.371]}/>
      <mesh position={[0,1.52,.22]}><planeGeometry args={[3.84,3.04]}/>
        <meshPhysicalMaterial color="#b1c9d6" metalness={.26} roughness={.20} clearcoat={.56}
          transparent opacity={.26} depthWrite={false} side={THREE.DoubleSide}/>
      </mesh>
      <mesh position={[0,1.52,.227]}><boxGeometry args={[.028,3.03,.041]}/>
        <meshStandardMaterial color="#a3b1b3" metalness={.64} roughness={.30}/>
      </mesh>
      <mesh position={[0,1.12,.229]}><boxGeometry args={[3.80,.039,.043]}/>
        <meshStandardMaterial color="#c9c8bb" metalness={.61} roughness={.31}/>
      </mesh>
      <CanvasSign text="AREA KEDATANGAN" sub="Pusat pembelajaran industri farmasi" width={2.72} height={.52} position={[0,1.83,-2.68]} bg="#395866"/>
    </group>
    {[-1,1].map(side=><group key={side}>
      <AtriumPlant at={[side*1.52,0,11.54]} scale={1.38} turn={side}/>
      <mesh position={[side*2.92,2.70,9.704]}><boxGeometry args={[.032,4.81,.028]}/>
        <meshBasicMaterial color="#ffdfac" toneMapped={false}/>
      </mesh>
    </group>)}
    {[10.48,11.45,12.43].map(z=><mesh key={z} position={[0,2.968,z]}>
      <boxGeometry args={[1.66,.023,.21]}/><meshBasicMaterial color="#ffe8c6" toneMapped={false}/>
    </mesh>)}
  </>;
}
