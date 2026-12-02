import {PrecisionWorkbench} from './PrecisionWorkbench';
import {InteriorPolish} from './InteriorPolish';
import {memo} from 'react';
import {Blocks,CanvasSign,type Block} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {rdCanInput,useRd} from './store';
import {b07Support} from './B07Zones';
import {ServiceFittings,type Fitting} from './ServiceFittings';
import {trim,dark,skin} from './PilotMetal';

type V=[number,number,number];
const b=(x:number,y:number,z:number,w:number,h:number,d:number):Block=>({p:[x,y,z],s:[w,h,d]});
const plates:{text:string;sub:string;at:V;yaw:number;width:number;mount:'wall'|'hanging'|'bench'}[]=[
  {text:'TRIAL PREPARATION',sub:'Rancangan percobaan  /  penimbangan & serah terima',at:[-6.46,1.87,-20.50],yaw:0,width:1.62,mount:'bench'},
  {text:'WET GRANULATION',sub:'Penyiapan massa basah  /  pengeringan',at:[-13.46,3.06,-14.19],yaw:Math.PI,width:2.72,mount:'wall'},
  {text:'DRY GRANULATION',sub:'Kompaksi rol  /  milling & sizing',at:[-22.74,2.23,-28.85],yaw:0,width:2.29,mount:'wall'},
  {text:'Mesin Cetak Tablet',sub:'PharmVR  /  Pencampuran akhir dan pencetakan tablet',at:[-28.53,2.33,-28.85],yaw:0,width:3.25,mount:'wall'},
  {text:'CAPSULE DEVELOPMENT',sub:'Preparasi cangkang  /  pengisian & IPC',at:[-23.51,2.66,-20.03],yaw:0,width:1.96,mount:'hanging'},
  {text:'FILM & SUGAR COATING',sub:'Pelapisan inti tablet  /  penambahan lapisan',at:[-17.35,2.39,-28.85],yaw:0,width:2.54,mount:'wall'},
  {text:'PARTICLE ENGINEERING',sub:'Microencapsulation  /  bottom spray & spray drying',at:[-15.81,2.68,-25.27],yaw:0,width:2.14,mount:'hanging'},
  {text:'SAMPLING, CLEANING & DOCUMENTATION',sub:'Identitas alikuot  /  retain & catatan trial',at:[-17.65,1.73,-22.55],yaw:0,width:1.93,mount:'bench'},
];
const panels:Block[]=[],mounts:Block[]=[];
for(const p of plates){
  const [x,y,z]=p.at;
  panels.push(b(x,y,z-Math.cos(p.yaw)*.022,p.width+.045,.275,.043));
  mounts.push(b(x-p.width*.48,y,z+Math.cos(p.yaw)*.005,.027,.226,.009));
  if(p.mount==='hanging')for(const side of [-1,1])mounts.push(b(x+side*p.width*.35,(3.88+y+.136)/2,z,.014,3.88-y-.136,.014));
  if(p.mount==='bench')for(const side of [-1,1])mounts.push(b(x+side*p.width*.36,(y-.14+.93)/2,z,.024,y-.14-.93,.025));
}
const cabinet=b07Support.tooling,desk=b07Support.materialDock,dirty=b07Support.dirtyReturn;
// This worktop occupies the existing 2.20 × 1.20 m preparation-bench collider.
const trialBench:Block[]=[
  b(-6.5,.911,-20.0,2.20,.072,1.20),
  ...[-.99,.99].flatMap(dx=>[-.49,.49].map(dz=>b(-6.5+dx,.452,-20+dz,.046,.85,.046))),
  b(-6.50,.181,-20.15,1.97,.035,.59),b(-6.50,.812,-19.46,2.0,.072,.039),
  b(-6.03,.960,-20.24,.29,.026,.19),b(-6.03,1.007,-20.24,.11,.077,.043),
];
const steel:Block[]=[
  b(cabinet.x,1.1,cabinet.z,cabinet.w,1.92,cabinet.d),b(cabinet.x, .12,cabinet.z,.42,.18,1.49),
  b(desk.x,.21,desk.z,desk.w,.042,desk.d),b(desk.x,.82,desk.z,desk.w,.038,desk.d),
  ...[-.24,.24].flatMap(dx=>[-.30,.30].map(dz=>b(desk.x+dx,.52,desk.z+dz,.032,.6,.032))),
  b(dirty.x,.50,dirty.z,dirty.w,.68,dirty.d),b(dirty.x,.88,dirty.z,dirty.w,.047,dirty.d),
  b(-6.46,1.58,-20.48,1.54,.29,.025),
  // Local capture at the hammer mill, away from the analytical shaker.
  b(-25.90,1.53,-22.84,.71,.17,.18),b(-25.90,1.64,-22.89,.40,.10,.11),
  b(-25.90,3.47,-23.13,.23,.18,.36),
];
const enamel:Block[]=[
  b(-7.06,.575,-20.18,.78,.55,.59),
  ...[.498,.748].map(y=>b(-7.06,y,-19.873,.747,.226,.020)),
  ...[-.49,0,.49].map(dz=>b(cabinet.x+.251,1.1,cabinet.z+dz,.017,1.78,.46)),
  b(dirty.x,.895,dirty.z,.36,.022,.53),
  b(desk.x+.016,.882,desk.z+.20,.36,.07,.22),
  b(-6.53,1.56,-20.455,1.39,.245,.01),
];
const lines:Block[]=[
  ...[.543,.793].map(y=>b(-7.06,y,-19.850,.23,.018,.025)),
  b(-7.13,.992,-20.13,.43,.083,.37),b(-7.13,1.051,-20.15,.27,.028,.248),
  b(-6.26,.958,-19.735,.37,.018,.253),b(-6.26,.972,-19.735,.345,.009,.227),
  ...[-.49,0,.49].map(dz=>b(cabinet.x+.276,1.13,cabinet.z+dz+.153,.036,.143,.022)),
  b(dirty.x,.923,dirty.z,.098,.024,.029),
  ...Array.from({length:12},(_,i)=>b(-26.20+i*.055,1.525,-22.736,.022,.104,.006)),
  ...[-.855,0,.855].map(s=>b(-28.5+s,.050,-28.36,.14,.004,.044)),
];
const vessel:Fitting[]=[
  {at:[desk.x-.07,1.05,desk.z-.11],radius:.174,length:.396},
  {at:[desk.x-.07,1.272,desk.z-.11],radius:.181,length:.035},
  {at:[-25.90,2.57,-22.93],radius:.063,length:1.82},
  {at:[-25.90,3.46,-23.04],radius:.067,length:.23,axis:'z'}
];
const collars:Fitting[]=[{at:[desk.x-.07,1.242,desk.z-.11],radius:.18,length:.02},
 ...[1.74,2.13,2.89,3.40].map(y=>({at:[-25.90,y,-22.93] as V,radius:.073,length:.027})),
 ...[-.23,.23].flatMap(dx=>[-.29,.29].map(dz=>({at:[desk.x+dx,.113,desk.z+dz] as V,radius:.062,length:.048,axis:'x' as const})))
];
const markings:Block[]=[];
// Two open work pads marked only at their corners, clear of the operator aisle.
for(const [x,z,w,d] of [[-22.44,-27.05,.84,1.15],[-17.25,-25.78,.77,1.06]])for(const s of [-1,1])for(const t of [-1,1]){
  markings.push(b(x+s*(w/2-.09),.048,z+t*d/2,.18,.003,.028),b(x+s*w/2,.048,z+t*(d/2-.09),.028,.003,.18));
}
function Terminal({id,at,existingTablet=false}:{id:string;at:V;existingTablet?:boolean}){
  const allowed=()=>rdCanInput()&&!useRd.getState().hudOpen&&!useRd.getState().panel;
  const open=()=>{if(allowed())window.dispatchEvent(new Event('pharmvr:b07-eln'));};
  return <group name={'B07.ELN.'+id} position={at} rotation={[existingTablet?-.22:-.23,0,0]}>
    <Target id={'b07-eln-'+id} label="Buka ELN percobaan" canActivate={allowed} onSelect={open}>
      {!existingTablet&&<Blocks color="#34474b" roughness={.41} items={[b(0,0,0,.36,.21,.034),b(0,-.092,-.052,.21,.042,.13)]}/>}
      <CanvasSign text="BUKA ELN" sub="Jejak percobaan" width={existingTablet ? .338 : .33} height={existingTablet ? .191 : .183} position={[0,0,existingTablet ? .014 : .019]} bg="#d4e8df" fg="#214740"/>
    </Target>
  </group>;
}
export const B07Facility=memo(function B07Facility(){
  return <group name="B07.ProcessDevelopmentFacility">
    <InteriorPolish room="pilot"/>
    <Blocks color="#718687" metalness={.41} roughness={.39} items={trialBench}/>
    <Blocks color="#304a4b" metalness={.28} roughness={.49} items={panels}/>
    <Blocks color="#d4aa71" roughness={.49} metalness={.46} items={[...mounts,...markings]}/>
    <Blocks color="#bebdb6" roughness={.34} metalness={.52} items={steel}/>
    <Blocks color="#e1ded1" roughness={.44} metalness={.28} items={enamel}/>
    <Blocks color="#48585b" roughness={.5} metalness={.49} items={lines}/>
    <ServiceFittings items={vessel} material={skin}/><ServiceFittings items={collars} material={trim}/>
    <ServiceFittings items={[{at:[desk.x-.07,1.298,desk.z-.11],radius:.039,length:.039}]} material={dark}/>
    {plates.map(p=><CanvasSign key={p.text} text={p.text} sub={p.sub} width={p.width} height={.25} position={p.at} rotation={[0,p.yaw,0]} bg="#2d4444" fg="#fff8e8"/>)}
    <CanvasSign text="Tujuan trial     |     Faktor yang diubah     |     Respons yang diamati" width={1.33} height={.142} position={[-6.53,1.565,-20.443]} bg="#e5e6db" fg="#304747"/>
    <CanvasSign text="LEMBAR PENIMBANGAN" sub="Bahan  /  lot  /  massa" width={.328} height={.203} position={[-6.26,.978,-19.735]} rotation={[-Math.PI/2,0,0]} bg="#f3efe0" fg="#3b4f50"/>
    <PrecisionWorkbench/>
    <CanvasSign text="TOOLING" sub="Bongkar • identifikasi • simpan" width={.81} height={.166} position={[cabinet.x+.275,1.69,cabinet.z]} rotation={[0,Math.PI/2,0]} bg="#3d5151"/>
    <CanvasSign text="ALAT BEKAS" sub="Serahkan ke pencucian" width={.35} height={.105} position={[dirty.x,.64,dirty.z-.299]} rotation={[0,Math.PI,0]} bg="#6c4b36"/>
    <CanvasSign text="PENERIMAAN BAHAN" width={.49} height={.083} position={[desk.x,.771,desk.z+.379]} bg="#3e5350"/>
    <Terminal id="prep" at={[-6.03,1.12,-20.21]}/>
    <Terminal id="sampling" at={[-17.00,1.065,-22.32]} existingTablet/>
  </group>;
});
