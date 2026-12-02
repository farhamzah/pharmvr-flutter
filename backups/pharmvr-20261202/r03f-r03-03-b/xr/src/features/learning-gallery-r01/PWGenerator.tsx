import {RoundedBox, Text} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useMemo,useRef} from 'react';
import {CatmullRomCurve3,MathUtils,Vector3,type Group} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {allowsGalleryCommand,type GalleryMachineControls,type GalleryRun,type MachineCommand} from './galleryEquipment';

type Point=[number,number,number];
const plantRoutes:{id:string;points:Point[];color:string}[]=[
 {id:'feed',color:'#82bfda',points:[[-2.10,.45,.15],[-1.94,.45,.15],[-1.94,.49,-.35],[-1.94,1.83,-.35],[-1.77,1.92,-.35],[-1.77,2.09,-.12],[-1.77,.52,-.12],[-1.43,.48,-.34],[-1.31,.55,-.34],[-1.27,2.09,-.12],[-1.27,.51,-.12],[-1.05,.46,-.02],[-.85,.49,.19]]},
 {id:'treatment',color:'#7fcfd6',points:[[-.85,.49,.19],[-.94,.54,.03],[-.94,.78,-.16],[-.86,.89,-.16],[-.41,.89,-.16],[.04,.89,-.16],[.09,.92,-.16],[.09,1.23,-.16],[.04,1.26,-.16],[-.86,1.26,-.16],[-.91,1.35,-.16],[-.91,1.58,-.44],[.18,1.58,-.44],[.49,1.61,-.16],[.49,.52,-.13],[.85,.49,-.40],[1.18,.53,-.42],[1.18,2.08,-.42],[1.48,2.20,-.13]]},
 {id:'reject',color:'#e0aa60',points:[[.09,1.10,-.16],[.16,1.10,-.19],[.16,.53,-.32],[.09,.44,-.30],[-.27,.42,.07],[-.30,.42,.34],[-.30,.31,.34]]},
 {id:'loop',color:'#70e6ec',points:[[1.48,.41,-.13],[1.45,.46,.37],[1.29,.48,.54],[1.04,.48,.59],[.84,.48,.68],[.64,.48,.70],[.32,.48,.73],[.21,.48,.74],[.18,.51,.80],[.18,.60,.81],[.18,1.66,.81],[.22,1.72,.80],[.29,1.74,.73],[1.98,1.74,.42],[2.01,1.80,.39],[2.01,2.15,.35],[1.97,2.22,.28],[1.84,2.26,.21],[1.55,2.26,-.13]]},
 {id:'point-of-use',color:'#70e6ec',points:[[.32,.48,.73],[.32,.58,.73],[.32,.91,.73],[.35,.99,.73],[.52,.99,.74],[.63,.99,.81],[.64,.92,.86],[.64,.84,.86],[.64,.68,.86],[.64,.43,.86]]},
];

function Union({at,radius=.035,rotation=[0,0,0]}:{at:Point;radius?:number;rotation?:Point}){
 return <group position={at} rotation={rotation}>
  <mesh><cylinderGeometry args={[radius,radius,.034,16]}/><meshStandardMaterial color="#b6c7cf" metalness={.66} roughness={.25}/></mesh>
  {[-.017,.017].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[radius+.009,radius+.009,.008,16]}/><meshStandardMaterial color="#4d6572" metalness={.42} roughness={.43}/></mesh>)}
 </group>;
}

function Pump({at}:{at:Point}){
 return <group position={at}>
  <RoundedBox args={[.37,.052,.29]} radius={.012} smoothness={2} position={[0,0,0]}><meshStandardMaterial color="#6e8a97" metalness={.44} roughness={.44}/></RoundedBox>
  <mesh rotation={[0,0,Math.PI/2]} position={[-.049,.133,0]}><cylinderGeometry args={[.093,.093,.254,24]}/><meshStandardMaterial color="#31526a" metalness={.31} roughness={.47}/></mesh>
  {[-.13,-.103,-.076,-.049,-.022,.005].map(x=><mesh key={x} position={[x,.133,0]} rotation={[0,Math.PI/2,0]}>
   <torusGeometry args={[.094,.0055,6,20]}/><meshStandardMaterial color="#5f7d92" roughness={.43}/>
  </mesh>)}
  <mesh rotation={[0,0,Math.PI/2]} position={[.134,.136,0]}><cylinderGeometry args={[.109,.103,.135,24]}/><meshStandardMaterial color="#9fb6c1" metalness={.56} roughness={.32}/></mesh>
  <Union at={[.20,.135,0]} radius={.043} rotation={[0,0,Math.PI/2]}/>
 </group>;
}

function Vessel({x,z=0,height,radius,color}:{x:number;z?:number;height:number;radius:number;color:string}){
 return <group position={[x,.38+height/2,z]}>
  <mesh castShadow><capsuleGeometry args={[radius,height-2*radius,7,24]}/><meshStandardMaterial color={color} metalness={.42} roughness={.32}/></mesh>
  {[-1,1].map(sign=><mesh key={sign} position={[0,sign*(height/2-radius+.04),0]} rotation={[-Math.PI/2,0,0]}>
   <torusGeometry args={[radius,.016,7,24]}/><meshStandardMaterial color="#bbcbd1" metalness={.49} roughness={.31}/>
  </mesh>)}
 </group>;
}

export default function PWGenerator({state,active,focused,detail,onOperate}:{
 state:GalleryRun;active:boolean;focused:boolean;detail:boolean;onOperate?:GalleryMachineControls;
}){
 const aspect=useThree(({size})=>size.width/Math.max(1,size.height));
 const portrait=aspect<.72;
 const scale=Math.min(focused?1.01:.92,.22+.49*aspect);
 const curves=useMemo(()=>plantRoutes.map(route=>new CatmullRomCurve3(route.points.map(p=>new Vector3(...p)))),[]);
 const flow=useRef<Group>(null),valve=useRef<Group>(null);
 const send=(command:MachineCommand)=>onOperate?.('pw-generator',command);
 const allow=(command:MachineCommand)=>active&&focused&&!!onOperate&&allowsGalleryCommand(state,command);
 usePresentationFrame(({clock},dt)=>{
  if(!active||document.hidden)return;
  if(valve.current)valve.current.rotation.z=MathUtils.damp(valve.current.rotation.z,state.outletOpen?-Math.PI/2:0,10,dt);
  if(!state.running||!flow.current)return;
  const time=clock.elapsedTime;
  flow.current.children.forEach((group,i)=>{
   group.children.forEach((marker,j)=>{
    marker.position.copy(curves[i].getPointAt((time*.23+j/3)%1));
   });
  });
 });
 const buttons=[
  {id:'start',text:'MULAI',color:'#7fd5b0'},
  {id:'outlet',text:state.outletOpen?'TUTUP':'TITIK PAKAI',color:'#88cedc'},
  {id:'stop',text:'STOP',color:'#e18b7e'},
 ] as const;
 return <group name="LGTC.Room-model.pw-generator">
  {portrait&&<group name="LGTC.PW.DisplayStand">
   <RoundedBox args={[2.08,.12,.94]} position={[0,.65,0]} radius={.033} smoothness={2}><meshStandardMaterial color="#8ba7b4" metalness={.47} roughness={.36}/></RoundedBox>
   {[-.90,.90].map(x=><mesh key={x} position={[x,.32,-.23]}><boxGeometry args={[.08,.65,.08]}/><meshStandardMaterial color="#4f6877" metalness={.32} roughness={.48}/></mesh>)}
   <mesh position={[0,.27,-.23]}><boxGeometry args={[1.8,.075,.08]}/><meshStandardMaterial color="#4f6877" metalness={.32} roughness={.48}/></mesh>
  </group>}
  <group scale={scale} position={[0,portrait ? .744 : .08,0]}>
  <RoundedBox args={[4.48,.23,1.8]} radius={.065} smoothness={3} position={[0,.165,0]}>
   <meshStandardMaterial color="#7895a0" metalness={.51} roughness={.37}/>
  </RoundedBox>
  {[-1.94,1.94].map(x=> <group key={x}>
   <RoundedBox args={[.13,.24,1.42]} radius={.02} smoothness={2} position={[x,.029,0]}><meshStandardMaterial color="#344f5c" roughness={.61}/></RoundedBox>
   <mesh position={[x,1.43,-.65]}><boxGeometry args={[.085,2.28,.082]}/><meshStandardMaterial color="#819ea8" metalness={.48} roughness={.38}/></mesh>
  </group>)}
  <mesh position={[0,2.57,-.65]}><boxGeometry args={[3.98,.09,.085]}/><meshStandardMaterial color="#819ea8" metalness={.48} roughness={.38}/></mesh>
  <RoundedBox args={[4.01,2.25,.038]} position={[0,1.40,-.696]} radius={.035} smoothness={2}><meshStandardMaterial color="#294c5f" roughness={.86}/></RoundedBox>

  <Vessel x={-1.77} z={-.12} height={1.67} radius={.222} color="#5c788b"/>
  <Vessel x={-1.27} z={-.12} height={1.67} radius={.203} color="#8a9da6"/>
  {[-1.77,-1.27].map((x,i)=><group key={x}>
   <RoundedBox args={[.40,.07,.39]} position={[x,.347,-.12]} radius={.023} smoothness={2}><meshStandardMaterial color="#587380" metalness={.47} roughness={.40}/></RoundedBox>
   <Union at={[x,2.066,-.12]} radius={.048}/>
   <CanvasSign text={i?'PELUNAK':'FILTER AWAL'} width={.34} height={.12} position={[x,1.48,.111]} bg="#375667"/>
  </group>)}
  <CanvasSign text="PENGOLAHAN AWAL" sub="Air masuk" width={1.05} height={.23} position={[-1.55,2.38,-.12]} bg="#1a465b"/>

  <Pump at={[-.85,.355,.19]}/>
  {[-.79,-.03].map(x=><group key={x}>
   <mesh position={[x,.95,-.421]}><boxGeometry args={[.058,1.24,.076]}/><meshStandardMaterial color="#758b96" metalness={.51} roughness={.36}/></mesh>
   {[.89,1.26].map(y=><mesh key={y} position={[x,y,-.286]}><boxGeometry args={[.050,.067,.28]}/><meshStandardMaterial color="#526a75" metalness={.45} roughness={.45}/></mesh>)}
  </group>)}
  {[.89,1.26].map(y=><group key={y} position={[-.41,y,-.16]} rotation={[0,0,Math.PI/2]}>
   <mesh><cylinderGeometry args={[.11,.11,.84,28]}/><meshStandardMaterial color="#bbcbd0" metalness={.52} roughness={.33}/></mesh>
   {[-.42,.42].map(end=><mesh key={end} position={[0,end,0]}><cylinderGeometry args={[.124,.124,.052,22]}/><meshStandardMaterial color="#4e6c7c" metalness={.32} roughness={.4}/></mesh>)}
  </group>)}
  {[-.86,.037].flatMap(x=>[.89,1.26].map(y=><Union key={x+':'+y} at={[x,y,-.16]} radius={.044} rotation={[0,0,Math.PI/2]}/>))}
  <CanvasSign text="OSMOSIS BALIK (RO)" sub="Membran · jalur buang terpisah" width={1.22} height={.23} position={[-.44,2.38,-.12]} bg="#1a465b"/>
  <RoundedBox args={[.49,1.12,.52]} position={[.49,1.08,-.13]} radius={.034} smoothness={3}><meshStandardMaterial color="#367b8d" metalness={.31} roughness={.46}/></RoundedBox>
  <CanvasSign text="EDI" sub="Pemurnian lanjutan" width={.40} height={.26} position={[.49,1.38,.139]} bg="#1a4c5d"/>
  {[.29,.69].map(x=><mesh key={x} position={[x,.85,.139]}><boxGeometry args={[.024,.38,.016]}/><meshStandardMaterial color="#a6b9c1" metalness={.52} roughness={.32}/></mesh>)}

  <Vessel x={1.48} z={-.13} height={1.86} radius={.374} color="#b3c7ce"/>
  {[-.23,.23].map(x=><mesh key={x} position={[1.48+x,.398,.01]}><cylinderGeometry args={[.045,.056,.27,18]}/><meshStandardMaterial color="#8098a4" metalness={.45} roughness={.34}/></mesh>)}
  <mesh position={[1.48,2.34,-.13]}><cylinderGeometry args={[.065,.065,.19,19]}/><meshStandardMaterial color="#b6c9d1" metalness={.43} roughness={.36}/></mesh>
  <CanvasSign text="TANGKI PW" sub="Penyimpanan · kembali lewat loop" width={1.29} height={.23} position={[1.48,2.48,-.12]} bg="#1a465b"/>
  <RoundedBox args={[.087,.59,.039]} position={[1.69,1.35,.197]} radius={.01} smoothness={2}>
   <meshStandardMaterial color="#304b5a" metalness={.37} roughness={.42}/>
  </RoundedBox>
  <mesh position={[1.69,1.37,.22]}><boxGeometry args={[.019,.38,.005]}/><meshStandardMaterial color={state.running?'#6acce0':'#7794a5'} roughness={.63}/></mesh>
  <Union at={[1.55,2.26,-.13]} radius={.044}/>
  <Union at={[1.48,.45,-.10]} radius={.042}/>

  <Pump at={[1.08,.355,.55]}/>
  <Union at={[.32,.49,.73]}/>
  <Union at={[.32,.90,.73]}/>
  <Union at={[2.01,2.02,.35]}/>
  <mesh position={[.64,.30,.84]}><boxGeometry args={[.32,.065,.32]}/><meshStandardMaterial color="#395765" roughness={.59}/></mesh>
  <group ref={valve} position={[.43,1.04,.842]} name="LGTC.PW.Valve"
   onClick={allow('outlet')?e=>{e.stopPropagation();send('outlet');}:undefined}>
   <RoundedBox args={[.21,.056,.078]} radius={.015} smoothness={2}><meshStandardMaterial color="#3595a7" roughness={.46}/></RoundedBox>
  </group>
  <CanvasSign text="TITIK PAKAI" width={.75} height={.13} position={[.60,.552,.906]} bg="#1e5d73"/>

  {curves.map((curve,i)=>{
   const route=plantRoutes[i],lit=state.running&&(i!==4||state.outletOpen);
   return <mesh key={route.id} name={'LGTC.PW.Route.'+route.id}>
    <tubeGeometry args={[curve,56,i===3 ? .024 : .020,9,false]}/>
    <meshStandardMaterial color={detail?route.color:lit?'#9bb8c2':'#879eaa'} metalness={.51} roughness={.34}/>
   </mesh>;
  })}
  {state.running&&<group ref={flow} name="LGTC.PW.Flow">{plantRoutes.map((route,i)=><group key={route.id} visible={i!==4||state.outletOpen}>
   {[0,1,2].map(mark=><mesh key={mark}><sphereGeometry args={[.032,8,7]}/><meshBasicMaterial color={route.color}/></mesh>)}
  </group>)}</group>}

  <RoundedBox args={[.93,.44,.115]} radius={.025} smoothness={2} position={[-.78,.935,.55]}>
   <meshStandardMaterial color="#314e5b" roughness={.55}/>
  </RoundedBox>
  <CanvasSign text={state.outletOpen?'TITIK PAKAI TERBUKA':state.running?'ALIRAN AKTIF':state.powered?'SIAP MENGALIR':'DAYA MATI'}
   sub="Panel simulasi PW" width={.83} height={.21} position={[-.78,1.01,.614]} bg="#153141"/>
  {buttons.map((button,i)=><group key={button.id} position={[-1.07+.291*i,.803,.615]} name={'LGTC.PW.Key.'+button.id}>
   <RoundedBox args={[.249,.102,.022]} radius={.01} smoothness={2} onClick={allow(button.id)?e=>{e.stopPropagation();send(button.id);}:undefined}>
    <meshStandardMaterial color={allow(button.id)?button.color:'#6f8692'} roughness={.52}/>
   </RoundedBox>
   <Text position={[0,0,.015]} fontSize={.037} color="#183645" fontWeight="bold">{button.text}</Text>
  </group>)}
  <CanvasSign text="PEMBUATAN PURIFIED WATER (PW)" sub="Air masuk → RO → EDI → Tangki → Distribusi dan jalur balik" width={4.16} height={.22} position={[0,.166,.928]} bg="#17445c"/>
  </group>
 </group>;
}

