import type { Area } from '../rd-complex-r01/layout';

export type CandidateId='analytical_sieve'|'roller_compactor'|'powder_flow'|'bulk_tap_density'|'moisture_loss'|'sugar_pan';
export type Point=[number,number,number];
type Setting={id:string;label:string;unit:string;initial:number;min:number;max:number};
type Station={area:Area;at:Point;label:string;load:string;action:string;settings:Setting[]};
const field=(id:string,label:string,unit:string,initial:number,min:number,max:number):Setting=>({id,label,unit,initial,min,max});
export const candidates:Record<CandidateId,Station>={
  analytical_sieve:{area:'testing',at:[3.5,0,-12.3],label:'Pengayak analitik',load:'Timbang dan muat contoh',action:'Mulai pengayakan',settings:[
    field('initial_mass_g','Massa contoh','g',48,10,100),field('amplitude_mm','Amplitudo','mm',1.2,.2,2.6),field('aperture_um','Bukaan ayakan','µm',500,200,850),field('duration_s','Waktu','s',8,3,22)]},
  roller_compactor:{area:'pilot',at:[-23.4,0,-25.9],label:'Roller compactor',load:'Muat hopper',action:'Mulai pemadatan',settings:[
    field('feed_screw_rpm','Putaran ulir','rpm',15,4,30),field('roll_speed_rpm','Putaran rol','rpm',8,2,20),field('roll_gap_mm','Celah rol','mm',2,1,5),field('roll_force_kn','Gaya rol','kN',3,1,8),
    field('initial_mass_g','Massa dalam hopper','g',60,15,100)]},
  powder_flow:{area:'testing',at:[5.5,0,-12.3],label:'Penguji aliran serbuk',load:'Muat corong',action:'Buka shutter dan catat waktu',settings:[
    field('outlet_mm','Diameter orifis','mm',12,5,23),field('sample_mass_g','Massa contoh','g',50,10,95)]},
  bulk_tap_density:{area:'testing',at:[7.5,0,-12.3],label:'Penguji densitas curah dan ketuk',load:'Isi silinder',action:'Rekam curah dan mulai ketukan',settings:[
    field('sample_mass_g','Massa contoh','g',40,10,80),field('tap_count','Target ketukan','ketukan',20,5,40),field('tap_rate_per_min','Laju ketukan','per menit',120,50,180),field('stroke_height_mm','Langkah vertikal','mm',4,2,6)]},
  moisture_loss:{area:'testing',at:[9.5,0,-12.3],label:'Penganalisis susut pengeringan',load:'Tara pan dan timbang',action:'Mulai pemanasan',settings:[
    field('initial_mass_g','Massa awal','g',5,2,8),field('drying_temp_c','Setelan pemanas','°C',68,40,90)]},
  sugar_pan:{area:'pilot',at:[-16.8,0,-26.35],label:'Pan salut gula',load:'Muat inti model',action:'Mulai penyalutan',settings:[
    field('pan_speed_rpm','Putaran pan','rpm',12,3,20),field('syrup_flow_ml_min','Laju sirup','mL/min',10,0,24),field('inlet_temp_c','Udara masuk','°C',39,28,52)]},
};
export const stationIds=Object.keys(candidates) as CandidateId[];
export type Method='orifice'|'repose';
export type Phase='empty'|'prepared'|'loaded'|'ready'|'running'|'paused'|'inspection'|'complete';
export type Run={values:Record<string,number>;elapsed:number;cycleTime:number;phase:Phase;method:Method;stage:number;outcomes:number[]};
export type Operation='tare'|'load'|'secure'|'start'|'pause'|'inspect';
type Reading=[label:string,value:number|string|null,unit:string];

export const preparation:Record<CandidateId,{load:string;secure:string;status:string}>={
  analytical_sieve:{load:'Timbang dan muat contoh',secure:'Kunci klem tutup',status:'Susun ayakan kasar, ayakan halus, lalu pan penerima.'},
  roller_compactor:{load:'Muat hopper',secure:'Tutup pelindung rol',status:'Pasang penampung dan periksa jalur ulir, nip, serta mill.'},
  powder_flow:{load:'Muat corong',secure:'Posisikan penerima',status:'Gunakan wadah untuk aliran orifis atau tatakan datar untuk sudut diam.'},
  bulk_tap_density:{load:'Isi silinder',secure:'Catat volume curah dan kunci silinder',status:'Catat volume sebelum satu ketukan pun berjalan.'},
  moisture_loss:{load:'Letakkan contoh dan catat massa awal',secure:'Tutup penutup pemanas',status:'Tara pan kosong, timbang contoh, lalu tutup ruang pemanas.'},
  sugar_pan:{load:'Muat inti model',secure:'Tutup pelindung pan',status:'Periksa hasil setiap tahap sebelum membuka tahap berikutnya.'},
};

export const sugarStages=[
  {label:'Penyegelan',action:'Aplikasikan lapisan segel',seconds:3,dry:2.5,gain:.20,color:'#d9c596'},
  {label:'Pelapisan pembentuk',action:'Aplikasikan lapisan pembentuk',seconds:4,dry:3,gain:.61,color:'#e8d5aa'},
  {label:'Perataan',action:'Ratakan permukaan',seconds:3,dry:2.5,gain:.34,color:'#e0bc94'},
  {label:'Pewarnaan',action:'Aplikasikan warna',seconds:3,dry:3,gain:.31,color:'#bb8464'},
  {label:'Pemolesan',action:'Putar untuk pemolesan',seconds:4,dry:0,gain:0,color:'#b07152'},
] as const;

export const phaseLabels:Record<Phase,string>={
  empty:'Belum disiapkan',prepared:'Pan ditara',loaded:'Contoh dimuat',ready:'Siap',
  running:'Berjalan',paused:'Dijeda',inspection:'Menunggu pemeriksaan',complete:'Selesai',
};
export const newRun=(id:CandidateId):Run=>({
  values:Object.fromEntries(candidates[id].settings.map(item=>[item.id,item.initial])),
  elapsed:0,cycleTime:0,phase:'empty',method:'orifice',stage:0,outcomes:[],
});

export const round=(value:number,digits=2)=>Number(value.toFixed(digits));
const clamp=(value:number)=>Math.max(0,Math.min(1,value));
const rollFeedRate=(v:Run['values'])=>v.feed_screw_rpm*.32;
const powderRate=(v:Run['values'],method:Method)=>method==='repose'?8:v.outlet_mm<=7?0:v.outlet_mm*.57;
const moistureWindow=2;
const moistureThreshold=.0015;
const sugarDryTime=(run:Run)=>{
  const base=sugarStages[run.stage].dry;
  return base*(1+run.values.syrup_flow_ml_min/36)*(39/run.values.inlet_temp_c);
};
export function duration(id:CandidateId,run:Run) {
  const v=run.values;
  switch(id) {
    case 'analytical_sieve':return v.duration_s;
    case 'roller_compactor':return v.initial_mass_g/rollFeedRate(v)+4;
    case 'powder_flow':{
      const rate=powderRate(v,run.method);
      return rate?v.sample_mass_g/rate:6;
    }
    case 'bulk_tap_density':return 60*v.tap_count/v.tap_rate_per_min;
    case 'moisture_loss':return 85;
    case 'sugar_pan':return sugarStages[run.stage].seconds+sugarDryTime(run);
  }
}

const editable=(run:Run)=>['empty','prepared','loaded','ready'].includes(run.phase);
export function editParameter(id:CandidateId,run:Run,key:string,value:number):Run {
  const setting=candidates[id].settings.find(item=>item.id===key);
  if(!setting||!editable(run)||!Number.isFinite(value))return run;
  if(['sample_mass_g','initial_mass_g'].includes(key)&&['loaded','ready'].includes(run.phase))return run;
  if(id==='bulk_tap_density'&&key==='tap_count'&&!Number.isInteger(value))return run;
  return {...run,values:{...run.values,[key]:value}};
}
export function operatingHint(id:CandidateId,run:Run):string|null {
  if(candidates[id].settings.some(item=>run.values[item.id]<item.min||run.values[item.id]>item.max))return 'Gunakan rentang yang tersedia dalam latihan ini.';
  if(id==='sugar_pan'&&run.stage<sugarStages.length-1&&run.values.syrup_flow_ml_min===0)return 'Aliran sirup masih nol. Hidupkan umpan untuk tahap aplikasi.';
  return null;
}

export function operate(id:CandidateId,run:Run,action:Operation):Run {
  if(action==='tare'&&id==='moisture_loss'&&run.phase==='empty')return {...run,phase:'prepared'};
  if(action==='load'&&run.phase===(id==='moisture_loss'?'prepared':'empty')&&
    !candidates[id].settings.some(item=>run.values[item.id]<item.min||run.values[item.id]>item.max))return {...run,phase:'loaded'};
  if(action==='secure'&&run.phase==='loaded')return {...run,phase:'ready'};
  if(action==='start'&&run.phase==='ready'&&!operatingHint(id,run))return {...run,phase:'running'};
  if(action==='pause'&&run.phase==='running')return {...run,phase:'paused'};
  if(action==='pause'&&run.phase==='paused')return {...run,phase:'running'};
  if(action==='inspect'&&id==='sugar_pan'&&run.phase==='inspection'){
    const outcomes=[...run.outcomes,sugarReading(run).gain];
    if(run.stage===sugarStages.length-1)return {...run,phase:'complete',outcomes};
    return {...run,phase:'ready',stage:run.stage+1,cycleTime:0,outcomes};
  }
  return run;
}

export function sieveReading(run:Run) {
  const v=run.values;
  const start=Math.round(v.initial_mass_g*100);
  const fine=Math.round(start*clamp(v.aperture_um/2400)*clamp(run.cycleTime/v.duration_s));
  const middle=Math.round(start*clamp(v.aperture_um/1800+v.amplitude_mm*.045)*clamp(run.cycleTime/v.duration_s));
  return {coarse:(start-fine-middle)/100,middle:middle/100,fine:fine/100,loss:0,lowerAperture:Math.round(v.aperture_um*.56)};
}
export function rollReading(run:Run) {
  const v=run.values;
  const fedAt=(time:number)=>Math.min(Math.round(v.initial_mass_g*100),Math.round(Math.max(0,time)*rollFeedRate(v)*100))/100;
  const fed=fedAt(run.cycleTime);
  const compacted=fedAt(run.cycleTime-1.2);
  const milled=fedAt(run.cycleTime-4);
  return {hopper:round(v.initial_mass_g-fed),screw:round(fed-compacted),ribbon:round(compacted-milled),
    compacted,milled,balance:round(v.initial_mass_g-fed+(fed-compacted)+(compacted-milled)+milled),
    compression:round(v.roll_force_kn/(v.roll_gap_mm+v.roll_speed_rpm/8))};
}
export function powderReading(run:Run) {
  const v=run.values;
  const rate=powderRate(v,run.method);
  const collected=Math.min(v.sample_mass_g,run.cycleTime*rate);
  const fraction=clamp(collected/v.sample_mass_g);
  const radius=24*Math.cbrt(fraction);
  const height=radius*(.58+v.sample_mass_g*.0034);
  return {collected,rate:run.cycleTime>0&&rate>0?collected/run.cycleTime:null,
    noFlow:run.method==='orifice'&&run.cycleTime>0&&rate===0,
    radius,height,angle:radius>0&&run.phase==='complete'?Math.atan2(height,radius)*180/Math.PI:null};
}
export function densityReading(run:Run) {
  const v=run.values;
  const count=Math.min(v.tap_count,Math.floor(run.cycleTime*v.tap_rate_per_min/60+1e-8));
  const bulk=v.sample_mass_g*2;
  const tapped=bulk*(1-.24*(1-Math.exp(-count*v.stroke_height_mm/42)));
  return {count,bulk,tapped,bulkDensity:v.sample_mass_g/bulk,tapDensity:v.sample_mass_g/tapped,
    carr:(bulk-tapped)/bulk*100,hausner:bulk/tapped};
}
function moistureMass(v:Run['values'],time:number) {
  return v.initial_mass_g*(1-.065*(1-Math.exp(-Math.max(time-2,0)*v.drying_temp_c/650)));
}
export function moistureReading(run:Run) {
  const v=run.values,t=run.cycleTime;
  const temperature=24+(v.drying_temp_c-24)*(1-Math.exp(-t*.31));
  const mass=moistureMass(v,t);
  const lastWindow=t>=moistureWindow?moistureMass(v,t-moistureWindow)-mass:null;
  const previousWindow=t>=2*moistureWindow?moistureMass(v,t-2*moistureWindow)-moistureMass(v,t-moistureWindow):null;
  const stable=t>=6&&lastWindow!==null&&previousWindow!==null&&Math.max(lastWindow,previousWindow)<=moistureThreshold;
  return {temperature,mass,loss:(v.initial_mass_g-mass)/v.initial_mass_g*100,lastWindow,stable};
}
export function moistureTrend(run:Run) {
  return Array.from({length:Math.floor(run.cycleTime/moistureWindow)+1},(_,index)=>{
    const t=index*moistureWindow;
    return {t,mass:moistureMass(run.values,t),temperature:24+(run.values.drying_temp_c-24)*(1-Math.exp(-t*.31))};
  });
}
export function sugarReading(run:Run) {
  const step=sugarStages[run.stage];
  const spray=step.gain>0?clamp(run.cycleTime/step.seconds):0;
  const loss=step.dry?clamp((run.cycleTime-step.seconds)/sugarDryTime(run)):0;
  const gain=round(step.gain*run.values.syrup_flow_ml_min*spray,2);
  const prior=run.outcomes.slice(0,run.stage).reduce((sum,value)=>sum+value,0);
  return {step,gain,total:round(prior+gain),wet:round(gain*(1-loss)*.36),spray,
    air:round(run.values.inlet_temp_c-(gain>0?(1-loss)*3:0)),
    operation:step.gain===0?'Pemolesan':run.cycleTime<step.seconds?'Aplikasi sirup':'Pengeringan'};
}
export function advanceRun(id:CandidateId,run:Run,seconds:number):Run {
  if(run.phase!=='running'||seconds<=0)return run;
  const limit=duration(id,run);
  const nextTime=Math.min(limit,round(run.cycleTime+seconds,6));
  const next={...run,cycleTime:nextTime,elapsed:round(run.elapsed+nextTime-run.cycleTime,6)};
  if(id==='moisture_loss'&&moistureReading(next).stable)return {...next,phase:'complete'};
  if(nextTime<limit-1e-6)return next;
  return {...next,phase:id==='sugar_pan'?'inspection':'complete'};
}

export function report(id:CandidateId,run:Run):Reading[] {
  const loaded=!['empty','prepared'].includes(run.phase);
  if(!loaded)return [];
  const v=run.values;
  switch(id){
    case 'analytical_sieve':{
      const row=sieveReading(run);
      return [['Massa masuk',v.initial_mass_g,'g'],['Tertahan di ayakan '+v.aperture_um+' µm',row.coarse,'g'],
        ['Fraksi '+row.lowerAperture+'–'+v.aperture_um+' µm',row.middle,'g'],['Lolos ke pan',row.fine,'g'],
        ['Selisih neraca massa',row.loss,'g']];
    }
    case 'roller_compactor':{
      const row=rollReading(run);
      return [['Hopper',row.hopper,'g'],['Dalam ulir',row.screw,'g'],['Pita di jalur',row.ribbon,'g'],
        ['Pita yang telah terbentuk',row.compacted,'g'],['Granul terkumpul',row.milled,'g'],['Total neraca massa',row.balance,'g'],
        ['Indeks mekanik sintetis',row.compacted>0?row.compression:null,'']];
    }
    case 'powder_flow':{
      const row=powderReading(run);
      if(run.method==='repose')return [['Massa pada tatakan',round(row.collected),'g'],
        ['Tinggi timbunan',row.height>0?round(row.height):null,'mm'],['Jari-jari timbunan',row.radius>0?round(row.radius):null,'mm'],
        ['Sudut diam',row.angle===null?null:round(row.angle),'°']];
      return [['Massa terkumpul',round(row.collected),'g'],['Waktu',run.cycleTime>0?round(run.cycleTime):null,'s'],
        ['Laju terukur',row.rate===null?null:round(row.rate),'g/s']];
    }
    case 'bulk_tap_density':{
      const row=densityReading(run);
      const complete=run.phase==='complete';
      return [['Volume curah',round(row.bulk),'mL'],['Densitas curah',round(row.bulkDensity,3),'g/mL'],
        ['Volume teramati setelah ketukan',row.count?round(row.tapped):null,'mL'],['Ketukan',row.count,''],
        ['Densitas ketuk',complete?round(row.tapDensity,3):null,'g/mL'],
        ['Indeks Carr',complete?round(row.carr):null,'%'],['Rasio Hausner',complete?round(row.hausner,3):null,'']];
    }
    case 'moisture_loss':{
      const row=moistureReading(run);
      return [['Massa awal',v.initial_mass_g,'g'],['Suhu ruang pemanas model',round(row.temperature,1),'°C'],
        ['Massa teramati',round(row.mass,3),'g'],['Susut pengeringan (LOD)',row.stable?round(row.loss):null,'%'],
        ['Status titik akhir',row.stable?'Laju perubahan stabil':run.phase==='complete'?'Batas simulasi tercapai':'Belum stabil','']];
    }
    case 'sugar_pan':{
      const row=sugarReading(run);
      return [['Tahap',row.step.label,''],['Kenaikan massa kering model',row.total,'%'],
        ['Lapisan basah tersisa (indeks)',row.wet,''],['Udara keluar model',row.air,'°C'],
        ['Tahap diperiksa',run.outcomes.length,'']];
    }
  }
}
