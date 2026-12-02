import {InteriorPolish} from './InteriorPolish';
import {memo} from 'react';
import {Blocks,CanvasSign,type Block} from '../../components/lobby/AtriumPrimitives';
import {labBenches,labScreens,labStorage,labZones} from './analyticalPlan';
import {ServiceFittings,type Fitting} from './ServiceFittings';
import {dark,skin,trim} from './PilotMetal';

const b=(x:number,y:number,z:number,w:number,h:number,d:number):Block=>({p:[x,y,z],s:[w,h,d]});
const tops:Block[]=[],frames:Block[]=[],faces:Block[]=[],utility:Block[]=[],trimmed:Block[]=[],darkened:Block[]=[],warm:Block[]=[],lights:Block[]=[],glassFrames:Block[]=[];
const pipes:Fitting[]=[],jars:Fitting[]=[],lids:Fitting[]=[];
const add=(list:Block[],x:number,y:number,z:number,w:number,h:number,d:number)=>list.push(b(x,y,z,w,h,d));
for(const bench of labBenches){
  const {x,z,w,d,kind}=bench,s=bench.side==='north'?-1:1,front=z+s*(d/2-.09);
  add(tops,x,.910,z,w,.060,d); // All instrument roots sit on the finished +0.940 m work surface.
  if(kind==='isolated'){
    add(frames,x,.470,z,w-.21,.77,d-.20);
    add(darkened,x,.856,z,w-.11,.04,d-.08);
    for(const dx of [-1,1])for(const dz of [-1,1])add(darkened,x+dx*(w/2-.19),.088,z+dz*(d/2-.20),.14,.12,.14);
  }else if(kind==='desk'){
    for(const dx of [-1,1])for(const dz of [-1,1])add(frames,x+dx*(w/2-.12),.47,z+dz*.38,.062,.83,.062);
    add(warm,x,.57,z-s*.29,w-.19,.40,.056);
    add(faces,x+.96,.46,z-.03,.62,.67,.63);
  }else{
    const bays=Math.max(1,Math.ceil(w/.94)),span=(w-.12)/bays;
    add(darkened,x,.117,z,w-.16,.18,d-.18);
    add(frames,x,.525,z,w-.10,.68,d-.12);
    for(let i=0;i<bays;i++){
      const cx=x-w/2+.06+(i+.5)*span;
      const drawers=i%3===1&&kind!=='wet';
      for(const cy of drawers?[.383,.678]:[.528]){
        add(faces,cx,cy,front+s*.054,span-.024,drawers?.278:.57,.047);
        add(trimmed,cx,drawers?cy+.070:.719,front+s*.088,.173,.014,.029);
      }
    }
  }
  const back=z-s*(d*.5+.14);
  if(!['research-lims','balance'].includes(bench.id)){
    add(utility,x,1.15,back,w-.06,.16,.067);
    const cx=x+w*.34;
    add(faces,cx,1.15,back+s*.039,.20,.111,.018);
    for(const offset of [-.055,.055])add(darkened,cx+offset,1.15,back+s*.051,.035,.045,.007);
  }
}
// Raised coved skirting, material breaks and dimmed observation glazing give the extension its own envelope.
for(const z of [-13.89,-4.11]){add(utility,14,.12,z,23.6,.19,.044);add(trimmed,14,3.50,z,23.6,.057,.069);}
for(const x of [4.9,9.7,14.5,19.3,24.1]){
  for(const z of [-11.86,-6.25]){
    add(frames,x,3.755,z,3.32,.083,.44);add(lights,x,3.701,z,3.17,.027,.34);
    for(const off of [-1.25,1.25])add(trimmed,x+off,3.848,z,.035,.118,.035);
  }
  add(frames,x,3.861,-9.17,.058,.055,9.57);
}
for(const x of [3.5,8.0,12.4,16.9,21.3,25.2]){
  add(frames,x,3.86,-9.25,.78,.055,.32);
  for(let i=0;i<8;i++)add(darkened,x-.30+i*.087,3.827,-9.25,.025,.009,.218);
}
for(const x of [4.4,7.9,11.4,14.9,18.4,21.9,25.3])add(trimmed,x,.033,-9.01,.012,.001,9.58);
for(const z of [-11.6,-8.2,-5.4]){
  add(utility,25.88,2.36,z,.08,1.25,2.37);add(frames,25.815,1.675,z,.16,.070,2.49);
  for(let i=0;i<7;i++)add(glassFrames,25.813,1.87+i*.149,z,.032,.032,2.28);
}
for(const p of labScreens){
  add(utility,p.x,.297,p.z,p.w,.54,p.d);
  add(trimmed,p.x,2.42,p.z,p.w,.048,p.d);
  for(const k of [-1,1])add(frames,p.x,1.48,p.z+k*(p.d/2-.026),.062,1.88,.053);
  add(glassFrames,p.x,1.37,p.z,p.w,.038,p.d);
}
// Intake holds and issued material have separate labeled drawers; storage is outside the main walking aisle.
for(const [key,h] of [['retain',1.93],['consumables',1.72]] as const){
  const o=labStorage[key];add(frames,o.x,h*.51,o.z,o.w,h,o.d);
  for(let i=0;i<4;i++){const cy=.27+i*(h/4-.03);add(faces,o.x,cy,o.z-o.d/2-.013,o.w-.053,h/4-.055,.036);add(trimmed,o.x+.13,cy+.07,o.z-o.d/2-.041,.131,.018,.024);}
}
const cart=labStorage.cart;
for(const y of [.20,.72])add(frames,cart.x,y,cart.z,cart.w,.044,cart.d);
for(const dx of [-.23,.23])for(const dz of [-.33,.33]){
  add(trimmed,cart.x+dx,.48,cart.z+dz,.034,.58,.034);
  lids.push({at:[cart.x+dx,.099,cart.z+dz],radius:.056,length:.052,axis:'x'});
}
add(faces,cart.x,.855,cart.z,.39,.23,.47);add(warm,cart.x,.985,cart.z,.405,.033,.48);
const sink=labStorage.sink;
add(faces,sink.x,.49,sink.z,sink.w-.08,.78,sink.d-.04);
for(const dx of [-.52,.52])add(tops,sink.x+dx,.92,sink.z,.39,.046,sink.d);
for(const dz of [-.39,.39])add(tops,sink.x,.92,sink.z+dz,.66,.046,.19);
add(darkened,sink.x,.800,sink.z,.65,.035,.57);
for(const dx of [-.33,.33])add(frames,sink.x+dx,.854,sink.z,.025,.12,.60);
for(const dz of [-.29,.29])add(frames,sink.x,.854,sink.z+dz,.65,.12,.024);
pipes.push({at:[sink.x-.39,1.124,sink.z-.37],radius:.023,length:.39},{at:[sink.x-.39,1.314,sink.z-.23],radius:.024,length:.29,axis:'z'},{at:[sink.x-.39,1.261,sink.z-.09],radius:.023,length:.116});
const waste=labStorage.waste;
add(frames,waste.x,.44,waste.z,waste.w,.79,waste.d);add(darkened,waste.x,.854,waste.z,waste.w+.02,.06,waste.d+.02);
add(warm,waste.x,.895,waste.z,.266,.027,.38);
// Segregated supply and extraction trunk along the instrument wall. No modeled HVAC performance.
for(const x of [20.46,22.95,25.25])pipes.push({at:[x,2.90,-4.36],radius:.047,length:1.17});
pipes.push({at:[22.84,3.49,-4.36],radius:.069,length:5.18,axis:'x'});
for(const x of [20.33,22.44,24.77])add(frames,x,3.48,-4.32,.079,.20,.159);
for(const x of [4.04,4.32,4.60]){
 jars.push({at:[x,1.048,-5.00],radius:.073,length:.197});lids.push({at:[x,1.160,-5.0],radius:.076,length:.036});
}
// Method-development consumables sit at the bench ends, clear of each instrument envelope.
for(const x of [11.50,11.65,11.8]){
 pipes.push({at:[x,1.115,-5.26],radius:.015,length:.222});
 lids.push({at:[x,1.257,-5.26],radius:.022,length:.061});
}
add(utility,11.65,.962,-5.26,.47,.040,.19);add(frames,11.65,1.097,-5.26,.43,.023,.085);
for(const x of [24.90,25.06]){jars.push({at:[x,1.032,-13.10],radius:.043,length:.163});lids.push({at:[x,1.124,-13.10],radius:.046,length:.023});}
for(const [x,z] of [[5.78,-5.15],[16.0,-5.23],[18.90,-12.58]]){
 add(warm,x,.948,z,.32,.013,.235);add(faces,x,.958,z,.302,.008,.218);
 add(trimmed,x,.965,z,.004,.003,.208);
 for(let i=0;i<5;i++){add(trimmed,x-.076,.963,z-.066+i*.031,.105,.002,.004);add(trimmed,x+.073,.963,z-.066+i*.031,.100,.002,.004);}
}
const subtitles:Record<string,string>={
  intake:'IDENTITAS  ·  KONDISI  ·  ALOKASI',prep:'PENIMBANGAN  /  STANDAR & ALIKUOT',
  powder:'ALIR  /  TAP  /  AYAKAN',physical:'DIMENSI  /  GAYA PECAH  /  FRIABILITAS',dissolution:'MEDIA  ·  SUHU  ·  SAMPLING',
  analytical:'METODE  /  STANDAR  /  RESPONS',review:'DATA MENTAH  /  PERBANDINGAN FORMULA',
};
export const AnalyticalRoom=memo(function AnalyticalRoom(){
  return <group name="R03C.AnalyticalDevelopmentFacility">
    <InteriorPolish room="testing"/>
    <Blocks items={[b(14,.009,-9,23.84,.04,9.84)]} color="#c7c9bd" roughness={.55}/>
    <Blocks items={[b(18.50,3.96,-9,15,.13,10)]} color="#d9ddd5" roughness={.78}/>
    <Blocks items={tops} color="#596c70" metalness={.19} roughness={.35}/>
    <Blocks items={frames} color="#aebcbb" metalness={.37} roughness={.46}/>
    <Blocks items={faces} color="#d9ded5" metalness={.24} roughness={.48}/>
    <Blocks items={trimmed} color="#7e928e" metalness={.45} roughness={.43}/>
    <Blocks items={utility} color="#708b88" roughness={.59}/>
    <Blocks items={darkened} color="#465755" roughness={.60}/>
    <Blocks items={warm} color="#ac8c62" roughness={.61}/>
    <Blocks items={glassFrames} color="#859a96" metalness={.33} roughness={.47}/>
    <Blocks items={lights} color="#fff9dd" roughness={.36}/>
    <ServiceFittings items={pipes} material={trim}/><ServiceFittings items={jars} material={skin}/><ServiceFittings items={lids} material={dark}/>
    {labScreens.map(p=><mesh key={p.x} position={[p.x,1.50,p.z]}><boxGeometry args={[.018,1.84,p.d-.089]}/><meshStandardMaterial color="#87a6a1" transparent opacity={.17} depthWrite={false} roughness={.31}/></mesh>)}
    {labZones.map(z=><CanvasSign key={z.id} text={z.name.toUpperCase()} sub={subtitles[z.id]} width={z.id==='powder'?3.54:3.18} height={.42} bg="#28494a" fg="#f3f0de" position={[z.sign[0],2.63,z.sign[1]]} rotation={[0,z.north?Math.PI:0,0]}/>)}
    <CanvasSign text="05  /  ANALYTICAL DEVELOPMENT" sub="FORMULATION DEVELOPMENT CENTER" width={3.02} height={.38} position={[25.78,3.20,-9.07]} rotation={[0,-Math.PI/2,0]} bg="#30484c" fg="#f1ead2"/>
    <CanvasSign text="SAMPEL TERTAHAN" sub="Periksa identitas" position={[3.12,1.48,-5.44]} rotation={[0,Math.PI,0]} width={.57} height={.16} bg="#845637"/>
    <CanvasSign text="STOK ANALITIK" position={[6.97,1.43,-5.392]} rotation={[0,Math.PI,0]} width={.46} height={.12} bg="#436463"/>
    <CanvasSign text="LIMBAH ANALITIK" sub="Pisahkan sesuai metode" position={[25.095,.54,-8.95]} rotation={[0,-Math.PI/2,0]} width={.62} height={.17} bg="#895e3f"/>
    <CanvasSign text="PENCUCIAN ALAT" position={[3.90,1.49,-13.33]} width={1.10} height={.17} bg="#617771"/>
  </group>;
});
