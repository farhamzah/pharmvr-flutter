import {useMemo} from 'react';
import {ExtrudeGeometry,Path,Shape} from 'three';

const polished={color:'#afbdc6',metalness:.79,roughness:.22};
const edges={color:'#d2e1e7',metalness:.65,roughness:.24};
const satin={color:'#778e9a',metalness:.72,roughness:.29};

export function HsgImpellerBlades(){
 const profile=useMemo(()=>{
  const shape=new Shape();
  shape.moveTo(.112,-.071);
  shape.bezierCurveTo(.32,-.10,.54,-.13,.73,-.065);
  shape.quadraticCurveTo(.79,-.021,.753,.075);
  shape.bezierCurveTo(.57,.15,.34,.12,.125,.084);
  shape.closePath();
  return shape;
 },[]);
 return <>
  <mesh><cylinderGeometry args={[.133,.166,.15,28]}/><meshStandardMaterial {...polished}/></mesh>
  <mesh position={[0,.085,0]}><cylinderGeometry args={[.073,.095,.032,8]}/><meshStandardMaterial {...edges}/></mesh>
  {[0,Math.PI*2/3,Math.PI*4/3].map(angle=><group key={angle} rotation={[0,angle,0]}>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.028,0]}>
    <extrudeGeometry args={[profile,{depth:.055,bevelEnabled:true,bevelSegments:2,bevelThickness:.012,bevelSize:.010,curveSegments:12}]}/>
    <meshStandardMaterial {...polished}/>
   </mesh>
   <mesh position={[.42,.038,.032]} rotation={[.10,0,-.07]}>
    <boxGeometry args={[.46,.055,.075]}/><meshStandardMaterial {...edges}/>
   </mesh>
  </group>)}
 </>;
}

export function HsgChopperBlades(){
 const cutter=useMemo(()=>{
  const shape=new Shape();
  shape.moveTo(-.041,-.046);shape.lineTo(.067,-.047);
  shape.lineTo(.176,-.020);shape.quadraticCurveTo(.208,.010,.165,.043);
  shape.lineTo(.070,.072);shape.lineTo(-.046,.048);shape.closePath();
  return shape;
 },[]);
 return <>
  <mesh rotation={[0,0,Math.PI/2]}>
   <cylinderGeometry args={[.047,.047,.34,20]}/><meshStandardMaterial {...polished}/>
  </mesh>
  <mesh position={[.13,0,0]} rotation={[0,0,Math.PI/2]}>
   <cylinderGeometry args={[.082,.082,.045,20]}/><meshStandardMaterial {...satin}/>
  </mesh>
  {[-.115,-.015,.085].map((x,i)=><group key={x} position={[x,0,0]} rotation={[i*Math.PI/3,0,0]}>
   {[0,Math.PI].map(angle=><group key={angle} rotation={[angle,0,0]}>
    <mesh rotation={[0,Math.PI/2,0]}>
     <extrudeGeometry args={[cutter,{depth:.017,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:2,curveSegments:6}]}/>
     <meshStandardMaterial {...edges}/>
    </mesh>
   </group>)}
  </group>)}
 </>;
}

export function PerforatedScreen({name,position,wide=false}:{
 name:string;position:[number,number,number];wide?:boolean;
}){
 const plate=useMemo(()=>{
  const width=wide ? .92:.70,height=wide ? .30:.25,columns=wide?9:7;
  const shape=new Shape();
  shape.moveTo(-width/2,-height/2);shape.lineTo(width/2,-height/2);
  shape.lineTo(width/2,height/2);shape.lineTo(-width/2,height/2);shape.closePath();
  for(let row=0;row<4;row++){
   for(let col=0;col<columns;col++){
    const cut=new Path();
    cut.absarc(-width*.40+col*width*.80/(columns-1),-height*.34+row*height*.68/3,wide ? .018:.021,0,Math.PI*2,true);
    shape.holes.push(cut);
   }
  }
  return new ExtrudeGeometry(shape,{depth:.018,bevelEnabled:false,curveSegments:6});
 },[wide]);
 return <mesh name={name} position={position} geometry={plate}><meshStandardMaterial {...satin}/></mesh>;
}
