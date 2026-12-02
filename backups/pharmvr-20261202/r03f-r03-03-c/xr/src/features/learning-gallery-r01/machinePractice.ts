import {advancePacking,packingProfiles,dispositionControls,packingInspectionStatus,packingNeedsDecision,correctDisposition,type Disposition,type Finding,type LinePhase,type PackingExercise} from './packingPractice';
import type {PackingView} from '../../components/production-kit/packingFocus';
import {EXHIBITS,type ExhibitId} from './content';
import type {GalleryRun,MachineCommand} from './galleryEquipment';

const practiceExhibits=['coating','blister','cartoning'] as const;
type PracticeExhibit=typeof practiceExhibits[number];
export type PracticeKind='coating'|keyof typeof packingProfiles;
export const isMachinePractice=(id:string|undefined):id is PracticeExhibit=>practiceExhibits.some(kind=>kind===id);
type Point=[number,number,number];
type Setting={name:string;unit:string;initial:number;min:number;max:number;step:number;effect:string};
type Part={name:string;use:string;point:Point;model:string;view?:PackingView};
type Phase='setup'|'warming'|'ready'|'coating'|'drying'|'done'|'collected'|LinePhase;
export const machinePracticePages=[
 {id:'practice-run',view:'run',label:'Praktik'},
 {id:'practice-settings',view:'settings',label:'Parameter'},
 {id:'practice-parts',view:'parts',label:'Bagian'},
] as const;
const partIds=['practice-part-0','practice-part-1','practice-part-2','practice-part-3','practice-part-4','practice-part-5','practice-part-6','practice-part-7'] as const;
export const machinePartAction=(index:number)=>partIds[index];
export const machineSettingActions=[
 {less:'practice-less-0',more:'practice-more-0'},
 {less:'practice-less-1',more:'practice-more-1'},
 {less:'practice-less-2',more:'practice-more-2'},
] as const;
type View=typeof machinePracticePages[number]['view'];
export type MachinePracticeCommand=typeof machinePracticePages[number]['id']|typeof partIds[number]
 |typeof machineSettingActions[number]['less'|'more']|'practice-supply'|'practice-next'|'practice-collect'|'practice-reset'|'practice-good'|'practice-hold'|'primary-choose-blister'|'primary-choose-strip'|'packing-use-blister'|'packing-use-strip'|'packing-case'|'packing-correct'|'packing-open-cartoner';
export type MachinePractice={kind:PracticeKind;view:View;part:number;settings:[number,number,number];phase:Phase;
 progress:number;coverage:number;heat:number;wetness:number;supply:boolean;finding?:Finding;disposition?:Disposition;input?:'blister'|'strip';exercise?:PackingExercise};
export type PracticeProfile={title:string;purpose:string;observe:string;input:string;output:string;
 supplyLabel:string;loadLabel:string;collectLabel:string;startLabel?:string;settings:[Setting,Setting,Setting];parts:Part[];center:number;line?:true};

export const machinePracticeProfiles:Record<PracticeKind,PracticeProfile>={
 ...packingProfiles,
 coating:{title:'Coating',purpose:'Menutup permukaan tablet inti dengan lapisan salut dari larutan yang disemprotkan di dalam pan berputar.',
  observe:'Lihat tablet terangkat oleh bilah, jatuh melalui kabut semprot, berubah warna, dan mengering saat semprot berhenti.',
  input:'Tablet inti dan larutan penyalut',output:'Tablet bersalut',supplyLabel:'Isi tangki larutan',loadLabel:'Masukkan tablet inti',
  collectLabel:'Keluarkan tablet bersalut',center:1.36,
  settings:[
   {name:'Kecepatan pan',unit:'rpm',initial:8,min:4,max:14,step:2,effect:'Atur frekuensi tablet terangkat dan jatuh kembali saat pan berputar.'},
   {name:'Laju semprot',unit:'g/mnt',initial:18,min:10,max:34,step:4,effect:'Laju semprot yang lebih tinggi mempercepat pembentukan lapisan dan menambah cairan yang harus dikeringkan.'},
   {name:'Suhu udara masuk',unit:'°C',initial:58,min:44,max:70,step:2,effect:'Udara masuk menghangatkan bed dan membantu mengangkat uap saat pengeringan.'},
  ],
  parts:[
   {name:'Pan berlubang',model:'Coating.PerforatedPan',use:'Menahan tablet saat diputar dan memungkinkan udara melewati bed tablet.',point:[-.16,1.17,.71]},
   {name:'Bilah pengaduk',model:'Coating.Baffles',use:'Mengangkat tablet dari dasar pan supaya permukaan tablet bergantian terkena semprotan.',point:[-.50,1.30,.44]},
   {name:'Nosel semprot',model:'Coating.SprayLance',use:'Mengabutkan larutan penyalut dan mengarahkannya ke bed tablet.',point:[-.54,1.32,.67]},
   {name:'Pintu inspeksi',model:'Coating.InspectionDoor',use:'Menahan tablet di dalam pan. Pan dan semprot hanya berjalan saat pintu ditutup.',point:[.44,1.19,.66]},
   {name:'Tangki larutan',model:'Coating.SolutionTank',use:'Menyuplai larutan penyalut ke rangkaian pompa dan nosel.',point:[1.64,.75,.18]},
   {name:'Saluran udara masuk',model:'Coating.AirInlet',use:'Membawa udara terkondisi ke pan untuk pemanasan awal dan pengeringan.',point:[.55,2.53,-.28]},
   {name:'Saluran buang',model:'Coating.Exhaust',use:'Menarik udara lembap dari pan selama pengeringan tablet.',point:[-.55,2.55,-.30]},
  ]},
};
const cap=(n:number)=>Math.min(1,Math.max(0,n));
type SettingIndex=0|1|2;
export function initialMachinePractice(id:PracticeKind):MachinePractice{
 const [a,b,c]=machinePracticeProfiles[id].settings;
 return {kind:id,view:'run',part:0,settings:[a.initial,b.initial,c.initial],phase:'setup',progress:0,
  coverage:0,heat:22,wetness:0,supply:false,...(id==='cartoning'?{input:'blister' as const}:{})};
}
function adjustment(action:MachineCommand){
 const index=machineSettingActions.findIndex(item=>item.less===action||item.more===action);
 if(index<0)return;
 return {index:index as SettingIndex,delta:action===machineSettingActions[index].less?-1:1};
}

export function allowsMachinePractice(s:GalleryRun,action:MachineCommand){
 if(!isMachinePractice(s.id)||!s.practice)return false;
 const g=s.practice,profile=machinePracticeProfiles[g.kind];
 if(machinePracticePages.some(item=>item.id===action))return true;
 if(profile.parts.some((_,i)=>machinePartAction(i)===action))return g.view==='parts';
 const adjust=adjustment(action);
 if(adjust){
  const setting=profile.settings[adjust.index],old=g.settings[adjust.index];
  return !s.running&&(!profile.line||g.phase==='setup')&&(adjust.delta<0?old>setting.min:old<setting.max);
 }
 switch(action){
  case 'power':case 'guard':return !s.running;
  case 'packing-use-blister':case 'packing-use-strip':return g.kind==='cartoning'&&g.phase==='setup'&&!s.sample&&!s.running&&g.input!==(action==='packing-use-strip'?'strip':'blister');
  case 'packing-case':return profile.line===true&&g.phase==='setup'&&!g.supply&&!s.sample&&!s.running;
  case 'packing-correct':return g.kind!=='coating'&&g.phase==='collected'&&!s.running&&!s.guardClosed&&g.exercise==='case'
   &&g.finding===packingProfiles[g.kind].exercise.finding&&correctDisposition(g);
  case 'practice-supply':return s.powered&&!s.running&&!g.supply&&g.phase==='setup';
  case 'load':return s.powered&&!s.guardClosed&&!s.sample&&!s.running&&g.phase==='setup';
  case 'start':return s.powered&&s.guardClosed&&s.sample&&g.supply&&!s.running&&g.phase!=='done'&&g.phase!=='collected';
  case 'stop':return s.running;
  case 'practice-next':return s.running&&g.phase==='ready';
  case 'practice-good':case 'practice-hold':return packingNeedsDecision(s,profile);
  case 'practice-collect':return !s.running&&!s.guardClosed&&g.phase==='done'&&!packingNeedsDecision(s,profile);
  case 'practice-reset':return !s.running&&(g.phase!=='setup'||s.sample||g.supply);
  default:return false;
 }
}

export function updateMachinePractice(s:GalleryRun,action:MachineCommand):GalleryRun{
 if(!isMachinePractice(s.id)||!s.practice||!allowsMachinePractice(s,action))return s;
 const g=s.practice,p=machinePracticeProfiles[g.kind];
 const page=machinePracticePages.find(item=>item.id===action);
 if(page)return {...s,partFocused:page.view===g.view&&s.partFocused,
  ...(p.line?{packingView:page.view==='parts'?p.parts[g.part].view:'overview'}:{}),practice:{...g,view:page.view}};
 const part=p.parts.findIndex((_,i)=>machinePartAction(i)===action);
 if(part>=0)return {...s,partOrientation:undefined,...(p.line?{packingView:p.parts[part].view}:{}),practice:{...g,part}};
 const adjust=adjustment(action);
 if(adjust){
  const rule=p.settings[adjust.index],settings:MachinePractice['settings']=[...g.settings];
  settings[adjust.index]=Math.min(rule.max,Math.max(rule.min,settings[adjust.index]+rule.step*adjust.delta));
  return {...s,practice:{...g,settings}};
 }
 switch(action){
  case 'power':return {...s,powered:!s.powered};
  case 'guard':return {...s,guardClosed:!s.guardClosed};
  case 'practice-supply':return {...s,practice:{...g,supply:true}};
  case 'load':return {...s,sample:true};
  case 'packing-use-blister':case 'packing-use-strip':return {...s,practice:{...g,input:action==='packing-use-strip'?'strip':'blister'}};
  case 'start':return {...s,running:true,practice:g.phase==='setup'?{...g,phase:g.kind==='coating'?'warming':packingProfiles[g.kind].steps[0].phase}:g};
  case 'stop':return {...s,running:false};
  case 'practice-next':return {...s,practice:{...g,phase:'coating',progress:0}};
  case 'practice-good':case 'practice-hold':return {...s,practice:{...g,disposition:action==='practice-good'?'good':'hold'}};
  case 'practice-collect':return {...s,sample:false,practice:{...g,phase:'collected'}};
  case 'packing-correct':case 'practice-reset':return {...s,sample:false,partFocused:false,partOrientation:undefined,packingView:undefined,
   practice:{...initialMachinePractice(g.kind),settings:g.settings,input:g.input,exercise:action==='packing-correct'?'verify':g.exercise}};
  case 'packing-case':return {...s,practice:{...g,exercise:g.exercise==='case'?undefined:'case'}};
  default:return s;
 }
}

export function advanceMachinePractice(s:GalleryRun,dt:number):GalleryRun{
 const g=s.practice;
 if(!g||!s.running||!Number.isFinite(dt)||dt<=0)return s;
 if(g.kind!=='coating')return advancePacking(s,dt,packingProfiles[g.kind]);
 const [rpm,spray,inlet]=g.settings;
 switch(g.phase){
  case 'warming':{
   const target=22+(inlet-22)*.57;
   const heat=Math.min(target,g.heat+dt*(5+(inlet-44)*.065));
   return {...s,practice:{...g,heat,progress:cap((heat-22)/(target-22)),phase:heat>=target?'ready':'warming'}};
  }
  case 'coating':{
   const coverage=cap(g.coverage+dt*(.09+.105*spray/18+.025*rpm/8));
   const wetness=cap(g.wetness+dt*(.035+.027*spray/18-.0008*(inlet-50)));
   return {...s,practice:{...g,coverage,wetness,progress:coverage===1?0:coverage,phase:coverage===1?'drying':'coating'}};
  }
  case 'drying':{
   const progress=cap(g.progress+dt*(.16+.004*(inlet-44)+.018*rpm/8)/(1+.40*g.wetness));
   return {...s,running:progress<1,practice:{...g,progress,phase:progress===1?'done':'drying'}};
  }
  default:return s;
 }
}

export function nextMachinePractice(s:GalleryRun):MachineCommand|undefined{
 const g=s.practice;
 if(!g)return;
 if(s.running)return g.phase==='ready'?'practice-next':'stop';
 if(g.phase==='collected')return allowsMachinePractice(s,'packing-correct')?'packing-correct':'practice-reset';
 if(g.phase==='done'){
  if(packingNeedsDecision(s,machinePracticeProfiles[g.kind]))return;
  return s.guardClosed?'guard':'practice-collect';
 }
 if(!s.powered)return 'power';
 if(!g.supply)return 'practice-supply';
 if(!s.sample)return s.guardClosed?'guard':'load';
 return s.guardClosed?'start':'guard';
}

export function machinePracticeControlPlan(s:GalleryRun):{id:MachineCommand;label:string}[]{
 if(!isMachinePractice(s.id)||!s.practice)return [];
 const g=s.practice,p=machinePracticeProfiles[g.kind];
 return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'guard',label:s.guardClosed?'Buka pelindung':'Tutup pelindung'},
  {id:'practice-supply',label:p.supplyLabel},{id:'load',label:p.loadLabel},
  {id:'start',label:g.phase==='setup'?p.startLabel??'Mulai pemanasan':'Lanjutkan proses'},
  ...(g.kind!=='coating'?[...dispositionControls,
   {id:'packing-case' as const,label:g.exercise==='case'?'Pakai operasi normal':'Coba kasus operasional'},
   {id:'packing-correct' as const,label:packingProfiles[g.kind].exercise.repair}]:[]),
  ...(g.kind==='cartoning'?[{id:'packing-use-blister' as const,label:'Gunakan blister'},{id:'packing-use-strip' as const,label:'Gunakan strip'}]:[]),
  {id:'practice-next',label:'Mulai semprot'},{id:'stop',label:'Hentikan mesin'},
  {id:'practice-collect',label:p.collectLabel},{id:'practice-reset',label:'Ulangi latihan'},
 ];
}

export function machinePracticeStatus(s:GalleryRun){
 const g=s.practice;
 if(!g)return '';
 if(g.kind!=='coating'){
  const p=packingProfiles[g.kind];
  if(g.phase==='collected')return allowsMachinePractice(s,'packing-correct')?packingInspectionStatus(g,p)+' Lakukan koreksi lalu uji ulang.':
   g.exercise==='verify'&&!g.finding?'Uji ulang sesuai. '+p.resultGood:p.output+' sudah berada di penampung latihan.';
  if(g.phase==='done')return packingNeedsDecision(s,p)?packingInspectionStatus(g,p):packingInspectionStatus(g,p)+(s.guardClosed?' Buka pelindung untuk mengambil sampel.':' Ambil sampel dari penampung.');
  if(!s.powered)return 'Daya mati. Nyalakan lini untuk memulai latihan.';
  if(g.phase==='setup'){
   if(!g.supply)return p.supplyHint;
   if(!s.sample)return s.guardClosed?'Buka pelindung untuk memuat bahan.' :p.loadHint;
   return s.guardClosed?'Bahan siap. '+p.startLabel+'.':'Tutup pelindung untuk menjalankan lini.';
  }
  if(!s.running)return 'Lini dihentikan. Lanjutkan dari tahap terakhir.';
  return p.steps.find(step=>step.phase===g.phase)?.hint??'';
 }
 if(g.phase==='collected')return 'Tablet bersalut sudah berada di penampung.';
 if(g.phase==='done')return s.guardClosed?'Pengeringan selesai. Buka pelindung untuk mengambil tablet.':'Tablet bersalut siap diambil.';
 if(!s.powered)return 'Daya mati. Nyalakan mesin untuk memulai latihan.';
 if(g.phase==='setup'){
  if(!g.supply)return 'Siapkan larutan penyalut di tangki.';
  if(!s.sample)return s.guardClosed?'Buka pelindung untuk memuat tablet.':'Masukkan tablet inti ke pan.';
  return s.guardClosed?'Bahan siap. Mulai pemanasan sambil memutar pan.':'Tutup pelindung sebelum menjalankan pan.';
 }
 if(!s.running)return 'Mesin dihentikan. Lanjutkan dari tahap terakhir.';
 if(g.phase==='warming')return 'Pan berputar dan udara menghangatkan tablet inti.';
 if(g.phase==='ready')return 'Pemanasan selesai. Mulai semprot saat bed sudah bergerak.';
 if(g.phase==='coating')return 'Nosel menyemprotkan larutan. Amati tablet berulang kali melewati semprotan.';
 return 'Semprot berhenti. Pan dan udara tetap bekerja untuk mengeringkan lapisan.';
}

const number=new Intl.NumberFormat('id-ID',{maximumFractionDigits:1});
export const practiceNumber=(value:number,unit:string)=>number.format(value)+' '+unit;
export function machinePracticeReadings(s:GalleryRun){
 const g=s.practice;
 if(!g)return [];
 if(g.kind!=='coating')return [
  {name:'Stasiun',value:packingProfiles[g.kind].steps.find(step=>step.phase===g.phase)?.label??(g.phase==='done'||g.phase==='collected'?'Pemeriksaan':'Persiapan')},
  {name:'Laju setelan',value:practiceNumber(g.settings[0],packingProfiles[g.kind].settings[0].unit)},
  ...(g.kind==='cartoning'?[{name:'Isi yang dipilih',value:g.input==='strip'?'Strip':'Blister'}]:[]),
 ];
 return [{name:'Suhu bed',value:s.sample||g.phase==='collected'?practiceNumber(g.heat,'°C'):'—'},
  {name:'Salut terbentuk',value:practiceNumber(g.coverage*100,'%')}];
}
export function machineLessonProgress(g:MachinePractice){
 if(g.kind!=='coating'){
  const {steps}=packingProfiles[g.kind],index=steps.findIndex(step=>step.phase===g.phase);
  if(index>=0)return (index+g.progress)/steps.length;
 }
 return g.phase==='done'||g.phase==='collected'?1:g.phase==='drying' ? .74+.26*g.progress:
 g.phase==='coating' ? .25+.49*g.coverage:g.phase==='ready' ? .25:g.phase==='warming' ? .25*g.progress:0;
}

export function machinePracticePose(id:ExhibitId,portrait:boolean,landscape:boolean){
 if(!isMachinePractice(id))return;
 const exhibit=EXHIBITS.find(item=>item.id===id)!;
 const [x,y,z]=exhibit.position,center=machinePracticeProfiles[id].center;
 const distance=portrait?4.65:landscape?4.40:4.75,side=portrait?0:landscape?1.45:1.10;
 const facing=exhibit.yaw;
 return {position:[x+Math.sin(facing)*distance,y+center+.43,z+Math.cos(facing)*distance] as Point,
  yaw:facing-Math.atan2(side,distance),pitch:Math.atan2(portrait?-1.72:-.43,Math.hypot(distance,side))};
}
