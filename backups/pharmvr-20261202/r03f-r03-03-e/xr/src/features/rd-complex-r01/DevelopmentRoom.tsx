import {InteriorPolish} from './InteriorPolish';
import {memo,useMemo} from 'react';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {Geometry,Kit,notebook,vial} from './DGeometry';
import {devInstruments,devSurfaces,devZones,devSeats,type DevZone,type DevSurface} from './developmentPlan';
import {DevelopmentInstrument} from './DevelopmentInstruments';
import {DRoomFitout} from './DRoomFitout';
import {rdWorldActive,useRd} from './store';
import TouchTarget from '../../components/navigation/PremiumTouchTarget';

function worktop(k:Kit,o:DevSurface){
 const {x,z,w,d,h,kind}=o;
 if(kind==='cabinet'){
  k.box('sage',[x,h/2,z],[w,h,d]);k.box('graphite',[x,.065,z],[w+.03,.09,d+.03]);
  const left=o.facing===Math.PI/2,sidetop=!!o.facing,front=sidetop?x+(left?1:-1)*w*.51:z+d*.51;
  for(let i=0;i<4;i++){const y=.24+i*(h-.29)/4;
   k.box('steel',sidetop?[front,y,z]:[x,y,front],sidetop?[.024,.017,d-.09]:[w-.09,.017,.024]);
   k.box('dark',sidetop?[front+(left?.015:-.015),y+.11,z]:[x,y+.11,front+.015],sidetop?[.018,.023,.18]:[.18,.023,.018]);}
  return;
 }
 k.box(kind==='wet'?'graphite':'wood',[x,h-.027,z],[w,.054,d]);
 if(kind==='wet'){
  k.box('dark',[x,.102,z],[w-.13,.152,d-.17]);k.box('sage',[x,h*.52,z],[w-.05,h-.23,d-.06]);
  const span=(w-.11)/Math.max(2,Math.round(w/.74));
  for(let cx=x-w/2+.055+span/2;cx<x+w/2-.06;cx+=span){
   for(const f of [.31,.62]){k.box('shell',[cx,f,z+d/2-.014],[span-.023,.285,.035]);k.box('steel',[cx,f+.074,z+d/2+.014],[.158,.016,.023]);}}
 }else{
  for(const a of [-1,1])for(const b of [-1,1])k.box('trim',[x+a*(w/2-.13),h/2,z+b*(d/2-.13)],[.068,h-.07,.068]);
  for(const a of [-1,1])k.box('steel',[x,h-.12,z+a*(d/2-.13)],[w-.21,.09,.049]);
  if(kind==='desk')k.box('sage',[x+w*.30,h*.43,z],[.54,h*.72,d-.22]);
 }
}
function architecture(zone:DevZone,k:Kit){
 const [x0,x1,z0,z1]=zone.bounds,cx=(x0+x1)/2,cz=(z0+z1)/2,office=zone.id==='design'||zone.id==='review';
 k.box(office?'wood':'wall',[cx,.027,cz],[x1-x0-.19,.026,z1-z0-.18]);
 for(let x=x0+1.5;x<x1-.3;x+=2.4)k.box(office?'timber':'sage',[x,.041,cz],[.010,.002,z1-z0-.25]);
 for(const z of [z0+.12,z1-.12])k.box('sage',[cx,.126,z],[x1-x0-.22,.160,.045]);
 k.box('trim',[cx,2.89,z0+.104],[x1-x0-.23,.06,.052]);
 // Integrated service rail and low-voltage outlets run behind the instrument worktop.
 if(!office){k.box('steel',[cx,1.28,z0+.115],[x1-x0-.34,.196,.051]);
  for(let x=x0+.71;x<x1-.20;x+=1.19){k.box('shell',[x,1.28,z0+.149],[.213,.102,.02]);for(const dx of [-.052,.052])k.box('graphite',[x+dx,1.28,z0+.162],[.038,.037,.009]);}
 }
 // Shallow independent task luminaires and wall panels give the operator a consistent work plane.
 for(let x=x0+1.4;x<x1-.5;x+=2.75){
  k.box('trim',[x,3.58,z0+1.25],[1.87,.069,.196]);k.box('task',[x,3.538,z0+1.25],[1.76,.013,.144]);
  for(const dx of [-.51,.51])k.cylinder('steel',[x+dx,3.72,z0+1.25],.008,.008,.21);
 }
 const side=zone.id==='preform'?1:-1,wallX=side>0?x1:x0;
 for(let i=0;i<3;i++){
  const z=z0+1.89+i*2.55;k.box(office?'timber':'sage',[wallX-side*.115,2.06,z],[.07,1.32,2.11]);
  if(office){for(let j=0;j<11;j++)k.box('wood',[wallX-side*.163,2.06,z-.91+j*.182],[.039,1.25,.066]);}
  else {k.box('glass',[wallX-side*.159,2.08,z],[.015,1.16,1.94]);for(const y of [1.60,1.83,2.06,2.29,2.52])k.box('steel',[wallX-side*.171,y,z],[.024,.025,1.93]);}
 }
 devSurfaces.filter(s=>s.room===zone.id).forEach(s=>worktop(k,s));
 devSeats.filter(s=>s.room===zone.id).forEach(s=>{
  k.box('dark',[s.x,.426,s.z],[.43,.074,.41]);k.box('sage',[s.x,.665,s.z+s.side*.18],[.416,.37,.052],[-s.side*.10,0,0]);
  k.cylinder('steel',[s.x,.246,s.z],.026,.033,.284);for(const a of [-1,1])for(const b of [-1,1]){k.box('graphite',[s.x+a*.10,.108,s.z+b*.09],[.035,.035,.28],[0,a*b*.68,0]);k.oval('dark',[s.x+a*.178,.064,s.z+b*.17],[.031,.030,.027]);}
 });
 if(zone.id==='design'){notebook(k,-7.81,.76,1.02);notebook(k,-7.13,.76,1.39);k.box('teal',[-8.43,.80,1.12],[.23,.075,.31]);}
 if(zone.id==='preform'){for(let i=0;i<4;i++)vial(k,3.49+i*.12,.93,-2.85,i<2);}
 if(zone.id==='formula'){for(let i=0;i<3;i++)vial(k,-7.68+i*.105,.93,-9.92,i===2);}
 if(zone.id==='review'){
  k.box('graphite',[.2,2.28,z0+.162],[5.14,1.43,.107]);k.box('teal',[.2,1.43,z0+.132],[5.36,.054,.074]);notebook(k,-1.19,.76,-30.18);
  k.box('teal',[-1.42,.786,-30.57],[.36,.055,.23]);notebook(k,1.56,.76,-30.43);
 }
}
const sections:Record<DevZone['id'],[number,string,string][]>={design:[[-8.55,'DOSSIER FORMULA','Project brief  /  ELN'],[-6.49,'RISIKO MUTU','QTPP   ·   CQA   ·   CMA   ·   CPP'],[-4.33,'EKSPERIMEN','Factorial   /   center   /   konfirmasi']],preform:[[4.95,'KALORIMETRI','DSC   /   pan sampel dan referensi'],[7.43,'SPEKTROSKOPI','ATR-FTIR   /   sampel dan pembanding'],[9.51,'KOMPATIBILITAS','Preparasi seri komparatif']],formula:[[-8.56,'SEDIAAN SERBUK','Timbang   /   campur   /   bagi'],[-4.46,'PROTOTIPE CETAK','Lebur   /   isi   /   dinginkan']],review:[[.2,'DEVELOPMENT REVIEW','Versi formula   /   lot Pilot   /   hasil LIMS   /   keputusan']]};
export const DevelopmentRoom=memo(function DevelopmentRoom({zone}:{zone:DevZone}){
 const active=useRd(s=>s.area===zone.area),build=useMemo(()=>(k:Kit)=>architecture(zone,k),[zone]);
 const z0=zone.bounds[2],wallZ=z0+.177,review=zone.id==='review';
 return <group name={'D.development.'+zone.id}>
  <Geometry build={build}/>
  <DRoomFitout room={zone.id}/>
    <InteriorPolish room={zone.id}/>
  {sections[zone.id].map(([x,text,sub])=><CanvasSign key={x} text={text} sub={sub} width={review?4.88:zone.id==='formula'?2.96:1.91} height={review?1.23:.41} bg={review?'#274847':'#526c63'} fg="#f3efdd" position={[x,review?2.28:2.51,review?z0+.219:wallZ]}/>)}
  <CanvasSign text={zone.number+'   /   '+zone.name.toUpperCase()} width={review?4.03:3.68} height={.32} position={[(zone.bounds[0]+zone.bounds[1])/2,3.19,wallZ]} bg="#284c4a"/>
  {active&&devInstruments.filter(i=>i.room===zone.id).map(item=><DevelopmentInstrument key={item.id} item={item}/>)}
  <TouchTarget id={'rd-station-'+zone.area} label={'Buka workstation pembelajaran '+zone.name} canActivate={()=>rdWorldActive()&&useRd.getState().area===zone.area} onSelect={()=>useRd.getState().open('station')}>
   <CanvasSign text="Workstation pembelajaran" sub="Buka aktivitas R&D" width={.90} height={.17} position={[review?-2.90:zone.bounds[0]+.78,1.75,wallZ+.026]} bg="#485e5c"/>
  </TouchTarget>
 </group>;
});

