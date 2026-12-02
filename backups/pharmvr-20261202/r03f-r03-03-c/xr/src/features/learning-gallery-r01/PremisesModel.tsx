import {RoundedBox} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useMemo,useRef} from 'react';
import {CatmullRomCurve3,Vector3,type Group} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import type {GalleryRun} from './galleryEquipment';

type Point=[number,number,number];
const roomX=[-1.53,-.53,.47,1.47];
const mainNames=['HYGIENE','GOWNING','AIRLOCK PERSONEL','PRODUKSI'];
const materialNames=['PENERIMAAN','PERSIAPAN','AIRLOCK MATERIAL'];
const paths = {
 personnel:{label:'JALUR PERSONEL',explain:'Hygiene → Gowning → Airlock personel → Produksi',color:'#6fe0f3',from:[[-2.15,.13,.60],[-1.48,.13,.60],[-.48,.13,.60],[.51,.13,.60],[1.54,.13,.56],[1.78,.13,.30]] as Point[]},
 materials:{label:'JALUR MATERIAL',explain:'Penerimaan → Persiapan → Airlock material → Produksi',color:'#ffc77c',from:[[-2.15,.12,-.57],[-1.50,.12,-.57],[-.52,.12,-.57],[.50,.12,-.57],[1.47,.12,-.57],[1.73,.12,-.29]] as Point[]},
 air:{label:'SIRKULASI UDARA',explain:'Suplai ke ruang · Jalur balik ke unit pengolah udara',color:'#83e6be',from:[[1.95,1.21,-.80],[1.32,1.21,-.80],[.80,1.21,-.75],[.80,1.09,-.47],[.80,.82,-.30],[.80,.67,.13]] as Point[]},
};
const returnAir:Point[]=[[.52,.51,.33],[.52,.78,.34],[.52,1.03,.35],[1.6,1.03,.35],[1.91,1.03,-.16],[1.91,1.21,-.65]];

function Panel({p,s,color='#bacbd3'}:{p:Point;s:Point;color?:string}){
 return <mesh position={p}><boxGeometry args={s}/><meshStandardMaterial color={color} metalness={.14} roughness={.57}/></mesh>;
}
function Partition({x,z}:{x:number;z:number}){
 return <group position={[x,0,z]}>
  <Panel p={[0,.315,-.44]} s={[.055,.60,.46]}/>
  <Panel p={[0,.265,.46]} s={[.055,.50,.39]}/>
  <Panel p={[0,.514,.01]} s={[.085,.08,.52]} color="#678c9d"/>
  {[-.263,.263].map(front=><Panel key={front} p={[0,.287,front]} s={[.085,.49,.047]} color="#678c9d"/>)}
 </group>;
}
function MiniSink(){
 return <group position={[-1.71,0,.14]}>
  <Panel p={[0,.23,0]} s={[.34,.43,.31]} color="#c8d6da"/>
  <Panel p={[0,.455,0]} s={[.365,.045,.325]} color="#759ba7"/>
  <mesh position={[0,.483,.02]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.093,.013,8,18]}/><meshStandardMaterial color="#b6cdd4" metalness={.55} roughness={.36}/></mesh>
  <Panel p={[0,.52,-.107]} s={[.036,.12,.041]} color="#9eb8c2"/>
  <Panel p={[0,.579,-.057]} s={[.036,.034,.107]} color="#9eb8c2"/>
 </group>;
}
function AirDucts({show}:{show:boolean}){
 return <group name="LGTC.Premises.AirDucts">
  <Panel p={[1.96,1.20,-.94]} s={[.44,.33,.34]} color="#476577"/>
  <CanvasSign text="UNIT UDARA" width={.39} height={.12} position={[1.96,1.2,-.764]} bg="#294b5b"/>
  <Panel p={[.60,1.21,-.80]} s={[2.54,.12,.13]} color={show?'#539c93':'#6d8c9e'}/>
  <Panel p={[1.22,1.03,.35]} s={[1.50,.095,.097]} color={show?'#9890b6':'#788e9b'}/>
  <Panel p={[1.91,1.12,-.16]} s={[.1,.10,1.11]} color={show?'#9890b6':'#788e9b'}/>
  <Panel p={[.80,1.08,-.54]} s={[.13,.23,.12]} color={show?'#539c93':'#6d8c9e'}/>
  <Panel p={[.80,.943,-.46]} s={[.26,.052,.24]} color="#8badb8"/>
  <Panel p={[.52,.92,.35]} s={[.110,.276,.10]} color={show?'#9890b6':'#788e9b'}/>
  {show&&<>
   <CanvasSign text="SUPLAI" width={.40} height={.12} position={[.80,1.37,-.50]} bg="#247264"/>
   <CanvasSign text="BALIK" width={.40} height={.12} position={[.52,1.16,.45]} bg="#695989"/>
  </>}
 </group>;
}

export default function PremisesModel({state,active,focused}:{state:GalleryRun;active:boolean;focused:boolean}){
 const route=state.device==='materials'?'materials':state.device==='air'?'air':'personnel';
 const path=paths[route],figure=useRef<Group>(null),back=useRef<Group>(null);
 const curves=useMemo(()=>({
  personnel:new CatmullRomCurve3(paths.personnel.from.map(p=>new Vector3(...p))),
  materials:new CatmullRomCurve3(paths.materials.from.map(p=>new Vector3(...p))),
  air:new CatmullRomCurve3(paths.air.from.map(p=>new Vector3(...p))),
  back:new CatmullRomCurve3(returnAir.map(p=>new Vector3(...p))),
 }),[]);
 const view=useThree(({size})=>size.width/Math.max(1,size.height));
 const scale=Math.min(focused ? .91 : .84,.19+.40*view);
 const running=state.running&&active;
 usePresentationFrame(({clock})=>{
  if(!running||document.hidden)return;
  const t=clock.elapsedTime;
  figure.current?.children.forEach((item,i)=>item.position.copy(curves[route].getPointAt((t*(route==='air' ? .29 : .18)+i/3)%1)));
  back.current?.children.forEach((item,i)=>item.position.copy(curves.back.getPointAt((t*.28+i/3)%1)));
 });
 return <group position={[0,.43,-.10]}>
  {focused&&view<.8&&<RoundedBox args={[1.75,.43,1.15]} position={[0,.05,0]} radius={.05} smoothness={3}>
   <meshStandardMaterial color="#657f8c" metalness={.38} roughness={.43}/>
  </RoundedBox>}
  <group name="LGTC.Room-model.premises" scale={scale} position={[0,focused&&view<.8 ? .31 : 0,0]}>
  <RoundedBox args={[4.9,.26,2.84]} radius={.08} smoothness={4} position={[0,-.08,0]}>
   <meshStandardMaterial color="#718e9f" metalness={.39} roughness={.41}/>
  </RoundedBox>
  <group position={[0,.18,-.10]} rotation={[.205,0,0]} name="LGTC.Premises.Cutaway">
   <Panel p={[0,.022,0]} s={[4.52,.065,2.34]} color="#acbdc6"/>
   <Panel p={[0,.30,-1.153]} s={[4.51,.57,.056]} color="#96afbb"/>
   <Panel p={[-2.24,.16,0]} s={[.06,.32,2.31]} color="#a8bec8"/>
   {roomX.map((x,i)=><group key={x}>
    <Panel p={[x,.063,.57]} s={[.95,.021,1.08]} color={i===3?'#c8d9de':'#a1c4ce'}/>
    <CanvasSign text={mainNames[i]} width={.93} height={.13} position={[x,.123,1.15]} bg="#17465f"/>
   </group>)}
   {roomX.slice(0,3).map((x,i)=><group key={x}>
    <Panel p={[x,.063,-.58]} s={[.96,.021,1.03]} color="#cbb494"/>
    <CanvasSign text={materialNames[i]} width={.93} height={.13} position={[x,.652,-1.12]} bg="#725335"/>
   </group>)}
   {[-1.03,-.03,.97].map(x=><group key={x}><Partition x={x} z={.57}/><Partition x={x} z={-.58}/></group>)}
   <Panel p={[-.59,.28,-.011]} s={[3.07,.53,.052]} color="#d5e0e3"/>
   <MiniSink/>
   {[-.75,-.49].map(x=><group key={x}>
    <Panel p={[x,.25,.14]} s={[.224,.48,.33]} color="#b1c3cd"/>
    <Panel p={[x+.062,.28,.309]} s={[.02,.115,.02]} color="#627e8b"/>
   </group>)}
   <Panel p={[-.54,.16,.92]} s={[.55,.13,.18]} color="#7197a5"/>
   <Panel p={[.48,.32,.18]} s={[.60,.085,.093]} color="#7594a5"/>
   {[-1.61,-1.36,-.75,-.49].map((x,i)=><Panel key={x} p={[x,.163,-.85]} s={[.204,.21+(i%2)*.04,.21]} color={i%2?'#bd935f':'#cfaa79'}/>)}
   <Panel p={[1.54,.285,-.83]} s={[.74,.45,.39]} color="#a3b9c4"/>
   <mesh position={[1.54,.67,-.83]}><cylinderGeometry args={[.185,.073,.38,20]}/><meshStandardMaterial color="#b7c8cf" metalness={.42} roughness={.38}/></mesh>
   <CanvasSign text="AREA PRODUKSI" width={.92} height={.14} position={[1.49,.65,-1.12]} bg="#17465f"/>
   <AirDucts show={route==='air'}/>
   <mesh name={'LGTC.Premises.Path.'+route}><tubeGeometry args={[curves[route],28,.026,8,false]}/><meshStandardMaterial color={path.color} roughness={.51}/></mesh>
   {route==='air'&&<mesh name="LGTC.Premises.Path.return"><tubeGeometry args={[curves.back,24,.021,7,false]}/><meshStandardMaterial color="#c1addf" roughness={.48}/></mesh>}
   {running&&<group ref={figure} name="LGTC.Premises.Flow">{[0,1,2].map(i=><group key={i}>
    {route==='personnel'?<>
     <mesh position={[0,.097,0]}><capsuleGeometry args={[.049,.13,5,11]}/><meshStandardMaterial color="#d9f3f7" roughness={.57}/></mesh>
     <mesh position={[0,.222,0]}><sphereGeometry args={[.055,12,9]}/><meshStandardMaterial color="#c1e5eb" roughness={.60}/></mesh>
    </>:route==='materials'?<>
     <Panel p={[0,.04,0]} s={[.177,.035,.144]} color="#5c6e76"/>
     <Panel p={[0,.12,0]} s={[.144,.138,.12]} color="#f0b56c"/>
    </>:<mesh><sphereGeometry args={[.045,9,7]}/><meshBasicMaterial color="#b0f0d5"/></mesh>}
   </group>)}</group>}
   {running&&route==='air'&&<group ref={back} name="LGTC.Premises.ReturnFlow">{[0,1,2].map(i=><mesh key={i}><sphereGeometry args={[.044,9,7]}/><meshBasicMaterial color="#e0c5ff"/></mesh>)}</group>}
  </group>
  <CanvasSign text={path.label} sub={path.explain} width={4.49} height={.32} position={[0,-.06,1.443]} bg="#17445c"/>
  <CanvasSign text="MAKET TATA RUANG FARMASI" sub="Contoh jalur untuk latihan" width={4.18} height={.24} position={[0,1.65,-1.26]} bg="#17445c"/>
  </group>
 </group>;
}

