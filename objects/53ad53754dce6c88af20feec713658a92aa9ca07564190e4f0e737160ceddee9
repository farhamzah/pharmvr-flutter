import {EXHIBITS} from './content';
import type {GalleryRun,MachineCommand} from './galleryEquipment';

export const granulationKinds=['hsg','wet','fbd','dry'] as const;
export type GranulationKind=typeof granulationKinds[number];
type Point=[number,number,number];
type Setting={label:string;unit:string;initial:number;min:number;max:number;step:number;effect:string};
type Part={label:string;position:Point;use:string;model:string};
type Profile={title:string;short:string;purpose:string;feed:string;output:string;load:string;collect:string;
 scale:number;center:number;look:string;settings:[Setting,Setting,Setting];parts:Part[]};
export const granulationProfiles:Record<GranulationKind,Profile>={
 hsg:{title:'High Shear Granulator',short:'HSG',purpose:'Mencampur serbuk premiks dan menambahkan pengikat hingga terbentuk massa granul basah.',
  feed:'Serbuk premiks',output:'Massa granul basah',load:'Masukkan serbuk premiks',collect:'Keluarkan massa granul',scale:1.12,center:1.49,
  look:'Amati impeller menyapu dasar mangkuk. Saat pengikat masuk, serbuk membentuk gumpalan basah, lalu chopper memecah gumpalan besar di sisi mangkuk.',
  settings:[
   {label:'Kecepatan impeller',unit:'rpm',initial:240,min:120,max:400,step:40,effect:'Kecepatan impeller mengubah laju pencampuran dan beban motor.'},
   {label:'Kecepatan chopper',unit:'rpm',initial:1200,min:600,max:2100,step:150,effect:'Chopper bekerja setelah pengikat masuk untuk memecah gumpalan besar.'},
   {label:'Titik akhir arus motor',unit:'A',initial:9.5,min:8,max:13,step:.5,effect:'Amati perubahan arus akibat beban impeller. Pada latihan ini siklus berhenti saat arus mencapai sasaran.'},
  ],parts:[
   {label:'Tutup dan interlock',model:'Granulation.HSG.Lid',position:[0,1.92,.74],use:'Tutup menahan bahan di dalam mangkuk. Interlock menghalangi motor bekerja saat tutup terbuka.'},
   {label:'Mangkuk pencampur',model:'Granulation.HSG.Bowl',position:[-.68,1.58,.70],use:'Menampung premiks dan massa basah selama impeller mengedarkan bahan.'},
   {label:'Impeller',model:'Granulation.HSG.Impeller',position:[-.27,1.27,.29],use:'Bilah utama menyapu dasar mangkuk, mencampur serbuk dan menyebarkan pengikat.'},
   {label:'Chopper',model:'Granulation.HSG.Chopper',position:[.70,1.55,.34],use:'Pisau samping memecah gumpalan basah yang terlalu besar saat granulasi.'},
   {label:'Nosel pengikat',model:'Granulation.HSG.BinderNozzle',position:[.49,1.86,.09],use:'Mengalirkan pengikat ke serbuk yang bergerak di dalam mangkuk.'},
   {label:'Saluran keluar',model:'Granulation.HSG.Discharge',position:[.69,1.06,.96],use:'Mengarahkan massa basah ke penampung untuk tahap ayak basah.'},
  ]},
 wet:{title:'Pengayak Basah',short:'Ayak basah',purpose:'Memecah massa basah dan melewatkannya melalui ayakan sebelum dikeringkan.',
  feed:'Massa granul basah',output:'Granul basah',load:'Masukkan massa basah',collect:'Ambil granul basah',scale:1.42,center:1.04,
  look:'Amati gumpalan di hopper, lalu butiran yang melewati ayakan dan jatuh ke wadah.',
  settings:[
   {label:'Kecepatan osilasi',unit:'siklus/mnt',initial:70,min:40,max:110,step:10,effect:'Rotor berayun untuk mendorong massa ke permukaan ayakan.'},
   {label:'Bukaan ayakan',unit:'mm',initial:1.5,min:1,max:2.5,step:.25,effect:'Bukaan lebih besar memberi jalur lewat yang lebih lebar.'},
   {label:'Laju umpan',unit:'kg/mnt',initial:2,min:1,max:3,step:.5,effect:'Umpan yang lebih cepat memperpendek waktu pemasukan bahan pada simulasi.'},
  ],parts:[
   {label:'Hopper umpan',model:'Granulation.Wet.Hopper',position:[.15,1.64,.23],use:'Menerima massa basah dan mengarahkannya ke ruang pengayak.'},
   {label:'Rotor pengayak',model:'Granulation.Wet.Rotor',position:[.17,1.26,.35],use:'Mengayun dan mendorong massa basah melewati lubang ayakan.'},
   {label:'Ayakan berlubang',model:'Granulation.Wet.Screen',position:[.15,1.13,.43],use:'Menyeragamkan ukuran granul basah sebelum masuk ke pengering.'},
   {label:'Penampung granul',model:'Granulation.Wet.Bin',position:[.23,.72,.55],use:'Menerima granul basah dari ayakan agar bisa dipindahkan ke FBD.'},
  ]},
 fbd:{title:'Fluid Bed Dryer',short:'FBD',purpose:'Mengeringkan granul basah dengan aliran udara yang mengangkat dan menggerakkan butiran.',
  feed:'Granul basah',output:'Granul kering',load:'Masukkan granul basah',collect:'Ambil granul kering',scale:.69,center:2.13,
  look:'Tarik troli untuk memuat granul, pasang kembali hingga terkunci, lalu ikuti aliran udara dari pelat distributor ke filter.',
  settings:[
   {label:'Suhu udara masuk',unit:'°C',initial:55,min:40,max:70,step:5,effect:'Pada latihan ini udara masuk yang lebih hangat mempercepat pengeringan.'},
   {label:'Setelan aliran udara',unit:'%',initial:65,min:40,max:85,step:5,effect:'Aliran udara mengangkat granul. Persentase menunjukkan setelan blower latihan.'},
   {label:'Target kadar air',unit:'%',initial:4,min:2,max:6,step:.5,effect:'Pengering berhenti saat pembacaan kadar air simulasi mencapai target.'},
  ],parts:[
   {label:'Jalur udara masuk',model:'Granulation.FBD.AirInlet',position:[-1.45,1.07,.06],use:'Menyalurkan udara yang telah dikondisikan ke bagian bawah wadah produk.'},
   {label:'Pelat distributor',model:'Granulation.FBD.Distributor',position:[0,1.62,.84],use:'Menyebarkan udara dari bawah agar granul terangkat merata.'},
   {label:'Ruang fluidisasi',model:'Granulation.FBD.Chamber',position:[.10,2.57,1.01],use:'Tempat butiran bergerak dalam aliran udara dan kehilangan kelembapan.'},
   {label:'Kantong filter',model:'Granulation.FBD.Filter',position:[0,3.65,.43],use:'Menahan partikel halus. Pada model ini filter diguncang setelah aliran berhenti.'},
   {label:'Wadah produk',model:'Granulation.FBD.ProductBowl',position:[.12,1.40,.97],use:'Troli membawa wadah saat pengisian dan pengambilan granul. Pengering hanya dapat dijalankan ketika wadah terpasang.'},
   {label:'Keluaran udara',model:'Granulation.FBD.Exhaust',position:[0,4.22,-.57],use:'Mengalirkan udara dari ruang atas sesudah filter menahan partikel halus.'},
  ]},
 dry:{title:'Pengayak Kering',short:'Ayak kering',purpose:'Menyeragamkan ukuran granul yang telah dikeringkan dan menahan gumpalan yang terlalu besar.',
  feed:'Granul kering',output:'Granul terayak',load:'Masukkan granul kering',collect:'Ambil granul terayak',scale:1.41,center:1.02,
  look:'Amati granul kecil yang lolos dan gumpalan yang tertahan di atas ayakan.',
  settings:[
   {label:'Kecepatan osilasi',unit:'siklus/mnt',initial:65,min:35,max:105,step:10,effect:'Mengubah laju gerak rotor dan aliran melalui ayakan.'},
   {label:'Bukaan ayakan',unit:'mm',initial:1,min:.5,max:1.5,step:.25,effect:'Bukaan lebih kecil menahan lebih banyak gumpalan pada sampel latihan ini.'},
   {label:'Laju umpan',unit:'kg/mnt',initial:2,min:1,max:3,step:.5,effect:'Amati perubahan laju aliran granul saat umpan dinaikkan.'},
  ],parts:[
   {label:'Hopper granul kering',model:'Granulation.Dry.Hopper',position:[.14,1.66,.18],use:'Menampung granul hasil pengeringan sebelum masuk ke ruang ayakan.'},
   {label:'Rotor osilasi',model:'Granulation.Dry.Rotor',position:[.18,1.14,.38],use:'Menggerakkan granul bolak-balik di atas permukaan ayakan.'},
   {label:'Ayakan ukuran akhir',model:'Granulation.Dry.Screen',position:[.18,1.06,.40],use:'Meloloskan granul yang dapat melewati bukaan dan menahan gumpalan yang besar.'},
   {label:'Wadah keluaran',model:'Granulation.Dry.Bin',position:[.21,.68,.51],use:'Menampung fraksi yang lolos untuk proses selanjutnya.'},
  ]},
};

export const granulationExhibit=EXHIBITS.find(item=>item.id==='granulation')!;
export const isGranulationKind=(value:string|undefined):value is GranulationKind=>granulationKinds.some(kind=>kind===value);
export const granulationPages=[
 {id:'gran-operate',view:'operate',label:'Praktik'},
 {id:'gran-settings',view:'settings',label:'Parameter'},
 {id:'gran-parts',view:'parts',label:'Bagian'},
] as const;
const granulationFocusActions={
 hsg:'gran-focus-hsg',wet:'gran-focus-wet',fbd:'gran-focus-fbd',dry:'gran-focus-dry',
} as const;
export const granulationFocusAction=(kind:GranulationKind)=>granulationFocusActions[kind];
const granulationPartActions=['gran-part-0','gran-part-1','gran-part-2','gran-part-3','gran-part-4','gran-part-5'] as const;
export const granulationPartAction=(index:number)=>granulationPartActions[index];
export const granulationSettingActions=[
 {less:'gran-less-0',more:'gran-more-0'},
 {less:'gran-less-1',more:'gran-more-1'},
 {less:'gran-less-2',more:'gran-more-2'},
] as const;
export const granulationLoadActions={less:'gran-load-less',more:'gran-load-more'} as const;
const batchLoad={min:10,max:70,initial:40,step:10};
export const supportsGranulationLoad=(kg:number)=>Number.isFinite(kg)&&kg>=batchLoad.min&&kg<=batchLoad.max&&(kg-batchLoad.min)%batchLoad.step===0;
export const granulationLoadLimits=Object.freeze({...batchLoad});
export const hasAdjustableGranulationLoad=(device:GalleryRun['device'])=>device==='hsg'||device==='fbd';
export const granulationLoadFraction=(loadKg:number)=>loadKg/80;
type SettingIndex=0|1|2;
type View=typeof granulationPages[number]['view'];
type Phase='empty'|'loaded'|'premix'|'binder'|'wet-mass'|'sieving'|'drying'|'finished'|'collected';
export type GranulationCommand=typeof granulationPages[number]['id']|typeof granulationFocusActions[GranulationKind]
 |typeof granulationPartActions[number]|typeof granulationSettingActions[number]['less'|'more']
 |typeof granulationLoadActions[keyof typeof granulationLoadActions]|'gran-overview'|'gran-collect'|'gran-reset';
export type GranulationPractice={settings:[number,number,number];view:View;part:number;phase:Phase;
 progress:number;current:number;moisture:number;retained:number;loadKg:number};
const cap=(n:number)=>Math.max(0,Math.min(1,n));
const moistureStart=18;
const currentDry=(rpm:number)=>2.8+rpm*.005;

export function initialGranulation(kind:GranulationKind):GranulationPractice{
 const [a,b,c]=granulationProfiles[kind].settings;
 return {settings:[a.initial,b.initial,c.initial],view:'operate',part:0,
  phase:'empty',progress:0,current:0,moisture:moistureStart,retained:0,loadKg:batchLoad.initial};
}

function selectSetting(action:MachineCommand){
 const index=granulationSettingActions.findIndex(setting=>setting.less===action||setting.more===action);
 if(index<0)return;
 return {index:index as SettingIndex,direction:granulationSettingActions[index].less===action?-1:1};
}
export function allowsGranulation(s:GalleryRun,action:MachineCommand){
 const target=granulationKinds.find(kind=>granulationFocusAction(kind)===action);
 if(target||action==='gran-overview')return !s.running&&!s.filterShaking&&(target?target!==s.device:isGranulationKind(s.device));
 const g=s.granulation;
 if(!g||!isGranulationKind(s.device))return false;
 if(granulationPages.some(page=>page.id===action))return true;
 if(granulationProfiles[s.device].parts.some((_,i)=>granulationPartAction(i)===action))return g.view==='parts';
 if(action===granulationLoadActions.less||action===granulationLoadActions.more){
  const accessible=g.phase==='empty'||(g.phase==='loaded'&&!s.guardClosed);
  return hasAdjustableGranulationLoad(s.device)&&accessible&&!s.running&&!s.filterShaking&&
   (action===granulationLoadActions.less?g.loadKg>batchLoad.min:g.loadKg<batchLoad.max);
 }
 const adjust=selectSetting(action);
 if(adjust){
  const profile=granulationProfiles[s.device].settings[adjust.index],value=g.settings[adjust.index];
  return !s.running&&!s.filterShaking&&(adjust.direction<0?value>profile.min:value<profile.max);
 }
 switch(action){
  case 'power':return !s.running&&!s.filterShaking;
  case 'guard':
   if(s.device==='hsg')return !s.running;
   return s.device==='fbd'&&!s.running&&!s.filterShaking&&['empty','loaded','finished','collected'].includes(g.phase);
  case 'load':return s.powered&&!s.running&&!s.filterShaking&&g.phase==='empty'&&(!hasAdjustableGranulationLoad(s.device)||!s.guardClosed);
  case 'start':return s.powered&&s.guardClosed&&!s.running&&!s.filterShaking&&s.sample&&g.phase!=='finished'&&g.phase!=='collected';
  case 'binder':return s.device==='hsg'&&s.running&&g.phase==='binder';
  case 'stop':return s.running;
  case 'shake':return s.device==='fbd'&&s.powered&&s.guardClosed&&!s.running&&!s.filterShaking&&s.sample;
  case 'shakeDone':return s.device==='fbd'&&s.filterShaking===true;
  case 'gran-collect':return !s.running&&!s.filterShaking&&g.phase==='finished'&&(s.device!=='fbd'||!s.guardClosed);
  case 'gran-reset':return !s.running&&!s.filterShaking&&g.phase!=='empty';
  default:return false;
 }
}

export function updateGranulation(s:GalleryRun,action:MachineCommand):GalleryRun{
 if(!allowsGranulation(s,action))return s;
 const next=granulationKinds.find(kind=>granulationFocusAction(kind)===action);
 if(next||action==='gran-overview')return {...s,partFocused:false,partOrientation:undefined,device:next??'granulation',granulation:next?initialGranulation(next):undefined,
  powered:false,guardClosed:next!=='hsg',running:false,sample:false,binderAdded:false,filterShaking:false};
 const g=s.granulation!,kind=s.device as GranulationKind,mode=g.phase;
 const page=granulationPages.find(item=>item.id===action);
 if(page)return {...s,partFocused:page.view==='parts'&&s.partFocused,granulation:{...g,view:page.view}};
 const part=granulationProfiles[kind].parts.findIndex((_,i)=>granulationPartAction(i)===action);
 if(part>=0)return {...s,partOrientation:undefined,granulation:{...g,part}};
 const adjust=selectSetting(action);
 if(adjust){
  const profile=granulationProfiles[kind].settings[adjust.index],settings:GranulationPractice['settings']=[...g.settings];
  settings[adjust.index]=Math.max(profile.min,Math.min(profile.max,settings[adjust.index]+profile.step*adjust.direction));
  return {...s,granulation:{...g,settings}};
 }
 switch(action){
  case 'power':return {...s,powered:!s.powered};
  case 'guard':return {...s,guardClosed:!s.guardClosed};
  case 'load':return {...s,sample:true,granulation:{...g,phase:'loaded'}};
  case 'gran-load-less':
  case 'gran-load-more':return {...s,granulation:{...g,loadKg:g.loadKg+(action==='gran-load-less'?-batchLoad.step:batchLoad.step)}};
  case 'start':return {...s,running:true,granulation:mode==='loaded'?{...g,phase:kind==='hsg'?'premix':kind==='fbd'?'drying':'sieving'}:g};
  case 'binder':return {...s,binderAdded:true,granulation:{...g,phase:'wet-mass',progress:0}};
  case 'stop':return {...s,running:false};
  case 'shake':return {...s,filterShaking:true};
  case 'shakeDone':return {...s,filterShaking:false};
  case 'gran-collect':return {...s,sample:false,granulation:{...g,phase:'collected'}};
  case 'gran-reset':return {...s,sample:false,binderAdded:false,guardClosed:kind==='fbd'||s.guardClosed,granulation:{...initialGranulation(kind),settings:g.settings,loadKg:g.loadKg}};
  default:return s;
 }
}

export function advanceGranulation(s:GalleryRun,dt:number):GalleryRun{
 if(s.id!=='granulation'||!s.running||!s.granulation||!isGranulationKind(s.device)||!Number.isFinite(dt)||dt<=0)return s;
 const g=s.granulation,[a,b,c]=g.settings;
 if(g.phase==='binder')return s;
 let progress=g.progress,current=g.current,moisture=g.moisture,retained=g.retained,finished=false;
 switch(g.phase){
  case 'premix':{
   progress=cap(progress+dt*.30*a/240);
   return {...s,granulation:{...g,progress,current:currentDry(a),phase:progress===1?'binder':'premix'}};
  }
  case 'wet-mass':{
   const limit=cap((c-currentDry(a))/10.4);
   const from=progress,proposed=cap(progress+dt*(.118+.045*a/240+.019*b/1200));
   finished=proposed>=limit;
   progress=finished?Math.max(from,limit):proposed;
   current=finished&&from<=limit?c:currentDry(a)+10.4*progress;
   break;
  }
  case 'drying':
   moisture=Math.min(moisture,Math.max(c,moisture-dt*(1.2+.024*(a-40)+.024*(b-40))/(.66+.34*g.loadKg/batchLoad.initial)));
   progress=cap((moistureStart-moisture)/(moistureStart-c));
   finished=moisture<=c;
   break;
  case 'sieving':
   progress=cap(progress+dt*(.075+.035*a/65+.04*b+.022*c));
   retained=s.device==='dry'?cap(.43-.29*b+.035*(c-2))*progress:0;
   finished=progress===1;
   break;
  default:return s;
 }
 return {...s,running:!finished,granulation:{...g,progress,current,moisture,retained,phase:finished?'finished':g.phase}};
}

export type GranulationControl={id:MachineCommand;label:string};
export function granulationControlPlan(s:GalleryRun):GranulationControl[]{
 const kind=s.device,g=s.granulation;
 if(!isGranulationKind(kind)||!g)return granulationKinds.map(id=>({id:granulationFocusAction(id),label:granulationProfiles[id].short}));
 const {load,collect}=granulationProfiles[kind];
 const controls:GranulationControl[]=[
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  ...(kind==='hsg'?[{id:'guard' as const,label:s.guardClosed?'Buka tutup HSG':'Tutup HSG'}]:[]),
  ...(kind==='fbd'?[{id:'guard' as const,label:s.guardClosed?'Tarik troli wadah':'Pasang dan kunci wadah'}]:[]),
  {id:'load',label:load},{id:'start',label:g.phase==='loaded'||g.phase==='empty'?'Jalankan mesin':'Lanjutkan proses'},
  ...(kind==='hsg'?[{id:'binder' as const,label:'Tambahkan pengikat'}]:[]),
  {id:'stop',label:'Hentikan mesin'},
  ...(kind==='fbd'?[{id:'shake' as const,label:'Guncang filter'}]:[]),
  {id:'gran-collect',label:collect},{id:'gran-reset',label:'Ulangi batch'},
 ];
 return controls;
}

export function nextGranulationAction(s:GalleryRun):MachineCommand|undefined{
 const g=s.granulation;
 if(!g||s.filterShaking)return;
 if(g.phase==='collected')return 'gran-reset';
 if(g.phase==='finished')return s.device==='fbd'&&s.guardClosed?'guard':'gran-collect';
 if(s.running)return g.phase==='binder'?'binder':undefined;
 if(!s.powered)return 'power';
 if(g.phase==='empty')return hasAdjustableGranulationLoad(s.device)&&s.guardClosed?'guard':'load';
 return s.guardClosed?'start':'guard';
}

export function granulationStatus(s:GalleryRun){
 const g=s.granulation;
 if(!g||!isGranulationKind(s.device))return 'Pilih satu dari empat mesin pada alur granulasi.';
 const profile=granulationProfiles[s.device];
 if(s.filterShaking)return 'Filter sedang diguncang. Amati partikel halus yang kembali ke wadah.';
 if(g.phase==='collected')return profile.output+' sudah berada di penampung.';
 if(g.phase==='finished')return s.device==='fbd'&&s.guardClosed
  ?'Target tercapai dan udara berhenti. Tarik troli untuk mengambil granul kering.'
  :profile.output+' siap diambil. Siklus telah berhenti.';
 if(!s.powered)return 'Daya mati. Nyalakan daya untuk memulai latihan.';
 if(g.phase==='empty'){
  if(s.device==='hsg'&&s.guardClosed)return 'Buka tutup HSG untuk memasukkan serbuk premiks.';
  if(s.device==='fbd'&&s.guardClosed)return 'Tarik troli wadah sebelum memasukkan granul basah.';
  return profile.feed+' siap dimasukkan.';
 }
 if(!s.guardClosed)return s.device==='fbd'?'Pasang dan kunci wadah untuk mengaktifkan blower.':
  'Bahan sudah masuk. Tutup HSG sebelum menyalakan motor.';
 if(g.phase==='loaded')return 'Bahan siap. Jalankan mesin saat setelan sudah sesuai.';
 if(!s.running)return s.device==='fbd'&&g.phase==='drying'?
  'Blower berhenti. Granul mengendap dan wadah tetap terkunci sampai pengeringan selesai.':
  'Mesin berhenti. Lanjutkan proses atau ulangi batch.';
 if(g.phase==='premix')return 'Impeller sedang mencampur serbuk kering.';
 if(g.phase==='binder')return 'Premiks selesai. Tambahkan pengikat dari panel atau tombol pada mesin.';
 if(g.phase==='wet-mass')return 'Impeller dan chopper bekerja. Amati massa basah dan kenaikan arus motor.';
 if(g.phase==='drying')return 'Udara mengangkat granul. Amati pembacaan kadar air turun menuju target.';
 return s.device==='wet'?'Massa basah lewat ayakan dan jatuh sebagai granul basah.':'Granul kecil lolos. Gumpalan besar tertahan di atas ayakan.';
}
export function granulationProgress(s:GalleryRun){
 const g=s.granulation;
 if(!g)return 0;
 if(g.phase==='finished'||g.phase==='collected')return 1;
 if(s.device!=='hsg')return g.progress;
 if(g.phase==='wet-mass')return .30+.70*cap(10.4*g.progress/(g.settings[2]-currentDry(g.settings[0])));
 return g.progress*.30;
}
const numberFormat=new Intl.NumberFormat('id-ID',{maximumFractionDigits:2});
export const granulationNumber=(value:number,unit:string)=>numberFormat.format(value)+' '+unit;
export const granulationLoadLabel=(kind:GalleryRun['device'])=>kind==='hsg'?'Serbuk premiks':'Granul basah';
export function granulationReadouts(s:GalleryRun):{label:string;value:string}[]{
 const g=s.granulation;
 if(!g)return [];
 const [a,b,c]=g.settings;
 if(s.device==='hsg')return [
  {label:'Arus impeller',value:(s.sample||g.phase==='collected')&&g.current>0?granulationNumber(g.current,'A'):'—'},
  {label:'Titik akhir',value:granulationNumber(c,'A')},
 ];
 if(s.device==='fbd')return [
  {label:'Posisi wadah',value:s.guardClosed?'Terpasang dan terkunci':'Di luar mesin'},
  {label:'Kadar air',value:s.sample||g.phase==='collected'?granulationNumber(g.moisture,'%'):'—'},
  {label:'Target',value:granulationNumber(c,'%')},
 ];
 return [
  {label:'Bukaan ayakan',value:granulationNumber(b,'mm')},
  {label:s.device==='dry'?'Tertahan':'Laju umpan',value:s.device==='dry'?g.progress>0?granulationNumber(g.retained*100,'%'):'—':granulationNumber(c,'kg/mnt')},
 ];
}

const mountHeight=.22,mountBack=-.25;
export function granulationPose(kind:GranulationKind,portrait:boolean,landscape:boolean){
 const height=mountHeight+.04+granulationProfiles[kind].center*granulationProfiles[kind].scale;
 // Bay faces +X. Moving the aim to the right leaves a clean area for the machine beside the panel.
 const [x,y,z]=granulationExhibit.position;
 const distance=kind==='hsg'?(portrait?4.91:landscape?4.13:4.35):portrait?4.85:landscape?4.20:4.53;
 const aimSide=portrait?0:landscape?1.67:1.25;
 const eye=kind==='hsg'?height+.71:height+.22;
 const aimY=portrait?height-1.36:kind==='hsg'?height+.10:height;
 return {position:[x+mountBack+distance,y+eye,z] as Point,
  yaw:Math.PI/2-Math.atan2(aimSide,distance),pitch:Math.atan2(aimY-eye,Math.hypot(distance,aimSide))};
}
