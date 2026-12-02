import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {Environment,RoundedBox} from '@react-three/drei';
import {Blocks,type Block} from '../AtriumPrimitives';
import {AtriumFloor} from './AtriumFloor';
import {AtriumPortals,WayfindingSign} from './AtriumPortals';
import {AtriumPlant} from './AtriumPlant';

type Vec = [number,number,number];

const atriumFrame:Block[]=[];
const balconyTrim:Block[]=[];
const balconyGlass:Block[]=[];
const glazing:Block[]=[];
const eaves:Block[]=[];
const ceilingMullions:Block[]=[];
for(const side of [-1,1]){
  eaves.push(
    {p:[side*8.91,.46,2.22],s:[.28,.91,15.2]},
    {p:[side*8.58,3.17,2.22],s:[.86,.30,15.2]},
    {p:[side*8.90,3.32,2.22],s:[.27,.43,15.2]},
    {p:[side*8.91,5.64,2.22],s:[.29,.42,15.2]},
  );
  balconyTrim.push(
    {p:[side*8.15,3.97,2.22],s:[.042,.055,15.06]},
    {p:[side*8.15,3.35,2.22],s:[.036,.045,15.06]},
    {p:[side*8.14,3.08,2.22],s:[.023,.04,15.06]},
  );
  for(let i=0;i<6;i++){
    const z=-3.85+i*2.43;
    atriumFrame.push(
      {p:[side*8.72,2.94,z-1.16],s:[.20,5.70,.12]},
      {p:[side*8.75,2.13,z],s:[.07,.056,2.35]},
      {p:[side*8.75,4.58,z],s:[.067,.061,2.35]},
    );
    balconyTrim.push({p:[side*8.16,3.61,z-1.16],s:[.043,.71,.043]});
    balconyGlass.push({p:[side*8.17,3.66,z],s:[.017,.61,2.35]});
    glazing.push(
      {p:[side*8.81,1.96,z],s:[.018,2.20,2.37]},
      {p:[side*8.81,4.58,z],s:[.018,1.57,2.37]},
    );
  }
}
for(let i=-3;i<=3;i++){
  const x=i*1.23;
  const span=2*4.32*Math.sqrt(1-(x/5.18)**2);
  ceilingMullions.push({p:[x,5.87,.85],s:[.063,.135,span]});
}
for(let i=-2;i<=2;i++){
  const z=i*1.33;
  const span=2*5.18*Math.sqrt(1-(z/4.32)**2);
  ceilingMullions.push({p:[0,5.87,z+.85],s:[span,.135,.065]});
}

function paintTexture(draw:(context:CanvasRenderingContext2D,size:number)=>void,size:number){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  draw(canvas.getContext('2d')!,size);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}
function paintSky(ctx:CanvasRenderingContext2D,n:number){
  const daylight=ctx.createLinearGradient(0,0,0,n);
  daylight.addColorStop(0,'#71a8d5');
  daylight.addColorStop(.54,'#a7d0ec');
  daylight.addColorStop(1,'#d6e5e9');
  ctx.fillStyle=daylight;
  ctx.fillRect(0,0,n,n);
  const clouds=[
    [.14,.31,.25,.067],[.30,.27,.21,.095],[.47,.36,.29,.060],
    [.70,.23,.22,.065],[.91,.37,.31,.078],[.18,.54,.31,.053],
  ];
  for(const [x,y,wide,tall] of clouds){
    ctx.save();
    ctx.translate(x*n,y*n);
    ctx.scale(wide*n,tall*n);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(255,255,255,.77)');
    g.addColorStop(.54,'rgba(245,251,255,.42)');
    g.addColorStop(1,'rgba(245,251,255,0)');
    ctx.fillStyle=g;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
}
function paintContact(ctx:CanvasRenderingContext2D,n:number){
  const g=ctx.createRadialGradient(n*.5,n*.5,n*.10,n*.5,n*.5,n*.49);
  g.addColorStop(0,'rgba(13,28,39,.68)');
  g.addColorStop(.51,'rgba(22,38,48,.35)');
  g.addColorStop(1,'rgba(19,39,52,0)');
  ctx.fillStyle=g;
  ctx.fillRect(0,0,n,n);
}

function paintWallWash(ctx:CanvasRenderingContext2D,n:number){
  ctx.translate(n*.5,n*.5);
  ctx.scale(n*.5,n*.5);
  const glow=ctx.createRadialGradient(0,0,0,0,0,1);
  glow.addColorStop(0,'rgba(255,222,172,.39)');
  glow.addColorStop(.34,'rgba(255,224,181,.24)');
  glow.addColorStop(1,'rgba(255,226,189,0)');
  ctx.fillStyle=glow;
  ctx.fillRect(-1,-1,2,2);
}

const roof=(()=>{
  const shape=new THREE.Shape();
  shape.moveTo(-9,-6.11);
  shape.lineTo(9,-6.11);
  shape.lineTo(9,9.10);
  shape.lineTo(-9,9.10);
  shape.closePath();
  const oculus=new THREE.Path();
  oculus.absellipse(0,0,5.18,4.32,0,Math.PI*2,true);
  shape.holes.push(oculus);
  return shape;
})();
const skylightRim=new THREE.EllipseCurve(0,0,5.18,4.32,0,2*Math.PI);
const skylightCurve=new THREE.CatmullRomCurve3(
  skylightRim.getPoints(95).slice(0,-1).map(({x,y})=>new THREE.Vector3(x,5.75,y+.85)),true);
const chandelierRadii=[2.35,3.64];
const chandelierHeights=[4.98,5.25];
const cables:Block[]=[];
for(let i=0;i<2;i++){
  for(let j=0;j<4;j++){
    const angle=(j+.5)*Math.PI/2;
    const y=chandelierHeights[i];
    cables.push({p:[Math.cos(angle)*chandelierRadii[i],(y+5.80)/2,Math.sin(angle)*chandelierRadii[i]+.65],s:[.012,5.80-y,.012]});
  }
}

function glassMatrices(panels:Block[]){
  return panels.map(({p,s})=>new THREE.Matrix4().compose(
    new THREE.Vector3(...p),new THREE.Quaternion(),new THREE.Vector3(...s)));
}
const windowMatrices=glassMatrices(glazing);
const railingMatrices=glassMatrices(balconyGlass);
function GlassLayer({matrices,tint,opacity}:{matrices:THREE.Matrix4[];tint:string;opacity:number}){
  return <instancedMesh
    args={[undefined,undefined,matrices.length]}
    ref={mesh=>{
      if(!mesh)return;
      matrices.forEach((matrix,index)=>mesh.setMatrixAt(index,matrix));
      mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
    }}>
    <boxGeometry/>
    <meshStandardMaterial color={tint} transparent opacity={opacity} depthWrite={false} roughness={.24} metalness={.27}/>
  </instancedMesh>;
}

function guide(points:Vec[]){
  return new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)));
}
const routes=[
  guide([[-.92,.016,8.92],[-1.78,.016,6.58],[-3.8,.016,3.35],[-5,.016,-.58],[-5,.016,-4.55]]),
  guide([[.92,.016,8.92],[1.78,.016,6.58],[3.8,.016,3.35],[5,.016,-.58],[5,.016,-4.55]]),
  guide([[2.99,.018,5.32],[3.21,.018,2.24],[3.26,.018,-.6],[1.64,.018,-2.62],[0,.018,-4.55]]),
];
function routeStrip(curve:THREE.CatmullRomCurve3){
  const positions:number[]=[],indices:number[]=[];
  const segments=64;
  for(let i=0;i<=segments;i++){
    const t=i/segments;
    const at=curve.getPointAt(t),direction=curve.getTangentAt(t);
    positions.push(at.x-direction.z*.14,at.y,at.z+direction.x*.14);
    positions.push(at.x+direction.z*.14,at.y,at.z-direction.x*.14);
    if(i<segments)indices.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);
  }
  return {positions:new Float32Array(positions),indices:new Uint16Array(indices)};
}
const routeBuffers=routes.map(routeStrip);

export function AtriumFinish({logo,environment=true}:{logo:THREE.Texture;environment?:boolean}){
  const sky=useMemo(()=>paintTexture(paintSky,512),[]);
  const contact=useMemo(()=>paintTexture(paintContact,128),[]);
  const wallWash=useMemo(()=>paintTexture(paintWallWash,128),[]);
  useEffect(()=>()=>{sky.dispose();contact.dispose();wallWash.dispose();},[sky,contact,wallWash]);
  const logoImage=logo.image as {width:number;height:number};
  const logoAspect=logoImage.width/logoImage.height;
  return <>
    {environment&&<Environment files="/assets/tabletting-hero/cleanroom-reflections.hdr" background={false}/>}
    <AtriumFloor/>
    {([[0,.009,0,6.6,3.34],[-5,.010,-4.03,4.05,2.27],[5,.010,-4.03,4.05,2.27],[5.93,.010,2,2.51,2.07]] as const).map(([x,y,z,w,h])=>
      <mesh key={x+z} position={[x,y,z]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[w,h]}/><meshBasicMaterial map={contact} transparent depthWrite={false} toneMapped={false}/>
      </mesh>)}
    <Blocks items={eaves} color="#e0d9cd" roughness={.52}/>
    <Blocks items={atriumFrame} color="#7d929f" metalness={.51} roughness={.37}/>
    <Blocks items={balconyTrim} color="#acb9bc" metalness={.62} roughness={.31}/>
    <Blocks items={ceilingMullions} color="#8199aa" metalness={.36} roughness={.41}/>
    <Blocks items={cables} color="#c3c0b7" metalness={.57} roughness={.41}/>
    <GlassLayer matrices={windowMatrices} tint="#b0d9ef" opacity={.18}/>
    <GlassLayer matrices={railingMatrices} tint="#bad1d8" opacity={.32}/>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*11.76,3.12,2.22]} rotation={[0,-side*Math.PI/2,0]}>
        <planeGeometry args={[21.10,7.15]}/><meshBasicMaterial map={sky} toneMapped={false}/>
      </mesh>
      <mesh position={[side*8.11,3.05,2.22]}>
        <boxGeometry args={[.023,.026,14.94]}/><meshBasicMaterial color="#ffe6ba" toneMapped={false}/>
      </mesh>
      <AtriumPlant at={[side*8.46,3.33,-3.7]} scale={1.04} turn={side*.7}/>
      <AtriumPlant at={[side*8.47,3.33,-2.75]} scale={.79} turn={side*1.9}/>
      <AtriumPlant at={[side*8.46,3.33,.4]} scale={.84} turn={side*1.3}/>
      <AtriumPlant at={[side*8.45,3.33,4.93]} scale={1.17} turn={side*.87}/>
      <mesh position={[side*9.60,.27,2.55]}>
        <boxGeometry args={[1.28,.53,10.6]}/><meshStandardMaterial color="#a59c88" roughness={.59}/>
      </mesh>
      <AtriumPlant at={[side*9.72,.53,-.7]} scale={1.64} turn={side*.62}/>
      <AtriumPlant at={[side*9.64,.53,3.89]} scale={1.48} turn={side*.92}/>
    </group>)}
    <mesh position={[0,5.80,.85]} rotation={[Math.PI/2,0,0]}>
      <shapeGeometry args={[roof,40]}/><meshStandardMaterial color="#eee6da" roughness={.59} emissive="#bfcddd" emissiveIntensity={.18}/>
    </mesh>
    <mesh position={[0,5.99,.85]} rotation={[Math.PI/2,0,0]}>
      <planeGeometry args={[11,9.3]}/><meshBasicMaterial map={sky} toneMapped={false}/>
    </mesh>
    <mesh><tubeGeometry args={[skylightCurve,104,.094,8,true]}/><meshStandardMaterial color="#cbc8be" metalness={.48} roughness={.32}/></mesh>
    {chandelierRadii.map((radius,i)=><group key={radius} position={[0,chandelierHeights[i],.65]} rotation={[Math.PI/2,0,0]}>
      <mesh><torusGeometry args={[radius,.068,8,100]}/><meshStandardMaterial color="#bfb7a6" metalness={.52} roughness={.28}/></mesh>
      <mesh position={[0,0,.047]}><torusGeometry args={[radius,.043,8,100]}/><meshBasicMaterial color="#fff0d7" toneMapped={false}/></mesh>
    </group>)}
    <RoundedBox args={[7.44,1.44,.23]} position={[0,4.62,-5.0]} radius={.14} smoothness={4}>
      <meshStandardMaterial color="#e1d9c9" metalness={.15} roughness={.48}/>
    </RoundedBox>
    <mesh position={[-1.99,4.65,-4.872]}>
      <planeGeometry args={[.82*logoAspect,.82]}/><meshBasicMaterial map={logo} transparent toneMapped={false}/>
    </mesh>
    <WayfindingSign title="PharmVR" detail="PUSAT PEMBELAJARAN INDUSTRI FARMASI" width={3.95} height={1.08} at={[.40,4.64,-4.866]} dark/>
    {[-7.37,-2.51,2.51,7.37].map(x=><group key={x} position={[x,2.71,-5.042]}>
      <mesh position={[0,0,-.011]}>
        <planeGeometry args={[.91,5.05]}/><meshBasicMaterial map={wallWash} transparent depthWrite={false} toneMapped={false}/>
      </mesh>
      <mesh><boxGeometry args={[.023,4.77,.019]}/><meshBasicMaterial color="#fff0d2" toneMapped={false}/></mesh>
    </group>)}
    <mesh position={[0,.018,0]} scale={[3.17,1.53,1]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.984,1,96]}/><meshBasicMaterial color="#bfab86" toneMapped={false}/>
    </mesh>
    <AtriumPortals/>
    {routes.map((curve,i)=><group key={i}>
      <mesh>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[routeBuffers[i].positions,3]}/>
          <bufferAttribute attach="index" args={[routeBuffers[i].indices,1]}/>
        </bufferGeometry>
        <meshBasicMaterial color={i===2?'#537282':'#266087'} side={THREE.DoubleSide}/>
      </mesh>
      <mesh position={[0,.003,0]}>
        <tubeGeometry args={[curve,64,.018,6,false]}/>
        <meshBasicMaterial color={i===2?'#f2cb96':'#96d9ff'} toneMapped={false}/>
      </mesh>
    </group>)}
  </>;
}
