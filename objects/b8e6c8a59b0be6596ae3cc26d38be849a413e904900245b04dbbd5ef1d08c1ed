import {useMemo,useRef,type ReactNode} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import {CatmullRomCurve3,Group,InstancedMesh,MathUtils,Object3D,Vector3} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {FormulationButton,StainlessBox,Steel,type FormulationMachineProps,type XYZ} from './FormulationHardware';

export function ProcessPipe({points,radius=.045,flow=false,active=true,color='#77d7d4'}:{
 points:readonly XYZ[];radius?:number;flow?:boolean;active?:boolean;color?:string;
}){
 const path=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[points]);
 const beads=useRef<InstancedMesh>(null),at=useRef(0),obj=useMemo(()=>new Object3D(),[]);
 usePresentationFrame((_,delta)=>{
  const field=beads.current;if(!field||!active||!flow||document.hidden)return;
  at.current=(at.current+delta*.59)%1;
  for(let i=0;i<9;i++){
   path.getPointAt((at.current+i/9)%1,obj.position);obj.updateMatrix();field.setMatrixAt(i,obj.matrix);
  }
  field.instanceMatrix.needsUpdate=true;
 });
 return <group>
  <mesh><tubeGeometry args={[path,36,radius,12,false]}/>
   {flow?<meshPhysicalMaterial color="#266b7f" roughness={.28} metalness={.16} transparent opacity={.34} depthWrite={false}/>:<Steel bright/>}
  </mesh>
  {flow&&<instancedMesh ref={beads} args={[undefined,undefined,9]} frustumCulled={false} raycast={()=>{}}>
   <sphereGeometry args={[radius*.56,9,7]}/><meshBasicMaterial color={color}/>
  </instancedMesh>}
 </group>;
}

export function TankMotor({at,accent='#4c7685'}:{at:XYZ;accent?:string}){
 return <group position={at}>
  <mesh><cylinderGeometry args={[.119,.119,.273,24]}/><meshStandardMaterial color={accent} metalness={.49} roughness={.4}/></mesh>
  {Array.from({length:12},(_,i)=>{
   const a=i*Math.PI/6;
   return <mesh key={i} position={[.116*Math.cos(a),0,.116*Math.sin(a)]} rotation={[0,-a,0]}>
    <boxGeometry args={[.044,.216,.018]}/><Steel dark/>
   </mesh>;
  })}
  <mesh position={[0,.144,0]}><cylinderGeometry args={[.13,.13,.040,25]}/><Steel/></mesh>
  <mesh position={[0,-.167,0]}><cylinderGeometry args={[.148,.150,.052,25]}/><Steel bright/></mesh>
 </group>;
}

export function JacketedTank({machine,tag,children}:{machine:FormulationMachineProps;tag:string;children:ReactNode}){
 const hatch=useRef<Group>(null),f=machine.run.formulation!,open=!machine.run.guardClosed;
 usePresentationFrame((_,delta)=>{
  if(hatch.current)hatch.current.rotation.z=MathUtils.damp(hatch.current.rotation.z,open?1.14:0,10,delta);
 });
 return <group name="LGTC.Formulation.Vessel">
  <StainlessBox at={[0,.048,0]} size={[1.58,.086,1.45]}/>
  {[-1,1].flatMap(x=>[-1,1].map(z=><group key={x+':'+z} position={[.46*x,.335,.41*z]}>
   <StainlessBox at={[0,0,0]} size={[.076,.58,.076]} dark/>
   <StainlessBox at={[0,-.287,0]} size={[.155,.04,.141]}/>
  </group>))}
  <mesh position={[0,1.08,0]}>
   <cylinderGeometry args={[.625,.625,1.059,48,1,true,f.cutaway?Math.PI/2:0,f.cutaway?Math.PI:Math.PI*2]}/>
   <meshPhysicalMaterial color="#a6bac3" metalness={.82} roughness={.29} side={2} clearcoat={.19}/>
  </mesh>
  {f.cutaway&&<mesh position={[0,1.08,0]} raycast={()=>{}}>
   <cylinderGeometry args={[.626,.626,1.06,34,1,true,-Math.PI/2,Math.PI]}/>
   <meshPhysicalMaterial color="#b0ced6" transparent opacity={.09} depthWrite={false} roughness={.27} side={2}/>
  </mesh>}
  <mesh position={[0,.482,0]}><cylinderGeometry args={[.624,.210,.147,42]}/><Steel bright/></mesh>
  <mesh position={[0,1.625,0]}><cylinderGeometry args={[.54,.626,.094,42]}/><Steel bright/></mesh>
  {[.562,1.581].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}>
   <torusGeometry args={[.626,.022,9,47]}/><Steel bright/>
  </mesh>)}
  {[-1,1].map(x=><StainlessBox key={x} at={[x*.623,1.067,0]} size={[.028,1.015,.038]}/>)}
  <mesh position={[0,.339,0]}><cylinderGeometry args={[.072,.072,.205,20]}/><Steel/></mesh>
  <TankMotor at={[0,1.87,-.04]}/>
  <mesh position={[.31,1.69,.24]}><cylinderGeometry args={[.151,.151,.042,28,1,true]}/><Steel dark/></mesh>
  <group ref={hatch} position={[.17,1.703,.24]}>
   <mesh position={[.139,.020,0]}><cylinderGeometry args={[.151,.151,.036,28]}/><Steel bright/></mesh>
   <FormulationButton {...machine} action="guard" name="Manway">
    <RoundedBox position={[.215,.066,.035]} args={[.115,.040,.056]} radius={.012} smoothness={2}>
     <meshStandardMaterial color="#a78354" metalness={.51} roughness={.39}/>
    </RoundedBox>
   </FormulationButton>
  </group>
  {!f.cutaway&&<CanvasSign text={tag} width={.64} height={.128} position={[0,1.15,.636]} bg="#164e63"/>}
  {children}
 </group>;
}

export function TankLiquid({color,level,vesselRadius=.546,detached=false,visible=true,position=[0,0,0]}:{
 color:string;level:number;vesselRadius?:number;detached?:boolean;visible?:boolean;position?:XYZ;
}){
 if(level<=0||!visible)return null;
 const floor=detached?.19:.563;
 return <group position={position}>
  <mesh position={[0,floor+level/2,0]} raycast={()=>{}}>
   <cylinderGeometry args={[vesselRadius,vesselRadius,level,36,1,true]}/>
   <meshPhysicalMaterial color={color} roughness={.14} metalness={.04} transparent opacity={.36} depthWrite={false} side={2}/>
  </mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,floor+level,0]} raycast={()=>{}}>
   <circleGeometry args={[vesselRadius,40]}/>
   <meshPhysicalMaterial color={color} roughness={.19} metalness={.06} transparent opacity={.61} depthWrite={false}/>
  </mesh>
  <mesh position={[0,floor+level+.001,0]} rotation={[-Math.PI/2,0,0]} raycast={()=>{}}>
   <torusGeometry args={[vesselRadius-.012,.010,7,42]}/>
   <meshBasicMaterial color={color} transparent opacity={.72} depthWrite={false}/>
  </mesh>
 </group>;
}

export function Paddle({radius=.46,scraper=false}:{radius?:number;scraper?:boolean}){
 return <group>
  <mesh position={[0,1.09,-.04]}><cylinderGeometry args={[.025,.025,1.05,18]}/><Steel bright/></mesh>
  {[0,1,2].map(i=><group key={i} position={[0,.815,-.04]} rotation={[0,i*Math.PI*2/3,0]}>
   <StainlessBox at={[radius*.51,0,0]} size={[radius,.054,.084]}/>
   {scraper&&<StainlessBox at={[radius-.025,.201,0]} size={[.056,.415,.083]}/>}
  </group>)}
 </group>;
}

export function InspectionTag({text,at}:{text:string;at:XYZ}){
 return <Text position={at} fontSize={.033} color="#14495e" fontWeight={680}>{text}</Text>;
}
