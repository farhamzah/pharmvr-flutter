import {RoundedBox} from '@react-three/drei';
import {DoubleSide} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import type {MachinePractice} from './machinePractice';
import type {Finding} from './packingPractice';

export const packingSpecimen='Packing.Sample.Specimen';
const alloy={color:'#c8d1d4',roughness:.32,metalness:.70};
const positions=[-.186,-.062,.062,.186];

export function BlisterCard({finding}:{finding?:Finding}){
 return <group>
  <RoundedBox args={[.58,.014,.44]} radius={.007} smoothness={2}>
   <meshStandardMaterial {...alloy}/>
  </RoundedBox>
  {positions.flatMap((x,col)=>[-.128,0,.128].map((z,row)=>{
   const inspect=col===2&&row===1;
   const shallow=inspect&&finding==='form';
   return <group key={col*3+row} position={[x,.009,z]}>
    <mesh rotation={[-Math.PI/2,0,0]}>
     <torusGeometry args={[.054,.006,6,20]}/><meshStandardMaterial color="#658b96" metalness={.35} roughness={.35}/>
    </mesh>
    {!(inspect&&finding==='empty')&&<mesh position={[0,shallow?.013:.020,0]}>
     <cylinderGeometry args={[.035,.035,.029,18]}/><meshStandardMaterial color="#f2d298" roughness={.57}/>
    </mesh>}
    <mesh scale={[1,shallow?.28:.93,1]}>
     <sphereGeometry args={[.054,20,11,0,Math.PI*2,0,Math.PI/2]}/>
     <meshPhysicalMaterial color="#badce6" transparent opacity={.23} roughness={.19} depthWrite={false} side={DoubleSide}/>
    </mesh>
   </group>;
  }))}
  {finding==='seal'&&<mesh position={[.194,.018,.199]} rotation={[0,0,.095]}>
   <boxGeometry args={[.138,.013,.024]}/><meshStandardMaterial color="#9f6a4f" roughness={.62}/>
  </mesh>}
 </group>;
}

export function StripCard({finding,showSeal=true}:{finding?:Finding;showSeal?:boolean}){
 return <group>
  <RoundedBox args={[.42,.012,.36]} radius={.005} smoothness={2}>
   <meshStandardMaterial {...alloy}/>
  </RoundedBox>
  {[-.089,.089].flatMap((z,row)=>[-.127,0,.127].map((x,i)=>{
   const shifted=finding==='misaligned'&&row===1&&i===2;
   return <group key={i+row*3} position={[x,.009,z]}>
    {showSeal&&<mesh rotation={[-Math.PI/2,0,0]}>
     <torusGeometry args={[.057,.005,6,17]}/><meshStandardMaterial color="#71848c" metalness={.58} roughness={.44}/>
    </mesh>}
    <mesh position={[shifted?.034:0,.004,shifted?.035:0]} scale={[1,.35,.92]}>
     <sphereGeometry args={[.041,12,8]}/><meshStandardMaterial color="#aec5cf" metalness={.58} roughness={.36}/>
    </mesh>
   </group>;
  }))}
  {showSeal&&[-.064,.064].map(x=><group key={x} position={[x,.009,0]}>
   {Array.from({length:7},(_,i)=><mesh key={i} position={[0,0,-.146+i*.049]}>
    <boxGeometry args={[.003,.0015,.027]}/><meshBasicMaterial color="#51636e"/>
   </mesh>)}
  </group>)}
  {finding==='seal'&&<mesh position={[.174,.013,.158]} rotation={[0,.20,.06]}>
   <boxGeometry args={[.060,.011,.031]}/><meshStandardMaterial color="#a26950" roughness={.68}/>
  </mesh>}
 </group>;
}

export function CartonSample({finding,contents,leaflets,input}:{
 finding?:Finding;contents:number;leaflets:number;input?:'strip'|'blister';
}){
 const board={color:'#ece0c6',metalness:0,roughness:.73};
 return <group>
  <mesh><boxGeometry args={[.73,.020,.48]}/><meshStandardMaterial {...board}/></mesh>
  {[-.230,.230].map(z=><mesh key={z} position={[0,.095,z]}>
   <boxGeometry args={[.73,.19,.025]}/><meshStandardMaterial {...board}/>
  </mesh>)}
  <mesh position={[-.354,.095,0]}><boxGeometry args={[.023,.19,.46]}/><meshStandardMaterial {...board}/></mesh>
  <mesh position={[.462,.04,0]} rotation={[0,0,.25]}>
   <boxGeometry args={[.212,.018,.451]}/><meshStandardMaterial {...board}/>
  </mesh>
  <mesh position={[0,.137,-.327]} rotation={[.59,0,0]}>
   <boxGeometry args={[.722,.017,.22]}/><meshStandardMaterial {...board}/>
  </mesh>
  <CanvasSign text="KARTON LATIHAN" sub={finding==='code'?'BETS LA▮–0▮2':'BETS LAT-062'}
   width={.61} height={.152} position={[0,.092,.244]} bg="#20536a"/>
  {Array.from({length:contents},(_,i)=><group key={i} position={[-.087,.02+i*.047,-.041]} scale={.64}>
   {input==='strip'?<StripCard/>:<BlisterCard/>}
  </group>)}
  {Array.from({length:leaflets},(_,i)=><group key={i} position={[.172,.023+.036*i,.006]} rotation={[0,-.10,0]}>
   <mesh><boxGeometry args={[.204,.012,.252]}/><meshStandardMaterial color="#fffdf5" roughness={.81}/></mesh>
   <mesh position={[.008,.010,-.109]}><boxGeometry args={[.169,.003,.024]}/><meshBasicMaterial color="#337c87"/></mesh>
   {[-.062,-.019,.026,.070].map(z=><mesh key={z} position={[.008,.010,z]}>
    <boxGeometry args={[.150,.002,.007]}/><meshBasicMaterial color="#6b8993"/>
   </mesh>)}
  </group>)}
 </group>;
}

export function PackingPracticeSample({practice}:{practice:MachinePractice}){
 const label=practice.kind==='strip'?'STRIP TABLET':practice.kind==='blister'?'KARTU BLISTER':'KARTON LATIHAN';
 return <group position={[-.19,.47,1.08]} name="LGTC.Packing.PracticeSample">
  <RoundedBox args={[1.36,.083,.75]} radius={.038} smoothness={3}>
   <meshStandardMaterial color="#28525a" metalness={.26} roughness={.49}/>
  </RoundedBox>
  <group position={[0,.055,-.018]} scale={1.17} name={packingSpecimen}>
   {practice.kind==='strip'?<StripCard finding={practice.finding}/>:practice.kind==='blister'?<BlisterCard finding={practice.finding}/>:
    <CartonSample finding={practice.finding} contents={practice.settings[1]} leaflets={practice.settings[2]} input={practice.input}/>}
  </group>
  <CanvasSign text={label} width={1.18} height={.147} position={[0,.008,.384]} bg="#174456"/>
 </group>;
}
