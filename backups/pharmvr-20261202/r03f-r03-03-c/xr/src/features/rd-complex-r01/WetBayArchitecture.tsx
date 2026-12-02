import {memo,useEffect,useMemo} from 'react';
import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three';
import {Blocks,CanvasSign,type Block} from '../../components/lobby/AtriumPrimitives';
import {bayFixtures as fixtures,pilotPartitions,pilotWing} from './wetBayPlan';
import {FormulationBench} from './FormulationBench';
import {B07Facility} from './B07Facility';
import {BayServices,BorrowedLight,FloorContact,WashBowl} from './BayFitout';

type Vec=[number,number,number];
const metal='#b0afb1', petrol='#28384b', charcoal='#373638';
const b=(x:number,y:number,z:number,w:number,h:number,d:number):Block=>({p:[x,y,z],s:[w,h,d]});
const axis=[-28,-23,-18,-13];
const roofFixtures=axis.flatMap(x=>[-25.8,-18.2].map(z=>b(x,3.83,z,2.42,.09,.43)));
const glaze=pilotPartitions.map(q=>b(q.x,2.07,q.z,q.w>.2?q.w:.03,1.98,q.d>.2?q.d:.03));
const windowBays=[-29,-26.5,-24,-21.5,-19,-16.5,-14];
const joints=axis.map(x=>b(x,.028,-21.5,.016,.002,14.9));
const pipeRails=[.12,.27,.42].map((offset,i)=>b(-16.7,3.44+offset*.5,-14.21-offset,8.6,.047+i*.008,.047+i*.008));
const lampColour='#f7f6ea';

function Floor(){
  const texture=useMemo(()=>{
    const c=document.createElement('canvas');c.width=256;c.height=256;
    const ctx=c.getContext('2d')!,img=ctx.createImageData(256,256);let seed=1787;
    for(let i=0;i<img.data.length;i+=4){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const n=(seed>>>24)/255,t=148+n*18+(n>.991?17:n<.009?-22:0);
      img.data[i]=t+5;img.data[i+1]=t+2;img.data[i+2]=t;img.data[i+3]=255;
    }
    ctx.putImageData(img,0,0);
    const tex=new CanvasTexture(c);tex.colorSpace=SRGBColorSpace;tex.wrapS=tex.wrapT=RepeatWrapping;
    tex.repeat.set(10,7.5);tex.anisotropy=2;return tex;
  },[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <group>
    {([[-21,-21.5,20,15],[-6.5,-19.5,9,11]] as const).map(([x,z,w,d])=>
      <mesh key={x} position={[x,.022,z]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[w,d]}/><meshStandardMaterial map={texture} roughness={.55} metalness={.06}/></mesh>)}
    <Blocks color="#a7afad" roughness={.58} items={joints}/>
    <Blocks color="#848078" roughness={.63} items={[
      b(-15,.031,-19.65,16,.004,.046),b(-7.02,.031,-18.5,.046,.004,2.3),b(-20.75,.031,-20,4.5,.004,.044),
    ]}/>
  </group>;
}
function Tube({from,to,r=.034,color=metal}:{from:Vec;to:Vec;r?:number;color?:string}){
  const [x,y,z]=from,[tx,ty,tz]=to,dx=tx-x,dy=ty-y,dz=tz-z;
  const rot:Vec=dx?[0,0,Math.PI/2]:dz?[Math.PI/2,0,0]:[0,0,0];
  return <mesh position={[(x+tx)/2,(y+ty)/2,(z+tz)/2]} rotation={rot}>
    <cylinderGeometry args={[r,r,Math.hypot(dx,dy,dz),12]}/><meshStandardMaterial metalness={.74} roughness={.29} color={color}/>
  </mesh>;
}
function Bench({x,z,w,sink=false}:{x:number;z:number;w:number;sink?:boolean}){
  const side=sink?1:-1;
  return <group position={[x,0,z]} rotation={[0,side>0?Math.PI:0,0]}>
    <Blocks color={metal} roughness={.29} metalness={.63} items={[
      ...(sink?[]:[b(0,.9,0,w,.075,.82)]),b(0,.89,-.396,w,.20,.035),
      ...[-1,1].flatMap(i=>[-1,1].map(j=>b(i*(w/2-.1),.45,j*.31,.052,.82,.052))),
      b(0,.26,0,w-.18,.035,.63),
    ]}/>
    <Blocks color="#cac8c2" metalness={.35} items={[
      b(.67,.58,.02,.86,.48,.67),b(.67,.72,.367,.83,.14,.022),b(.67,.49,.367,.83,.25,.022),
    ]}/>
    <Blocks color={charcoal} items={[b(.67,.73,.393,.27,.023,.032),b(.67,.57,.393,.27,.023,.032)]}/>
    {sink?<><WashBowl width={w}/>
      <Blocks color={metal} metalness={.76} items={[b(-.47,.952,-.195,.79,.018,.04),b(-.47,.952,.226,.79,.018,.04)]}/>
      <Tube from={[-.49,.94,-.29]} to={[-.49,1.28,-.29]}/><Tube from={[-.49,1.28,-.29]} to={[-.49,1.28,-.04]}/><Tube from={[-.49,1.28,-.04]} to={[-.49,1.20,-.04]}/>
      </>:
      <FormulationBench/>}
  </group>;
}
function Cart(){
  const {x,z}=fixtures.trolley;
  return <group position={[x,0,z]}>
    <Blocks color={metal} metalness={.76} roughness={.26} items={[
      b(0,.20,0,.77,.07,.98),b(0,.79,0,.8,.04,1.04),
      ...[-1,1].flatMap(i=>[-1,1].map(j=>b(i*.33,.49,j*.43,.03,.6,.03))),b(0,.96,-.49,.73,.03,.04),
      ...[-1,1].map(i=>b(i*.35,.85,-.49,.031,.25,.033)),
    ]}/>
    {[-1,1].flatMap(i=>[-1,1].map(j=><mesh key={i+'-'+j} position={[i*.31,.104,j*.39]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.085,.085,.064,14]}/><meshStandardMaterial color="#3b4140" roughness={.78}/></mesh>))}
    <mesh position={[0,1.015,0]}><cylinderGeometry args={[.29,.22,.40,24]}/><meshStandardMaterial color="#bfc0c2" metalness={.76} roughness={.26}/></mesh>
    <mesh position={[0,1.234,0]}><cylinderGeometry args={[.299,.30,.04,24]}/><meshStandardMaterial color="#bababb" metalness={.74} roughness={.25}/></mesh>
    <Blocks color={charcoal} items={[b(0,1.27,0,.16,.035,.04)]}/>
    <Blocks color="#c4cfcb" metalness={.44} roughness={.31} items={[b(0,.231,.21,.537,.025,.38),b(0,.269,.384,.537,.071,.016),b(0,.269,.033,.537,.071,.016)]}/>
    <CanvasSign text="WADAH TRANSFER" position={[0,.755,.525]} width={.297} height={.061} bg="#eeebe4" fg="#355855"/>
  </group>;
}

export const WetBayArchitecture=memo(function WetBayArchitecture({particle=false}:{particle?:boolean}){
  return <group name="B01 Pilot Plant · Wet granulation development">
    <Floor/><FloorContact particle={particle}/><BayServices/>
    <Blocks color="#dedbd5" roughness={.7} items={[b(-21,3.97,-21.5,20,.16,15)]}/>
    <Blocks color="#b5b2ab" metalness={.34} roughness={.42} items={[
      ...roofFixtures,...pilotPartitions.flatMap(q=>[b(q.x,.49,q.z,q.w,.98,q.d),b(q.x,3.13,q.z,q.w,.12,q.d)]),
      b(-21,2.55,pilotWing.minZ+.095,19.9,.036,.045),b(-30.89,.59,-21.5,.09,.09,14.92),
      b(-24.4,3.5,-23.15,12.72,.33,.47),b(-17.98,3.5,-20.36,.47,.33,6.03),
    ]}/>
    <Blocks color="#b7b7b9" roughness={.32} metalness={.29} items={glaze.map(({p,s})=>b(p[0],1.46,p[2],s[0],.045,s[2]))}/>
    {glaze.map(({p,s},i)=><mesh key={i} position={p}><boxGeometry args={s}/><meshStandardMaterial color="#e1e3e7" transparent opacity={.14} roughness={.25} depthWrite={false}/></mesh>)}
    <Blocks color="#6e6b69" metalness={.57} items={pilotPartitions.flatMap(q=>{
      const tall=q.d>q.w,span=tall?q.d:q.w,n=Math.ceil(span/2.2);
      return Array.from({length:n+1},(_,i)=>b(q.x+(tall?0:span*(i/n-.5)),2.04,q.z+(tall?span*(i/n-.5):0),.05,2.11,.05));
    })}/>
    <Blocks color="#a7a6a4" metalness={.65} roughness={.30} items={[...pipeRails,...[-29,-25.5,-21.8].map(x=>b(x,3.5,-23.15,.052,.362,.49))]}/>
    <Blocks color="#747477" metalness={.45} items={windowBays.map(x=>b(x,2.61,-14.097,2.19,1.17,.082))}/>
    <BorrowedLight stations={windowBays}/>
    <Blocks color="#dbd8d2" metalness={.13} roughness={.48} items={windowBays.flatMap(x=>[b(x,2.61,-14.169,.034,1.045,.03),b(x,2.11,-14.22,2.2,.058,.23)])}/>
    <Blocks color={lampColour} roughness={.21} items={roofFixtures.map(({p})=>b(p[0],3.772,p[2],2.29,.016,.34))}/>
    <group position={[fixtures.service.x,0,fixtures.service.z]}>
      <Blocks color="#c9c6bf" metalness={.32} items={[b(0,1.10,0,.47,1.85,1.18)]}/>
      {[-.36,.06,.39].map((z,i)=><group key={z}><Tube from={[.30,.24,z]} to={[.30,1.57,z]}/><mesh position={[.324,1.22,z]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.084,.017,8,14]}/><meshStandardMaterial color={i===1?'#667d9b':'#746649'}/></mesh><Blocks color={charcoal} items={[b(.33,1.22,z,.025,.02,.16)]}/></group>)}
    </group>
    <Bench {...fixtures.wash} sink/><Bench {...fixtures.sample}/><Cart/>
    {particle&&<B07Facility/>}
    <CanvasSign text="04   PILOT PLANT" sub="PENGEMBANGAN SEDIAAN SOLID" position={[-13.64,2.32,-28.888]} width={3.65} height={.58} bg={petrol}/>
    {!particle&&<CanvasSign text="GRANULASI BASAH" sub="PENGOLAHAN SKALA PENGEMBANGAN" position={[-13.52,3.33,-14.10]} rotation={[0,Math.PI,0]} width={3.58} height={.48} bg={petrol}/>}
    <CanvasSign text="PREPARASI   /   PENCUCIAN" position={[-18.52,1.65,-14.10]} rotation={[0,Math.PI,0]} width={2.30} height={.24} bg="#e1ded6" fg={petrol}/>
    {!particle&&<CanvasSign text="MEJA STUDI FORMULASI" sub="PENYIAPAN ALIKUOT DAN CATATAN TRIAL" position={[-17.65,1.72,-22.59]} width={1.14} height={.205} bg="#e5e0d6" fg="#344e49"/>}
    <CanvasSign text="PROSES KERING   /   KOMPRESI" position={[-30.89,2.42,-22.1]} rotation={[0,Math.PI/2,0]} width={3.21} height={.35} bg={petrol}/>
  </group>;
});
