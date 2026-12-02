import {InteriorPolish} from './InteriorPolish';
import { memo } from 'react';
import { Blocks, CanvasSign } from '../../components/lobby/AtriumPrimitives';
import { Plate, ScreenFrame, Solid } from '../factory-room-review-r01/leaf/ppic/PremiumPrimitives';
import { centreName, facilityFixtures as f, reception, receiving } from './facilityPlan';
import { segments } from './layout';
import { isRdReceptionSegment } from './rdConnection';
import { useRd } from './store';

type V = [number, number, number];
type Block = { p: V; s: V };
type Fixture = typeof f.receivingBench;
const roomDepth = reception.maxZ - reception.minZ;
const supportWidth = receiving.maxX - reception.minX;
const supportX = (reception.minX + receiving.maxX) / 2;
const supportZ = (reception.minZ + reception.maxZ) / 2;
const chrome = '#76888c';
const teal = '#126066';
const slate = '#1f3c45';
const ivory = '#e9e6db';
const ochre = '#ad783b';
const white = '#f6f7f0';
const supportWalls = segments.filter(isRdReceptionSegment);

function top({x,z,w,d}: Fixture, height: number, thickness: number): Block {
  return { p: [x,height,z], s: [w,thickness,d] };
}

function cabinets(box: Fixture, height: number, count: number): Block[] {
  return Array.from({length:count},(_,i)=>({
    p:[box.x-box.w*.47+box.w*(i+.5)*.94/count,height/2,box.z],
    s:[box.w*.94/count-.035,height,box.d*.97],
  }));
}

const supports: Block[] = [f.receivingBench,f.holdRack,f.readyRack].flatMap(box=>
  [-1,1].flatMap(x=>[-1,1].map(z=>({p:[box.x+x*(box.w/2-.08),.44,box.z+z*(box.d/2-.07)],s:[.075,.88,.075]}))));
const lights: Block[] = [-3,-.95,.95,3.15,6.31,8.85,10].map(x=>({
  p:[x,3.56,supportZ],s:[.20,.028,3.7],
}));
const plates: Block[] = [
  { p: [-3,2.34,6.126], s: [3.42,.91,.06] },
  { p: [3.32,2.04,6.13], s: [2.38,.48,.05] },
  { p: [receiving.maxX-.195,1.48,f.dock.z], s: [.20,1.15,1.6] },
];

export const FacilityArchitecture = memo(function FacilityArchitecture(){
  return <group name="R03A Reception and Receiving">
    <InteriorPolish room="reception"/><InteriorPolish room="receiving"/>
    <Blocks color={ivory} items={[
      {p:[0,-.074,supportZ],s:[reception.maxX-reception.minX,.15,roomDepth]},
      {p:[supportX,3.70,supportZ],s:[supportWidth,.17,roomDepth]},
      ...supportWalls.filter(wall=>!wall.glass).map(wall=>({p:[wall.x,1.81,wall.z] as V,s:[wall.w,3.62,wall.d] as V})),
    ]}/>
    <Blocks color="#bac8c6" roughness={.42} items={[
      {p:[7.8,-.073,supportZ],s:[6,.15,roomDepth]},
      ...supportWalls.map(wall=>({p:[wall.x,.135,wall.z] as V,s:[wall.w,.27,wall.d+.013] as V})),
      {p:[-3,.52,6.14],s:[3.45,1.05,.18]},
    ]}/>
    <Blocks color={slate} items={[...plates,
      ...supportWalls.filter(wall=>wall.glass).flatMap(wall=>[
        {p:[wall.x,3.23,wall.z] as V,s:[.15,.19,wall.d] as V},
        {p:[wall.x,1.12,wall.z] as V,s:[.09,.075,wall.d] as V},
      ]),
      {p:[0,3.17,6.04],s:[4.05,.45,.20]},
      {p:[f.receptionCounter.x,.11,f.receptionCounter.z],s:[f.receptionCounter.w-.12,.22,f.receptionCounter.d-.10]},
    ]}/>
    {supportWalls.filter(wall=>wall.glass).map(wall=><mesh key={wall.z} position={[wall.x,1.70,wall.z]}>
      <boxGeometry args={[.038,2.85,wall.d]}/>
      <meshStandardMaterial color="#99bdc3" transparent opacity={.23} roughness={.24} depthWrite={false}/>
    </mesh>)}
    <Blocks color={chrome} metalness={.58} roughness={.35} items={[...supports,
      top(f.holdRack,.90,.045),top(f.readyRack,.90,.045),
      {p:[f.dock.x,.85,f.dock.z],s:[f.dock.w,.08,f.dock.d]},
      {p:[f.cart.x,.20,f.cart.z],s:[f.cart.w,.07,f.cart.d]},
      {p:[f.cart.x,.72,f.cart.z],s:[f.cart.w,.06,f.cart.d]},
      {p:[9.44,.97,6.58],s:[.56,.070,.39]},
    ]}/>
    <Blocks color={white} roughness={.53} items={[
      ...cabinets(f.ppeCabinet,2.05,2),...cabinets(f.receivingBench,.76,3),
      top(f.prototypeCase,1.16,.065),
      {p:[f.prototypeCase.x,.57,f.prototypeCase.z],s:[1.92,1.14,.56]},
    ]}/>
    <ReceivingTrays/>
    <SampleTrolley/>
    <Blocks color="#a58466" roughness={.64} items={[
      ...cabinets(f.receptionCounter,.98,1),top(f.receptionBench,.44,.11),
      {p:[-3.42,.20,10.25],s:[1.89,.4,.47]},
      ...Array.from({length:20},(_,i)=>({p:[-4.25+i*.132,.65,7.936] as V,s:[.071,.67,.035] as V})),
    ]}/>
    <Blocks color="#25363d" roughness={.38} items={[
      {p:[-3.35,1.32,7.36],s:[.63,.36,.06]},{p:[-3.35,1.15,7.36],s:[.12,.2,.19]},
      {p:[7.58,1.06,6.63],s:[.15,.25,.22]},
      {p:[6.35,.97,6.67],s:[.31,.043,.24]},
      {p:[8.61,1.06,6.65],s:[.28,.24,.32]},{p:[8.61,1.15,6.82],s:[.22,.02,.10]},
      {p:[3.25,1.19,10.297],s:[.029,.18,.028]},{p:[3.90,1.19,10.297],s:[.029,.18,.028]},
    ]}/>
    <Blocks color="#696454" roughness={.78} items={[
      {p:[f.receptionCounter.x,.009,f.receptionCounter.z+.07],s:[f.receptionCounter.w+.14,.014,f.receptionCounter.d+.14]},
      {p:[f.receptionBench.x,.009,f.receptionBench.z],s:[f.receptionBench.w+.13,.012,f.receptionBench.d+.10]},
    ]}/>
    <Blocks color="#cec9bb" roughness={.66} items={[
      ...[-3.2,-1.65,1.65,3.1].map(x=>({p:[x,.007,supportZ] as V,s:[.013,.009,4.84] as V})),
      ...[6.6,8.23,9.86].map(z=>({p:[0,.007,z] as V,s:[9.45,.009,.012] as V})),
      {p:[-3,1.88,6.144],s:[3.4,.028,.047]},
    ]}/>
    <Plate at={[f.receptionCounter.x,1.05,f.receptionCounter.z]} size={[f.receptionCounter.w,.077,f.receptionCounter.d]} radius={.14} color="#f1eddf" roughness={.43}/>
    <Plate at={[f.receivingBench.x,.91,f.receivingBench.z]} size={[f.receivingBench.w,.058,f.receivingBench.d]} radius={.07} color="#c8d1cf" metalness={.63} roughness={.30}/>
    <ScreenFrame at={[7.58,1.29,6.61]} size={[.64,.34]}>
      <CanvasSign text="R&D  /  REGISTRASI" sub="Pindai ID pada wadah" position={[0,0,.102]} width={.61} height={.29} bg="#163b3e" fg="#d7f4e7"/>
    </ScreenFrame>
    <Solid at={[6.37,1.09,6.63]} size={[.087,.22,.081]} rotation={[.24,0,0]} color="#2f454b" radius={.022}/>
    <Solid at={[6.37,1.198,6.66]} size={[.26,.079,.173]} color="#31464a" radius={.021}/>
    <Solid at={[6.37,1.174,6.753]} size={[.18,.029,.019]} color="#963d35" radius={.005}/>
    <mesh position={[3.39,1.43,6.49]}>
      <boxGeometry args={[1.99,.47,.59]}/>
      <meshPhysicalMaterial color="#badbd4" transparent opacity={.22} roughness={.23} depthWrite={false}/>
    </mesh>
    <Blocks color={teal} roughness={.48} items={[
      {p:[-.76,.011,8.7],s:[.07,.018,4.8]},{p:[.76,.011,8.7],s:[.07,.018,4.8]},
      {p:[f.receptionCounter.x,.82,7.91],s:[2.6,.024,.026]},
      {p:[f.readyRack.x,1.10,f.readyRack.z-.292],s:[1.45,.12,.020]},
    ]}/>
    <Blocks color={ochre} roughness={.5} items={[
      {p:[9.78,.014,8.1],s:[1.36,.019,.075]},
      {p:[9.13,.013,8.49],s:[.075,.020,.82]},
      {p:[f.holdRack.x,1.10,f.holdRack.z-.292],s:[1.45,.12,.020]},
    ]}/>
    <Blocks color="#fcf7dc" roughness={.35} items={lights}/>
    <Blocks color="#ae966d" metalness={.4} roughness={.40} items={[
      {p:[-3,.29,7.964],s:[2.72,.026,.023]},{p:[-3.02,1.44,6.155],s:[3.56,.032,.06]},
      ...[-4.53,-4.25,-1.7,-1.44].map(x=>({p:[x,2.14,6.11] as V,s:[.015,2.79,.018] as V})),
      {p:[-3.02,2.93,6.20],s:[3.5,.051,.14]},
    ]}/>
    <mesh position={[-3.02,2.897,6.20]}><boxGeometry args={[3.41,.014,.086]}/><meshBasicMaterial color="#fff0cf"/></mesh>
    <Blocks color="#4c605e" metalness={.37} roughness={.5} items={[
      {p:[-3.30,1.111,7.68],s:[.42,.02,.144]},{p:[-2.97,1.109,7.65],s:[.076,.025,.112]},
      {p:[-2.16,1.16,7.57],s:[.19,.12,.23]},{p:[-2.16,1.24,7.57],s:[.23,.046,.08]},
      {p:[8.99,.96,6.64],s:[.35,.026,.25]},{p:[7.18,.956,6.58],s:[.34,.025,.15]},
    ]}/>
    <Blocks color="#f5f1e4" roughness={.78} items={[
      {p:[-2.53,1.105,7.55],s:[.24,.026,.32]},{p:[8.99,.982,6.64],s:[.32,.018,.22]},
    ]}/>
    <CanvasSign text={centreName} sub="PHARMVR   /   RECEPTION 00" position={[-3,2.34,6.167]}
      width={3.3} height={.86} bg={slate} fg="#f4f3e7"/>
    <CanvasSign text="Prototipe & orientasi" sub="Pengarahan proyek  •  Penyiapan APD" position={[3.32,2.04,6.17]}
      width={2.25} height={.43} bg={slate} fg="#e9f5f1"/>
    <CanvasSign text="01–07  ·  RUANG PENGEMBANGAN" sub="Jalur personel" position={[0,3.17,6.153]}
      width={3.9} height={.32} bg={slate} fg="#f5faf5"/>
    <CanvasSign text="VERIFIKASI LOT & COA" sub="Identitas  •  Barcode  •  Registrasi" position={[7.67,1.94,6.142]}
      width={2.35} height={.39} bg={slate}/>
    <CanvasSign text="PORT MATERIAL" sub="Dari jalur servis" position={[receiving.maxX-.305,1.82,f.dock.z]}
      width={1.24} height={.33} rotation={[0,-Math.PI/2,0]} bg="#674b32"/>
    <CanvasSign text="TAHAN / HOLD" position={[f.holdRack.x,1.1,10.254]} width={1.30} height={.13} rotation={[0,Math.PI,0]} bg="#694d31"/>
    <CanvasSign text="SIAP DISTRIBUSI" position={[f.readyRack.x,1.1,10.254]} width={1.30} height={.13} rotation={[0,Math.PI,0]} bg={teal}/>
    <CanvasSign text="APD" position={[3.58,1.60,10.313]} width={.7} height={.27} rotation={[0,Math.PI,0]}/>
  </group>;
});

const intakeTrayX = 6.94;
const checkedTrayX = 8.08;

function ReceivingTrays(){
  return <group name="Receiving · incoming and matched trays">
    {[{x:intakeTrayX,label:'BELUM DIPERIKSA'},{x:checkedTrayX,label:'IDENTITAS COCOK'}].map(({x,label},index)=>{
      const z=6.79, y=.956;
      return <group key={x} name={index===0?'Part.incoming':'Part.checked'} position={[x,y,z]}>
        <Blocks color="#c8d1cd" metalness={.42} roughness={.38} items={[
          {p:[0,0,0],s:[.73,.014,.415]},
          ...[-1,1].flatMap(side=>[{p:[side*.359,.016,0] as V,s:[.014,.032,.415] as V},{p:[0,.016,side*.20] as V,s:[.73,.032,.014] as V}]),
        ]}/>
        <CanvasSign text={label} position={[0,-.008,.221]} width={.58} height={.065} bg={index===0?'#48545a':teal} fg="#ffffff"/>
      </group>;
    })}
  </group>;
}

function SampleTrolley(){
  const c=f.cart;
  return <group name="Receiving · enclosed sample transport" position={[c.x,0,c.z]}>
    <Blocks color={chrome} metalness={.58} roughness={.33} items={[
      ...[-1,1].flatMap(x=>[-1,1].map(z=>({p:[x*.297,.48,z*.393] as V,s:[.031,.61,.031] as V}))),
      ...[-1,1].map(x=>({p:[x*.296,.857,.391] as V,s:[.031,.26,.031] as V})),
      {p:[0,.988,.391],s:[.617,.035,.039]},
      ...[-1,1].map(x=>({p:[x*.352,.768,0] as V,s:[.014,.046,.90] as V})),
      {p:[0,.768,-.458],s:[.706,.046,.014]},
    ]}/>
    {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+','+z} position={[x*.277,.096,z*.355]} rotation={[0,0,Math.PI/2]}>
      <cylinderGeometry args={[.087,.087,.051,12]}/><meshStandardMaterial color="#38484a" roughness={.74}/>
    </mesh>))}
    <Blocks color="#859b94" roughness={.58} items={[
      {p:[0,.853,-.025],s:[.42,.204,.52]},
      {p:[0,.967,-.025],s:[.446,.031,.549]},
    ]}/>
    <Blocks color={slate} roughness={.53} items={[
      ...[-1,1].map(x=>({p:[x*.15,.947,.242] as V,s:[.042,.047,.018] as V})),
      {p:[0,.878,.239],s:[.17,.066,.009]},
    ]}/>
  </group>;
}

function SampleJar({at,color,reference}:{at:V;color:string;reference?:string}){
  return <group position={at}>
    <mesh position={[0,.115,0]}>
      <cylinderGeometry args={[.10,.095,.23,16]}/>
      <meshStandardMaterial color="#dddfd4" roughness={.48}/>
    </mesh>
    <mesh position={[0,.24,0]}>
      <cylinderGeometry args={[.106,.106,.046,16]}/>
      <meshStandardMaterial color={color} roughness={.5}/>
    </mesh>
    <mesh position={[0,.118,.096]}>
      <boxGeometry args={[.136,.10,.008]}/>
      <meshStandardMaterial color="#f6f8f4"/>
    </mesh>
    {reference&&<CanvasSign text={reference} sub="▏▌▏▍▏▏▌▍" position={[0,.116,.101]}
      width={.128} height={.074} bg="#f6f8f4" fg="#263d41"/>}
  </group>;
}

export function ReceivingContainers(){
  const status = useRd(s=>s.receiving.status);
  return <group name="R03A Local sample locations">
    {status.map((value,index)=>{
      const at:V = value==='hold' ? [f.holdRack.x+.22*index,.93,10.52] :
        value==='distributed' ? [f.readyRack.x+.22*index,.93,10.52] :
        [(value==='matched'?checkedTrayX:intakeTrayX)+(index-.5)*.295,.965,6.79];
      return <SampleJar key={index} at={at} reference={'SIM-R03-00'+(index+1)} color={value==='hold'?ochre:value==='distributed'?teal:slate}/>;
    })}
    <SampleJar at={[3.08,1.21,6.53]} color={teal}/>
    <SampleJar at={[3.49,1.21,6.53]} color={chrome}/>
  </group>;
}
