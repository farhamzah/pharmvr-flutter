import {memo,useMemo,useEffect} from 'react';
import {CanvasTexture,SRGBColorSpace} from 'three';
import {Blocks,type Block,CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {bayFixtures,pilotEquipment,particleLayout} from './wetBayPlan';
import {dark,skin,trim} from './PilotMetal';
import {ServiceFittings,type Fitting} from './ServiceFittings';

const block=(x:number,y:number,z:number,w:number,h:number,d:number):Block=>({p:[x,y,z],s:[w,h,d]});

// A frosted interior light panel. One local surface map for all seven panes.
export const BorrowedLight=memo(function BorrowedLight({stations}:{stations:number[]}){
  const map=useMemo(()=>{
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=96;
    const ctx=canvas.getContext('2d')!, daylight=ctx.createLinearGradient(0,0,16,96);
    daylight.addColorStop(0,'#a7aec1');daylight.addColorStop(.11,'#dedfe4');daylight.addColorStop(.46,'#f0ede4');
    daylight.addColorStop(.70,'#d7d4d3');daylight.addColorStop(.73,'#c0bdbd');daylight.addColorStop(1,'#989698');
    ctx.fillStyle=daylight;ctx.fillRect(0,0,128,96);
    const rim=ctx.createLinearGradient(0,0,128,0);rim.addColorStop(0,'rgba(41,59,65,.20)');rim.addColorStop(.06,'rgba(41,59,65,0)');rim.addColorStop(.92,'rgba(41,59,65,0)');rim.addColorStop(1,'rgba(41,59,65,.18)');
    ctx.fillStyle=rim;ctx.fillRect(0,0,128,96);
    const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;return texture;
  },[]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <group>{stations.map(x=><mesh key={x} position={[x,2.61,-14.148]} rotation={[0,Math.PI,0]}>
    <planeGeometry args={[2.07,1.054]}/><meshBasicMaterial map={map} toneMapped={false}/>
  </mesh>)}</group>;
});

// The recessed wash bowl and clean storage share the existing wash-station footprint.
export function WashBowl({width}:{width:number}){
  const left=-.86,right=-.10,front=.244,back=-.191,half=width/2;
  return <group name="B01R02.WashBasinAndCleanTools">
    <Blocks color="#c0c0bd" metalness={.58} roughness={.31} items={[
      block((-half+left)/2,.9,0,left+half,.075,.82),block((right+half)/2,.9,0,half-right,.075,.82),
      block((right+left)/2,.9,(-.41+back)/2,right-left,.075,back+.41),
      block((right+left)/2,.9,(.41+front)/2,right-left,.075,.41-front),
      block(left,.84,.026,.012,.192,front-back),block(right,.84,.026,.012,.192,front-back),
      block(-.48,.84,front,.76,.192,.013),block(-.48,.84,back,.76,.192,.013),
      block(-.48,.745,.026,.76,.012,.44),block(0,1.16,-.414,width,.459,.024),
      ...[0,1,2,3,4,5,6].map(i=>block(.024+i*.069,.942,.022,.012,.009,.344)),
      block(.84,1.18,-.30,.59,.02,.155),block(.84,1.187,-.230,.59,.032,.012),
      ...[.61,1.06].map(x=>block(x,1.08,-.338,.016,.20,.028)),
    ]}/>
    <ServiceFittings material={dark} items={[{at:[-.48,.754,.026],radius:.041,length:.004}]}/>
    <ServiceFittings material={trim} items={[
      ...[0,1,2,3,4,5].map(i=>({at:[-.48+Math.cos(i*Math.PI/3)*.034,.757,.026+Math.sin(i*Math.PI/3)*.034] as [number,number,number],radius:.004,length:.003})),
      {at:[.636,1.245,-.301],radius:.044,length:.106},{at:[.755,1.25,-.301],radius:.051,length:.116},
      {at:[.636,1.307,-.301],radius:.049,length:.018},{at:[.755,1.315,-.301],radius:.055,length:.018},
    ]}/>
    <group name="Penyimpanan aksesori meja" position={[-.45,.282,0]}>
      <ServiceFittings material={skin} items={[
        {at:[-.27,.086,0],radius:.170,length:.155},{at:[-.27,.167,0],radius:.177,length:.024},
        {at:[.18,.054,0],radius:.137,length:.101},{at:[.18,.113,0],radius:.143,length:.022},
      ]}/>
      <ServiceFittings material={trim} items={[{at:[-.27,.036,0],radius:.175,length:.015},{at:[-.27,.114,0],radius:.174,length:.014}]}/>
      <Blocks color="#596a6a" items={[block(-.27,.191,0,.107,.020,.025),block(.18,.136,0,.094,.018,.022)]}/>
    </group>
    <Blocks color="#ced9d4" metalness={.27} roughness={.38} items={[block(1.01,1.032,.015,.20,.18,.19),block(1.01,1.127,.015,.21,.02,.20)]}/>
  </group>;
}

const plantX=pilotEquipment.fbd.x+.65,plantZ=pilotEquipment.fbd.z-.28;
const capture:Fitting[]=[
  {at:[plantX,2.65,plantZ],radius:.100,length:1.50},
  {at:[plantX,3.40,(plantZ-17.36)/2],radius:.10,length:-17.36-plantZ,axis:'z'},
  {at:[(plantX-17.97)/2,3.40,-17.36],radius:.10,length:plantX+17.97,axis:'x'},
];
const joints:Fitting[]=[
  ...[1.81,1.96,2.07,3.25,3.41].map(y=>({at:[plantX,y,plantZ] as [number,number,number],radius:.115,length:.048})),
  ...[-14.1,-15.85,-17.80].map(x=>({at:[x,3.40,-17.36] as [number,number,number],axis:'x' as const,radius:.116,length:.048})),
  {at:[plantX,1.857,plantZ],radius:.094,length:.13},
];
const coupling:Fitting[]=Array.from({length:8},(_,i)=>({at:[plantX,1.968+i*.014,plantZ],radius:.106,length:.008}));
const shell=[
  block(-17.97,3.43,-17.36,.45,.38,.35),
  ...[-14.1,-15.85].map(x=>block(x,3.68,-17.36,.02,.51,.024)),
  ...[-29.4,-26.9,-24.4,-21.9,-19.4,-16.9,-14.4,-11.9].map(x=>block(x,.154,-14.079,2.48,.242,.044)),
  ...[-27.5,-24.5,-21.5,-18.5,-15.5].map(x=>block(x,.154,-28.91,2.99,.242,.044)),
  ...[-27,-23,-19,-15].map(z=>block(-30.90,.154,z,.044,.242,3.99)),
];

export const BayServices=memo(function BayServices(){
  return <group name="B01R02.ServiceDropAndEquipmentStorage">
    <ServiceFittings items={capture} material={skin}/><ServiceFittings items={joints} material={trim}/><ServiceFittings items={coupling} material={dark}/>
    <Blocks color="#aaa9a7" metalness={.43} roughness={.38} items={shell}/>
    <group position={[bayFixtures.service.x,0,bayFixtures.service.z]}>
      <Blocks color="#716e68" metalness={.36} items={[block(.262,.507,0,.037,.384,.95),block(.267,1.70,0,.028,.147,.94)]}/>
      <Blocks color="#cdcac4" metalness={.48} items={[block(.290,.502,0,.036,.34,.915),block(.317,.525,-.348,.024,.101,.036)]}/>
      <CanvasSign text="AKSESORI BERSIH" position={[.314,.510,.05]} rotation={[0,Math.PI/2,0]} width={.45} height={.085} bg="#dce4dc" fg="#344e4f"/>
    </group>
  </group>;
});

const placements=[...Object.values(pilotEquipment),...Object.values(bayFixtures)];
export const FloorContact=memo(function FloorContact({particle}:{particle:boolean}){
  const map=useMemo(()=>{
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=400;
    const ctx=canvas.getContext('2d')!;
    for(const {x,z,w,d} of (particle?[...particleLayout.fixtures,...Object.values(bayFixtures)]:placements)){
      ctx.save();
      ctx.translate((x+31)/29*canvas.width,(z+29)/15*canvas.height);
      ctx.scale(w*.73/29*canvas.width,d*.74/15*canvas.height);
      const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'rgba(34,29,27,.49)');shadow.addColorStop(.54,'rgba(34,30,29,.31)');shadow.addColorStop(1,'rgba(40,50,46,0)');
      ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    return new CanvasTexture(canvas);
  },[particle]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={[-16.5,.033,-21.5]} rotation={[-Math.PI/2,0,0]} renderOrder={1} raycast={()=>{}}>
    <planeGeometry args={[29,15]}/><meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false}/>
  </mesh>;
});
