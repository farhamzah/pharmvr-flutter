import type {GalleryRun,MachineCommand} from './galleryEquipment';

type Point=[number,number,number];
type Parameter={label:string;unit:string;min:number;max:number;step:number;initial:number;choices?:readonly string[]};
export type FormulationSettings=readonly [number,number,number];
export type FormulationView='controls'|'parameters'|'guide';

type FormulationProfile={
 number:string;title:string;machine:string;position:Point;yaw:number;objective:string;observe:string;detail:string;
 question:string;options:readonly string[];answer:number;steps:number;params:readonly [Parameter,Parameter,Parameter];
 cases:readonly [string,string];loadLabel:string;preparedLabel:string;guide:readonly {title:string;text:string}[];
};

export const FORMULATION={
 capsule:{
  number:'08',title:'Pengisian Kapsul',machine:'Rotary Capsule Filler',position:[-25.2,0,6.7],yaw:Math.PI/2,
  objective:'Hubungkan pengisian cangkang, massa isi, dan pemilahan kapsul.',
  observe:'Pilih miniatur mesin. Ikuti cangkang dari hopper ke turret, penutupan, dan timbangan sortir.',
  detail:'Cangkang terdiri atas badan dan tutup. Turret memindahkannya melalui posisi pemisahan, pengisian, penutupan, dan pengeluaran. Timbangan memeriksa kapsul yang sudah ditutup.',
  question:'Apa yang dilakukan pada kapsul latihan yang massanya di luar rentang simulasi?',
  options:['Arahkan ke wadah sortir','Campur kembali dengan kapsul yang lolos','Tambahkan ke kemasan'],answer:0,
  steps:9,
  params:[
   {label:'Kecepatan turret',unit:'rpm',min:6,max:18,step:2,initial:12},
   {label:'Takaran isi',unit:'mg',min:150,max:250,step:10,initial:200},
   {label:'Ukuran cangkang',unit:'',min:0,max:2,step:1,initial:1,choices:['00','0','1']},
  ],
  cases:['Serbuk · takaran stabil','Pelet · takaran berubah'],
  loadLabel:'Siapkan cangkang dan bahan',preparedLabel:'Cangkang & bahan siap',
  guide:[
   {title:'Masuk dan pisah',text:'Hopper memasok cangkang tertutup. Di turret, badan dan tutup dipisah agar badan dapat diisi.'},
   {title:'Isi dan tutup',text:'Serbuk atau pelet masuk ke badan kapsul. Badan diangkat kembali ke tutup hingga mengunci.'},
   {title:'Timbang dan sortir',text:'Kapsul melintasi timbangan. Bandingkan massa isi terhadap rentang latihan untuk melihat jalur ke wadah hijau atau merah.'},
   {title:'Coba bandingkan',text:'Jalankan serbuk, lalu pilih pelet dengan takaran berubah. Amati kapsul yang dialihkan. Ubah satu setelan pada setiap percobaan.'},
  ],
 },
 syrup:{
  number:'09',title:'Pencampuran Sirup',machine:'Tangki berjaket · agitator · sirkulasi',position:[-25.2,0,-.8],yaw:Math.PI/2,
  objective:'Amati hubungan pengadukan, suhu, waktu, dan pelarutan.',
  observe:'Isi air murni dan tambahkan bahan larut. Lihat aliran lalu pindahkan sirup ke penampung saat latihan selesai.',
  detail:'Agitator menggerakkan fase cair. Jaket memindahkan panas melalui dinding, dan pompa membantu mensirkulasikan cairan.',
  question:'Apa yang dibandingkan saat mengubah kecepatan pengaduk pada latihan?',
  options:['Waktu dan pola pelarutan','Bentuk cangkang kapsul','Tipe karton'],answer:0,
  steps:10,
  params:[
   {label:'Kecepatan agitator',unit:'rpm',min:50,max:130,step:10,initial:90},
   {label:'Suhu target',unit:'°C',min:25,max:55,step:5,initial:45},
   {label:'Waktu aduk',unit:'detik',min:20,max:60,step:4,initial:36},
  ],
  cases:['Larutan mudah mengalir','Larutan lebih kental'],
  loadLabel:'Tambahkan bahan larut',preparedLabel:'Air murni & bahan siap',
  guide:[
   {title:'Isi tangki',text:'Buka manway. Masukkan air murni, tambahkan bahan contoh, lalu tutup sebelum menyalakan agitator.'},
   {title:'Amati pelarutan',text:'Di tampilan bagian dalam, ikut butiran yang beredar bersama cairan dan makin sedikit saat larut. Perhatikan pembacaan suhu.'},
   {title:'Sirkulasi dan transfer',text:'Aktifkan pompa sirkulasi untuk mengamati jalur kembali ke tangki. Setelah pelarutan latihan tercapai, pindahkan sirup ke penampung.'},
   {title:'Coba bandingkan',text:'Ulangi dengan larutan lebih kental atau kecepatan berbeda. Ubah satu kondisi dan amati berapa banyak butiran yang tersisa.'},
  ],
 },
 vacuum:{
  number:'10',title:'Vacuum Mixer',machine:'Scraper · homogenizer · pompa vakum',position:[-25.2,0,-8.25],yaw:Math.PI/2,
  objective:'Bedakan fungsi scraper, homogenizer, dan pengurangan gelembung dengan vakum.',
  observe:'Buka tampilan tangki. Amati pengaduk penyapu dinding, rotor-stator, dan perubahan gelembung saat vakum aktif.',
  detail:'Scraper menggerakkan massa di dinding. Rotor-stator membantu mendispersikan fase. Tekanan rendah membantu mengurangi udara yang terperangkap.',
  question:'Apa langkah sebelum membuka manway setelah pengadukan dalam vakum?',
  options:['Seimbangkan tekanan terlebih dahulu','Tambah putaran homogenizer','Buka manway saat pompa aktif'],answer:0,
  steps:10,
  params:[
   {label:'Kecepatan scraper',unit:'rpm',min:20,max:60,step:10,initial:40},
   {label:'Homogenizer',unit:'rpm',min:1000,max:3000,step:500,initial:2000},
   {label:'Tekanan target',unit:'kPa abs.',min:25,max:75,step:10,initial:45},
  ],
  cases:['Krim latihan ringan','Gel latihan lebih kental'],
  loadLabel:'Masukkan basis latihan',preparedLabel:'Basis latihan sudah masuk',
  guide:[
   {title:'Scraper dan rotor-stator',text:'Scraper menyapu massa dari dinding. Rotor-stator memberi geser lokal untuk mendispersikan fase.'},
   {title:'Udara dan tekanan',text:'Aktifkan pompa saat manway tertutup. Tekanan absolut yang lebih rendah menunjukkan vakum yang lebih kuat. Amati gelembung berkurang.'},
   {title:'Akhiri dengan vent',text:'Hentikan pengadukan, lalu pilih Seimbangkan tekanan. Manway dapat dibuka setelah tekanan kembali setara dengan udara luar.'},
   {title:'Coba bandingkan',text:'Ulangi satu siklus dengan vakum mati, satu lagi dengan vakum aktif. Bandingkan sisa gelembung dan pertahankan setelan lain.'},
  ],
 },
} satisfies Record<string,FormulationProfile>;

export type FormulationId=keyof typeof FORMULATION;
export const isFormulationId=(id:string):id is FormulationId=>Object.prototype.hasOwnProperty.call(FORMULATION,id);
export const formulationExhibits=(Object.keys(FORMULATION) as FormulationId[]).map(id=>{
 const {number,title,machine,position,yaw,objective,observe,detail,question,options,answer}=FORMULATION[id];
 return {id,number,title,machine,position,yaw,objective,observe,detail,question,options,answer};
});

export type VacuumBatch={pressure:number;air:number;dispersion:number;enabled:boolean};
export type SyrupBatch={water:boolean;dissolved:number;temperature:number;loop:boolean;transferred:boolean};
export type FormulationRun={
 values:FormulationSettings;variant:0|1;view:FormulationView;cutaway:boolean;
 step:number;accepted:number;rejected:number;lastMass?:number;lastRejected?:boolean;liquid?:SyrupBatch;vacuum?:VacuumBatch;
};
type Adjust='form-less-0'|'form-more-0'|'form-less-1'|'form-more-1'|'form-less-2'|'form-more-2';
export type FormulationCommand=Adjust|'form-case-0'|'form-case-1'|'form-controls'|'form-parameters'|'form-guide'|'form-reset'|'form-cutaway'|'form-advance'|'form-water'|'form-loop'|'form-transfer'|'form-vacuum'|'form-vent';

export const formulationPages=[
 {id:'form-controls',value:'controls',label:'Kontrol'},
 {id:'form-parameters',value:'parameters',label:'Parameter'},
 {id:'form-guide',value:'guide',label:'Cara kerja'},
] as const;
export const formulationAdjust=[
 {less:'form-less-0',more:'form-more-0'},{less:'form-less-1',more:'form-more-1'},{less:'form-less-2',more:'form-more-2'},
] as const;
export const formulationCases=['form-case-0','form-case-1'] as const;

export function initialFormulation(id:FormulationId):FormulationRun{
 const [a,b,c]=FORMULATION[id].params;
 return {values:[a.initial,b.initial,c.initial],variant:0,view:'controls',cutaway:false,step:0,accepted:0,rejected:0,
  ...(id==='syrup'?{liquid:{water:false,dissolved:0,temperature:25,loop:false,transferred:false}}:{}),
  ...(id==='vacuum'?{vacuum:{pressure:101,air:100,dispersion:0,enabled:false}}:{}),
 };
}

const capsuleMass=[220,200,180] as const;
export const formulationNumber=(setting:Parameter,value:number)=>setting.choices?.[value]??(setting.unit?value+' '+setting.unit:String(value));
export const syrupTransferTarget=90;
export const capsuleTarget=(run:FormulationRun)=>capsuleMass[run.values[2]]??200;
const powderJitter=[-4,3,1,-3,6,-5,4,1,-2] as const;

export function allowsFormulation(s:GalleryRun,action:MachineCommand){
 if(!isFormulationId(s.id)||!s.formulation)return false;
 const f=s.formulation,profile=FORMULATION[s.id];
 if(formulationPages.some(item=>item.id===action)||action==='form-cutaway')return true;
 const index=formulationAdjust.findIndex(row=>row.less===action||row.more===action);
 if(index>=0){
  const value=f.values[index],parameter=profile.params[index];
  return !s.running&&f.step===0&&(action===formulationAdjust[index].less?value>parameter.min:value<parameter.max);
 }
 if(action==='form-case-0'||action==='form-case-1')return !s.sample&&!s.running&&f.variant!==(action==='form-case-1'?1:0);
 switch(action){
  case 'power':return !s.running;
  case 'guard':case 'form-reset':return !s.running&&(!f.vacuum||(!f.vacuum.enabled&&f.vacuum.pressure>=100));
  case 'form-vacuum':return s.id==='vacuum'&&s.powered&&s.guardClosed&&s.sample;
  case 'form-vent':return Boolean(f.vacuum&&!s.running&&(f.vacuum.enabled||f.vacuum.pressure<100));
  case 'form-water':return s.id==='syrup'&&!s.running&&!s.guardClosed&&f.liquid?.water===false;
  case 'form-loop':return s.id==='syrup'&&s.powered&&s.guardClosed&&Boolean(f.liquid?.water)&&!f.liquid?.transferred;
  case 'form-transfer':return s.id==='syrup'&&s.powered&&s.guardClosed&&!s.running&&f.step===profile.steps
   &&Boolean(f.liquid&&f.liquid.dissolved>=syrupTransferTarget&&!f.liquid.transferred);
  case 'load':return !s.running&&!s.guardClosed&&!s.sample&&f.step===0&&(s.id!=='syrup'||Boolean(f.liquid?.water));
  case 'start':return s.powered&&s.guardClosed&&s.sample&&!s.running&&f.step<profile.steps;
  case 'stop':case 'form-advance':return s.running;
  default:return false;
 }
}

export function updateFormulation(s:GalleryRun,action:MachineCommand):GalleryRun{
 if(!isFormulationId(s.id)||!s.formulation)return s;
 const f=s.formulation,profile=FORMULATION[s.id];
 const page=formulationPages.find(item=>item.id===action);
 if(page)return {...s,formulation:{...f,view:page.value}};
 const index=formulationAdjust.findIndex(row=>row.less===action||row.more===action);
 if(index>=0){
  const values:[number,number,number]=[...f.values];
  const p=profile.params[index],direction=action===formulationAdjust[index].less?-1:1;
  values[index]=Math.max(p.min,Math.min(p.max,values[index]+direction*p.step));
  return {...s,formulation:{...f,values}};
 }
 switch(action){
  case 'form-case-0':case 'form-case-1':return {...s,formulation:{...f,variant:action==='form-case-1'?1:0}};
  case 'form-cutaway':return {...s,formulation:{...f,cutaway:!f.cutaway}};
  case 'power':return {...s,powered:!s.powered,formulation:f.vacuum&&s.powered?{...f,vacuum:{...f.vacuum,enabled:false}}:f};
  case 'guard':return {...s,guardClosed:!s.guardClosed};
  case 'form-vacuum':return f.vacuum?{...s,formulation:{...f,vacuum:{...f.vacuum,enabled:!f.vacuum.enabled}}}:s;
  case 'form-vent':return f.vacuum?{...s,formulation:{...f,vacuum:{...f.vacuum,enabled:false,pressure:101}}}:s;
  case 'form-water':return f.liquid?{...s,formulation:{...f,cutaway:true,liquid:{...f.liquid,water:true}}}:s;
  case 'form-loop':return f.liquid?{...s,formulation:{...f,liquid:{...f.liquid,loop:!f.liquid.loop}}}:s;
  case 'form-transfer':return f.liquid?{...s,formulation:{...f,liquid:{...f.liquid,loop:false,transferred:true}}}:s;
  case 'load':return {...s,sample:true,formulation:{...f,cutaway:true,view:'controls'}};
  case 'start':return {...s,running:true,formulation:{...f,view:'controls'}};
  case 'stop':return {...s,running:false};
  case 'form-reset':return {...s,powered:false,guardClosed:true,running:false,sample:false,
   formulation:{...initialFormulation(s.id),values:f.values,variant:f.variant}};
  case 'form-advance':{
   const step=f.step+1,course=step>profile.steps;
   if(course)return s;
   if(s.id==='syrup'&&f.liquid){
    const [rpm,target,seconds]=f.values,l=f.liquid;
    const temperature=l.temperature+(target-l.temperature)*(.18+seconds*.0031);
    const heat=.76+(temperature-25)*.015;
    const gain=11.9*(rpm/90)*(seconds/36)*heat*(f.variant?.77:1)*(l.loop?1.23:1);
    return {...s,running:step<profile.steps,formulation:{...f,step,liquid:{...l,temperature,dissolved:Math.min(100,l.dissolved+gain)}}};
   }
   if(s.id==='vacuum'&&f.vacuum){
    const previous=f.vacuum,[scraper,homogenizer,target]=f.values;
    const pressure=previous.enabled?target+(previous.pressure-target)*.66:previous.pressure;
    const draw=(101-pressure)/76;
    const air=Math.max(3,previous.air*(1-(.013+draw*.32)*(f.variant?.79:1)));
    const gain=(5.75+homogenizer/490+scraper/19)*(f.variant?.74:1);
    const dispersion=Math.min(100,previous.dispersion+gain);
    return {...s,running:step<profile.steps,formulation:{...f,step,vacuum:{...previous,pressure,air,dispersion}}};
   }
   // Once the rotating pockets fill the six stations, capsules reach the scale.
   if(step<4)return {...s,formulation:{...f,step}};
   const sample=step-4;
   const lastMass=f.values[1]+powderJitter[sample%powderJitter.length]-(f.variant&&sample%3===2?42:0);
   const lastRejected=Math.abs(lastMass-capsuleTarget(f))>18;
   return {...s,running:step<profile.steps,formulation:{...f,step,lastMass,lastRejected,
    accepted:f.accepted+(lastRejected?0:1),rejected:f.rejected+(lastRejected?1:0)}};
  }
  default:return s;
 }
}

export function formulationControls(s:GalleryRun):{id:MachineCommand;label:string}[]{
 if(!isFormulationId(s.id)||!s.formulation)return [];
 const {loadLabel}=FORMULATION[s.id];
 return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'guard',label:(s.id==='syrup'||s.id==='vacuum')?(s.guardClosed?'Buka manway':'Tutup manway'):(s.guardClosed?'Buka pelindung':'Tutup pelindung')},
  ...(s.id==='syrup'?[{id:'form-water',label:'Isi air murni'} as const]:[]),
  {id:'load',label:loadLabel},
  {id:'start',label:s.formulation.step?'Lanjutkan mesin':'Mulai mesin'},
  {id:'stop',label:'Hentikan mesin'},
  ...(s.id==='syrup'?[
   {id:'form-loop' as const,label:s.formulation.liquid?.loop?'Matikan sirkulasi':'Nyalakan sirkulasi'},
   {id:'form-transfer' as const,label:'Pindahkan ke penampung'},
  ]:[]),
  ...(s.id==='vacuum'?[
   {id:'form-vacuum' as const,label:s.formulation.vacuum?.enabled?'Matikan pompa vakum':'Aktifkan pompa vakum'},
   {id:'form-vent' as const,label:'Seimbangkan tekanan'},
  ]:[]),
  {id:'form-cutaway',label:s.formulation.cutaway?'Lihat bodi mesin':'Lihat mekanisme'},
  {id:'form-reset',label:'Ulangi latihan'},
 ];
}

export function formulationSettings(s:GalleryRun):{id:MachineCommand;label:string}[]{
 if(!isFormulationId(s.id)||!s.formulation)return [];
 const profile=FORMULATION[s.id],values=s.formulation.values;
 return [
  ...profile.params.flatMap((p,i)=>[
   {id:formulationAdjust[i].less,label:p.label+' − ('+formulationNumber(p,values[i])+')'},
   {id:formulationAdjust[i].more,label:p.label+' + ('+formulationNumber(p,values[i])+')'},
  ]),
  ...profile.cases.map((label,i)=>({id:formulationCases[i],label})),
 ];
}

export function formulationStatus(s:GalleryRun){
 if(!s.formulation||!isFormulationId(s.id))return '';
 if(s.running)return 'Mesin berjalan';
 if(s.formulation.liquid?.transferred)return 'Sirup dipindahkan';
 if(s.formulation.step>=FORMULATION[s.id].steps){
  if(s.formulation.liquid)return s.formulation.liquid.dissolved>=syrupTransferTarget?'Siap dipindahkan':'Pelarutan belum merata';
  return 'Siklus selesai';
 }
 if(s.formulation.step>0)return 'Mesin berhenti';
 if(!s.powered)return 'Daya mati';
 if(!s.sample){
  if(s.formulation.vacuum)return s.guardClosed?'Buka manway untuk mengisi bahan':'Masukkan basis latihan';
  if(s.formulation.liquid)return s.guardClosed?'Buka manway untuk mengisi bahan':s.formulation.liquid.water?'Tambahkan bahan larut':'Isi air murni';
  return s.guardClosed?'Buka pelindung untuk menyiapkan bahan':'Siapkan bahan latihan';
 }
 if(!s.guardClosed)return s.formulation.liquid||s.formulation.vacuum?'Tutup manway sebelum mulai':'Tutup pelindung sebelum mulai';
 return 'Siap dijalankan';
}

export function formulationOperator(id:FormulationId){
 const [x,,z]=FORMULATION[id].position;
 return {x:x+2.65,z};
}

export function formulationFocusPose(id:FormulationId,narrow:boolean,landscape:boolean){
 const [x,,z]=FORMULATION[id].position;
 const offset=narrow?4.22:4.00;
 const pos:[number,number,number]=[x+offset,1.69,z-.30];
 return {position:pos,yaw:Math.atan2(offset,-.30)-(narrow?.053:landscape?.29:.255),
  pitch:Math.atan2(-.26,offset)-(narrow?.218:0)};
}
