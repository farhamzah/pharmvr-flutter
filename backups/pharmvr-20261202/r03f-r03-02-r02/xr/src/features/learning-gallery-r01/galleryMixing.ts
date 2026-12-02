import type {GalleryRun,MachineCommand} from './galleryEquipment';

export const mixingKinds=['ibc','drum','v-blender'] as const;
export type MixingKind=(typeof mixingKinds)[number];
export type MixingFocusCommand='focus-ibc'|'focus-drum'|'focus-v-blender'|'mixing-overview';
export type MixingParameters={fill:number;rpm:number;turns:number;material:'uniform'|'sizes'};
export type MixingPage='controls'|'parameters'|'distribution'|'guide';
export type MixingSettingCommand='mix-fill-less'|'mix-fill-more'|'mix-rpm-less'|'mix-rpm-more'|'mix-turns-less'|'mix-turns-more'|'mix-material-uniform'|'mix-material-sizes';
export type MixingPageCommand='mix-page-controls'|'mix-page-parameters'|'mix-page-distribution'|'mix-page-guide';
export type MixingCommand=MixingSettingCommand|MixingPageCommand|'mixing-cutaway'|'mixing-unload'|'mixing-parked'|'mixing-sound';

export type MixingReadings={
 kind:MixingKind;turns:number;targetTurns:number;blue:[number,number,number];initialBlue:[number,number,number];
};

export const mixingPages=[
 {id:'mix-page-controls',page:'controls',label:'Kontrol'},
 {id:'mix-page-parameters',page:'parameters',label:'Parameter'},
 {id:'mix-page-distribution',page:'distribution',label:'Sebaran'},
 {id:'mix-page-guide',page:'guide',label:'Cara kerja'},
] as const satisfies ReadonlyArray<{id:MixingPageCommand;page:MixingPage;label:string}>;

export const mixingSteppers=[
 {field:'fill',label:'Isi wadah',unit:'%',min:25,max:65,step:5,less:'mix-fill-less',more:'mix-fill-more'},
 {field:'rpm',label:'Kecepatan',unit:'rpm',min:6,max:20,step:2,less:'mix-rpm-less',more:'mix-rpm-more'},
 {field:'turns',label:'Target putaran',unit:'putaran',min:2,max:16,step:1,less:'mix-turns-less',more:'mix-turns-more'},
] as const;

export const mixingMaterials=[
 {id:'mix-material-uniform',value:'uniform',label:'Granul seukuran'},
 {id:'mix-material-sizes',value:'sizes',label:'Halus + kasar'},
] as const;


export const mixingStations={
 ibc:{
  name:'IBC Bin Blender',short:'IBC BIN',code:'MX-03A',select:'focus-ibc',
  cue:'Ikuti lapisan granul yang terangkat di dinding, lalu meluncur ke sisi lain.',
  principle:'Bin ikut berputar. Saat dinding mengangkat hamparan, granul di permukaan meluncur karena gravitasi dan bertukar posisi dengan granul di bawahnya.',
  material:'Contoh penggunaan: campuran granul kering yang mudah mengalir sebelum pencetakan tablet. Bin yang sama dapat dipakai untuk memindahkan bahan.',
  exercise:'Gunakan granul seukuran. Bandingkan isi 45% dan 65% pada kecepatan dan jumlah putaran yang sama. Perhatikan ruang jatuh dan selisih warna antarbagian.',
  fill:45,rpm:12,turns:6,
  load:'Pasang bin berisi granul',lock:'Kunci bin',unlock:'Lepas pengunci bin',unload:'Keluarkan granul lewat katup'
 },
 drum:{
  name:'Drum Mixer',short:'DRUM MIXER',code:'MX-03B',select:'focus-drum',
  cue:'Lihat granul berguling di permukaan dan berpindah dari ujung ke ujung drum.',
  principle:'Drum silinder dibalik dari ujung ke ujung. Hamparan berguling di dinding melengkung, lalu jatuh ke ujung yang lebih rendah.',
  material:'Contoh penggunaan: granul kering yang mudah mengalir untuk batch kecil atau pilot, ketika bahan ingin ditangani langsung di dalam drum tertutup.',
  exercise:'Pakai isi 40% dan jumlah putaran yang sama. Bandingkan 8 dan 16 rpm. Amati perubahan pola jatuh, kemudian bandingkan sebaran akhirnya.',
  fill:40,rpm:10,turns:6,
  load:'Pasang drum berisi granul',lock:'Jepit drum',unlock:'Lepas penjepit drum',unload:'Turunkan drum'
 },
 'v-blender':{
  name:'V-Blender',short:'V-BLENDER',code:'MX-03C',select:'focus-v-blender',
  cue:'Lihat granul terbagi ke dua lengan V, lalu bertemu lagi di sambungan.',
  principle:'Saat wadah terbalik, hamparan terbagi ke dua lengan. Saat posisi berbalik lagi, kedua aliran bertemu di sambungan. Siklus ini berulang pada setiap putaran.',
  material:'Contoh penggunaan: granul kering yang mudah mengalir dengan ukuran dan densitas relatif serupa. Perbedaan sifat bahan perlu dievaluasi karena dapat memicu pemisahan.',
  exercise:'Jalankan granul seukuran, lalu coba granul halus + kasar dengan setelan yang sama. Perhatikan apakah kedua ukuran tersebar serupa di lengan dan sambungan.',
  fill:40,rpm:12,turns:6,
  load:'Isi granul lewat lubang pengisian',lock:'Kunci tutup pengisian',unlock:'Lepas kunci tutup',unload:'Keluarkan granul dari katup bawah'
 }
} as const satisfies Record<MixingKind,{name:string;short:string;code:string;select:MixingFocusCommand;cue:string;principle:string;material:string;exercise:string;fill:number;rpm:number;turns:number;load:string;lock:string;unlock:string;unload:string}>;

export const isMixingKind=(device:string):device is MixingKind=>mixingKinds.some(kind=>kind===device);
export const mixingFocus=(command:MachineCommand)=>mixingKinds.find(kind=>mixingStations[kind].select===command);

export function mixingParameters(s:GalleryRun):MixingParameters{
 const station=mixingStations[isMixingKind(s.device)?s.device:'ibc'];
 return s.mixingParameters??{fill:station.fill,rpm:station.rpm,turns:station.turns,material:'uniform'};
}

export const mixingDuration=({rpm,turns}:MixingParameters)=>Math.round(60*turns/rpm);
export const mixingSpread=(blue:MixingReadings['blue'])=>Math.max(...blue)-Math.min(...blue);

export function mixingSettingActions(s:GalleryRun):{id:MixingSettingCommand;label:string}[]{
 const parameters=mixingParameters(s);
 return [
  ...mixingSteppers.flatMap(({field,label,step,unit,less,more})=>[
   {id:less,label:`${label} −${step} ${unit} (${parameters[field]})`},
   {id:more,label:`${label} +${step} ${unit} (${parameters[field]})`},
  ]),
  ...mixingMaterials.map(item=>({id:item.id,label:item.label})),
 ];
}

export function allowsMixingCommand(s:GalleryRun,action:MachineCommand){
 if(mixingFocus(action)||action==='mixing-overview')return true;
 if(!isMixingKind(s.device))return false;
 if(mixingPages.some(item=>item.id===action))return true;
 const stepper=mixingSteppers.find(item=>item.less===action||item.more===action);
 if(stepper){
  if(s.running||s.mixingParking||(stepper.field==='fill'&&s.sample))return false;
  const value=mixingParameters(s)[stepper.field];
  return stepper.less===action?value>stepper.min:value<stepper.max;
 }
 const material=mixingMaterials.find(item=>item.id===action);
 if(material)return !s.sample&&!s.running&&!s.mixingParking&&mixingParameters(s).material!==material.value;
 switch(action){
  case 'mixing-cutaway':case 'mixing-sound':return true;
  case 'mixing-parked':return s.mixingParking===true;
  case 'stop':return s.running;
  case 'start':return !s.running&&!s.mixingParking&&s.powered&&s.guardClosed&&s.clamped&&s.sample;
  case 'power':case 'guard':return !s.running&&!s.mixingParking;
  case 'load':return !s.running&&!s.mixingParking&&!s.guardClosed&&!s.sample;
  case 'clamp':return !s.running&&!s.mixingParking&&!s.guardClosed&&s.sample;
  case 'mixing-unload':return !s.running&&!s.mixingParking&&!s.guardClosed&&s.sample&&!s.clamped;
  default:return false;
 }
}

/** Tracks the practice at this station, including the return to the unloading angle. */
export function updateMixing(s:GalleryRun,action:MachineCommand):GalleryRun{
 const page=mixingPages.find(item=>item.id===action)?.page;
 if(page)return {...s,mixingPage:page};
 const stepper=mixingSteppers.find(item=>item.less===action||item.more===action);
 if(stepper){
  const settings=mixingParameters(s);
  const value=settings[stepper.field]+(stepper.more===action?stepper.step:-stepper.step);
  return {...s,mixingParameters:{...settings,[stepper.field]:Math.min(stepper.max,Math.max(stepper.min,value))}};
 }
 const preset=mixingMaterials.find(item=>item.id===action);
 if(preset)return {...s,mixingParameters:{...mixingParameters(s),material:preset.value}};
 switch(action){
  case 'power':return {...s,powered:!s.powered};
  case 'guard':return {...s,guardClosed:!s.guardClosed};
  case 'load':return {...s,sample:true,sampleUsed:false,mixingDischarged:false,mixingCutaway:true,mixingPage:'controls'};
  case 'clamp':return {...s,clamped:!s.clamped};
  case 'start':return {...s,running:true,sampleUsed:false,mixingDischarged:false};
  case 'stop':return {...s,running:false,sampleUsed:true,mixingParking:true};
  case 'mixing-parked':return {...s,mixingParking:false};
  case 'mixing-unload':return {...s,sample:false,sampleUsed:false,mixingDischarged:true};
  case 'mixing-cutaway':return {...s,mixingCutaway:!s.mixingCutaway};
  case 'mixing-sound':return {...s,soundEnabled:!s.soundEnabled};
  default:return s;
 }
}

export function mixingControls(s:GalleryRun):{id:MachineCommand;label:string}[]{
 if(!isMixingKind(s.device))return [];
 const device=mixingStations[s.device];
 return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'guard',label:s.guardClosed?'Buka pelindung':'Tutup pelindung'},
  {id:'load',label:device.load},
  {id:'clamp',label:s.clamped?device.unlock:device.lock},
  {id:'start',label:'Mulai pencampuran'},
  {id:'stop',label:'Hentikan mesin'},
  {id:'mixing-unload',label:device.unload},
  {id:'mixing-cutaway',label:s.mixingCutaway?'Lihat bodi mesin':'Lihat bagian dalam'},
  {id:'mixing-sound',label:s.soundEnabled?'Bisukan mesin':'Aktifkan suara mesin'},
 ];
}

export function mixingInstruction(s:GalleryRun){
 if(!isMixingKind(s.device))return 'Pilih satu miniatur untuk berlatih.';
 const device=mixingStations[s.device];
 if(s.running)return device.cue;
 if(s.mixingParking)return 'Wadah sedang kembali ke posisi bongkar.';
 if(s.mixingDischarged)return 'Pemindahan latihan selesai. Pilih alat lain atau siapkan satu wadah lagi.';
 if(!s.powered)return 'Nyalakan panel untuk memulai latihan.';
 if(!s.sample)return s.guardClosed?'Buka pelindung untuk menyiapkan bahan.':device.load+'.';
 if(s.sampleUsed){
  if(s.guardClosed)return 'Motor berhenti. Buka pelindung untuk mengeluarkan bahan.';
  return (s.clamped?device.unlock:device.unload)+'.';
 }
 if(!s.clamped)return s.guardClosed?'Buka pelindung untuk mengakses pengunci.':device.lock+'.';
 return s.guardClosed?'Wadah terkunci. Tekan Mulai pencampuran.':'Tutup pelindung sebelum menyalakan motor.';
}

export function mixingStatus(s:GalleryRun){
 return s.running?'Mesin berjalan':s.mixingParking?'Kembali ke posisi bongkar':s.mixingDischarged?'Bahan dikeluarkan':s.powered?'Mesin berhenti':'Daya mati';
}

export function mixingOperatorPoint(exhibit:[number,number,number]){
 return {x:exhibit[0]+2.55,z:exhibit[2]-.26};
}

export function mixingFocusPose(exhibit:[number,number,number],kind:MixingKind,narrow:boolean,landscape:boolean){
 const distance=kind==='ibc'?4.13:3.45;
 const aisleDistance=narrow?Math.min(4.47,distance+1.03):distance;
 const position:[number,number,number]=[exhibit[0]+aisleDistance,1.70,exhibit[2]-.46];
 const dx=position[0]-exhibit[0]+.18,dz=position[2]-exhibit[2];
 return {position,yaw:Math.atan2(dx,dz)-(narrow?.034:landscape?.34:kind==='ibc'?.258:.275),
  pitch:Math.atan2((kind==='ibc'?1.46:1.25)-position[1],Math.hypot(dx,dz))-(narrow?.26:0)};
}
