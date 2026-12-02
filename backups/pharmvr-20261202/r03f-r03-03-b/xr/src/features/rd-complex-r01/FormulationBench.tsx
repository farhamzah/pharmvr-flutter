import {lazy,Suspense} from 'react';
import {Blocks,CanvasSign,type Block} from '../../components/lobby/AtriumPrimitives';
import {releaseMachineLearning} from '../rd-wave6-release/config';

const Trays=releaseMachineLearning?lazy(()=>import('../rd-wet-bay/WetStudyTrays').then(m=>({default:m.WetStudyTrays}))):null;
const part=(x:number,y:number,z:number,w:number,h:number,d:number):Block=>({p:[x,y,z],s:[w,h,d]});
const steel='#9eaeaf',ink='#33474a';

function DraftShieldBalance(){
  return <group name="Neraca meja dengan pelindung angin" position={[-.80,0,-.035]}>
    <Blocks color={ink} roughness={.48} items={[part(0,.023,0,.40,.041,.42),part(0,.079,.148,.38,.056,.125)]}/>
    <Blocks color="#cbd3ce" metalness={.42} roughness={.31} items={[part(0,.062,-.027,.395,.058,.34),part(0,.098,-.037,.346,.021,.305)]}/>
    <Blocks color={steel} metalness={.68} roughness={.31} items={[
      ...[-.166,.166].flatMap(x=>[-.172,.106].map(z=>part(x,.235,z,.012,.286,.012))),
      ...[-.172,.106].map(z=>part(0,.379,z,.348,.012,.014)),
      ...[-.166,.166].map(x=>part(x,.379,-.033,.014,.012,.287)),
      part(.176,.216,.026,.020,.068,.018),
    ]}/>
    <mesh position={[0,.128,-.032]}><cylinderGeometry args={[.098,.092,.016,28]}/><meshStandardMaterial color="#c8d1d0" roughness={.23} metalness={.72}/></mesh>
    {([[-.166,.23,-.033,.003,.271,.263],[.166,.23,-.033,.003,.271,.263],[0,.23,-.172,.322,.271,.003],[0,.376,-.033,.322,.003,.266]] as const).map(([x,y,z,w,h,d],i)=>
      <mesh key={i} position={[x,y,z]}><boxGeometry args={[w,h,d]}/><meshStandardMaterial color="#aad3d3" transparent opacity={.14} roughness={.15} depthWrite={false}/></mesh>)}
    <CanvasSign text="STANDBY" position={[-.051,.110,.149]} rotation={[-1.49,0,0]} width={.189} height={.061} bg="#b5cbb5" fg="#26423b"/>
  </group>;
}

function RecordStation(){
  return <group name="Catatan percobaan dan perlengkapan meja">
    <Blocks color="#556c65" roughness={.85} items={[part(.76,.009,.118,.433,.015,.309)]}/>
    <Blocks color="#eeeae0" roughness={.9} items={[part(.76,.018,.118,.421,.009,.293)]}/>
    <Blocks color="#98a6a0" items={[part(.755,.025,.118,.005,.003,.284),
      ...[.05,.081,.112,.143,.174,.205].flatMap(z=>[part(.657,.024,z,.149,.002,.002),part(.854,.024,z,.142,.002,.002)])]}/>
    <Blocks color="#304b50" roughness={.62} items={[{p:[.97,.036,.145],r:[0,.28,0],s:[.011,.010,.152]}]}/>
    <group position={[.65,.127,-.17]} rotation={[-.22,0,0]}>
      <Blocks color={ink} roughness={.39} items={[part(0,0,0,.36,.218,.017)]}/>
      <CanvasSign text="CATATAN TRIAL" sub="FORMULATION DEVELOPMENT" width={.334} height={.187} position={[0,0,.010]} bg="#dde6df" fg="#294745"/>
    </group>
    <Blocks color={steel} roughness={.30} metalness={.65} items={[
      part(.66,.038,-.192,.21,.030,.12),part(.62,.08,-.195,.037,.135,.037),
      part(-.18,.5,-.323,1.12,.026,.149),part(-.65,.25,-.344,.022,.49,.022),part(.29,.25,-.344,.022,.49,.022),
      part(1.115,.021,-.18,.20,.042,.13),part(1.116,.225,-.20,.026,.41,.026),part(.983,.431,-.20,.288,.031,.042),
    ]}/>
    <Blocks color="#edeedd" roughness={.42} items={[part(.861,.409,-.20,.235,.029,.087)]}/>
    <Blocks color="#edf1e9" items={[part(-.46,.553,-.326,.17,.079,.112),part(-.26,.539,-.326,.153,.049,.115)]}/>
  </group>;
}

/** All positions are local to the existing worktop, with the operator on its +Z side. */
export function FormulationBench(){
  return <group position={[0,.938,0]}>
    <DraftShieldBalance/><RecordStation/>
    <group position={[0,.001,.05]}>{Trays&&<Suspense fallback={null}><Trays/></Suspense>}</group>
  </group>;
}
