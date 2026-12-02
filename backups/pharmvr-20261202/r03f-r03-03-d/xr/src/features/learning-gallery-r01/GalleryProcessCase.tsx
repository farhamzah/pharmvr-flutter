import {RoundedBox} from '@react-three/drei';
import {useLayoutEffect,useRef} from 'react';
import {Color,Object3D,Vector2,type InstancedMesh} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {BlisterStrip} from '../../components/packing/props/PharmaProduct';

const powderProfile=[
 new Vector2(0,0),new Vector2(.296,0),new Vector2(.291,.018),new Vector2(.248,.041),
 new Vector2(.194,.085),new Vector2(.108,.113),new Vector2(.032,.126),new Vector2(0,.123),
];
const tabletProfile=[
 new Vector2(0,0),new Vector2(.041,0),new Vector2(.066,.014),new Vector2(.068,.023),
 new Vector2(.066,.037),new Vector2(.046,.046),new Vector2(0,.048),
];

function Granules(){
 const pieces=useRef<InstancedMesh>(null);
 useLayoutEffect(()=>{
  const mesh=pieces.current;
  if(!mesh)return;
  const grain=new Object3D(),color=new Color();
  for(let index=0;index<mesh.count;index++){
   const turn=index*2.399963,radius=.30*Math.sqrt(index/mesh.count);
   const size=.020+(index%7)*.004;
   grain.position.set(Math.cos(turn)*radius,.019+(.30-radius)*.25,Math.sin(turn)*radius*.77);
   grain.scale.set(size*(1.1+index%3*.18),size*.63,size);
   grain.rotation.set(index*.7,index*.23,index*.39);
   grain.updateMatrix();
   mesh.setMatrixAt(index,grain.matrix);
   mesh.setColorAt(index,color.set(index%5===0?'#cab992':index%3===0?'#daccac':'#e0d5bb'));
  }
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 },[]);
 return <instancedMesh ref={pieces} args={[undefined,undefined,67]} name="LGTC.ProcessDisplay.Granules">
  <dodecahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={.89}/>
 </instancedMesh>;
}

function Dish({children}:{children:React.ReactNode}){
 return <group>
  <mesh position={[0,-.024,0]}><cylinderGeometry args={[.365,.33,.046,32]}/>
   <meshStandardMaterial color="#8499a1" metalness={.73} roughness={.36}/></mesh>
  <mesh position={[0,.004,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.361,.016,8,32]}/>
   <meshStandardMaterial color="#b3c4cd" metalness={.7} roughness={.36}/></mesh>
  {children}
 </group>;
}

const stations=[
 {id:'Powder',title:'SERBUK',sub:'Bahan ditimbang'},
 {id:'Granules',title:'GRANUL',sub:'Butiran setelah diolah'},
 {id:'Tablets',title:'TABLET',sub:'Granul dikempa'},
 {id:'Packaging',title:'KEMASAN',sub:'Tablet dalam blister'},
] as const;

export function GalleryProcessCase(){
 return <group position={[0,0,-1.1]} name="LGTC.Process-display">
  <RoundedBox args={[5.45,.79,2.80]} radius={.095} smoothness={4} position={[0,.397,0]}>
   <meshStandardMaterial color="#4e6572" metalness={.34} roughness={.48}/>
  </RoundedBox>
  <RoundedBox args={[5.40,.065,2.74]} radius={.026} smoothness={3} position={[0,.82,0]}>
   <meshStandardMaterial color="#a2b6bf" metalness={.72} roughness={.37}/>
  </RoundedBox>
  <RoundedBox args={[5.02,.080,1.75]} radius={.032} smoothness={3} position={[0,.90,-.10]}>
   <meshStandardMaterial color="#304957" metalness={.26} roughness={.65}/>
  </RoundedBox>
  {stations.map((entry,index)=><group key={entry.id} name={'LGTC.ProcessDisplay.'+entry.id} position={[(index-1.5)*1.21,1.174,-.163]}>
   <RoundedBox args={[1.045,.229,1.13]} radius={.031} smoothness={3} position={[0,-.114,.008]}>
    <meshStandardMaterial color="#49626d" roughness={.62}/>
   </RoundedBox>
   <group position={[0,.076,.043]}>
   {entry.id==='Powder'&&<Dish><mesh>
    <latheGeometry args={[powderProfile,24]}/><meshStandardMaterial color="#eee7d6" roughness={.96}/>
   </mesh></Dish>}
   {entry.id==='Granules'&&<Dish><Granules/></Dish>}
   {entry.id==='Tablets'&&<Dish>{[-.17,0,.17].flatMap((x,i)=>[-.105,.102].map((z,j)=><mesh key={i*2+j}
    position={[x,.001,z]} rotation={[0,i*.47+j*.83,0]}>
    <latheGeometry args={[tabletProfile,20]}/><meshStandardMaterial color="#f3efe4" roughness={.58}/>
   </mesh>))}</Dish>}
   {entry.id==='Packaging'&&<group position={[0,.016,-.044]} rotation={[.29,0,.018]} scale={8}>
    <BlisterStrip/>
   </group>}
   </group>
   <CanvasSign text={entry.title} sub={entry.sub} width={1.038} height={.226} position={[0,-.183,.600]}
    rotation={[-.19,0,0]} bg="#143c51"/>
  </group>)}
  {[-2.49,2.49].map(x=><group key={x}>
   {[-.93,.81].map(z=><mesh key={z} position={[x,1.23,z]}><boxGeometry args={[.026,.67,.026]}/>
    <meshStandardMaterial color="#9aacb4" metalness={.68} roughness={.40}/></mesh>)}
   <mesh position={[x,1.23,-.058]}><boxGeometry args={[.009,.60,1.74]}/>
    <meshPhysicalMaterial color="#bbe3ef" transparent opacity={.11} roughness={.16} depthWrite={false}/></mesh>
  </group>)}
  <mesh position={[0,1.57,-.93]}><boxGeometry args={[4.99,.028,.027]}/>
   <meshStandardMaterial color="#a4b8bf" metalness={.72} roughness={.36}/></mesh>
  <CanvasSign text="DARI BAHAN MENJADI TABLET" width={4.05} height={.31} position={[0,.47,1.405]} bg="#163c50"/>
 </group>;
}

