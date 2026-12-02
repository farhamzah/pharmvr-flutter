import {allowsFormulation,formulationControls,formulationStatus,initialFormulation,isFormulationId,updateFormulation,type FormulationCommand,type FormulationRun} from './formulation';
import {ALL_EXHIBITS,type ExhibitId} from './content';
import {isLabId} from './labContent';
import {allowsMixingCommand,mixingControls,mixingFocus,mixingInstruction,updateMixing,type MixingCommand,type MixingFocusCommand,type MixingParameters,type MixingPage} from './galleryMixing';
import {allowsGranulation,granulationControlPlan,granulationStatus,initialGranulation,isGranulationKind,updateGranulation,type GranulationCommand,type GranulationPractice} from './granulationPractice';
import {allowsMachinePractice,initialMachinePractice,isMachinePractice,machinePracticeControlPlan,machinePracticeStatus,updateMachinePractice,type MachinePractice,type MachinePracticeCommand} from './machinePractice';
import {allowsEquipmentPart,isEquipmentPartCommand,updateEquipmentPart,type EquipmentPartCommand,type EquipmentPartOrientation} from './equipmentPart';
import {packagingFocus,type PackingView} from '../../components/production-kit/packingFocus';
import {balanceInstruction,balancePracticeActions,canUseBalanceGesture,initialBalance,isBalanceKind,updateBalance,type BalanceCommand,type BalanceFocusCommand,type BalancePractices} from '../../components/weighing/balancePractice';

const MODEL_RADIUS = 8.2;
const MAX_DETAILED_MODELS = 2;
export function nearbyGalleryModels(position:{x:number;z:number},focused?:ExhibitId) {
 const laboratory=position.x>8.2,production=position.x<15.6&&position.z>-23;
 return ALL_EXHIBITS
  .filter(exhibit=>!isFormulationId(exhibit.id)&&(isLabId(exhibit.id)?laboratory:production))
  .map(exhibit=>({id:exhibit.id,distance:Math.hypot(position.x-exhibit.position[0],position.z-exhibit.position[2])}))
  .filter(exhibit=>exhibit.distance<MODEL_RADIUS)
  .sort((left,right)=>{
   if(left.id===focused)return -1;
   if(right.id===focused)return 1;
   return left.distance-right.distance;
  })
  .slice(0,MAX_DETAILED_MODELS)
  .map(exhibit=>exhibit.id);
}

export const PHYSICAL_TEST_DEVICES=[
 {id:'hardness',label:'Kekerasan'},
 {id:'friability',label:'Friabilitas'},
 {id:'disintegration',label:'Disintegrasi'},
] as const;

export const GALLERY_DEVICES:Partial<Record<ExhibitId,readonly {id:string;label:string}[]>>={
 'physical-testing':PHYSICAL_TEST_DEVICES,
 premises:[
  {id:'personnel',label:'Jalur personel'},
  {id:'materials',label:'Jalur material'},
  {id:'air',label:'Sirkulasi udara'},
 ],
};
export type GalleryRun={id:ExhibitId;device:string;powered:boolean;guardClosed:boolean;clamped:boolean;running:boolean;sample:boolean;sampleUsed?:boolean;blank?:boolean;flowReady?:boolean;outletOpen?:boolean;binderAdded?:boolean;filterShaking?:boolean;soundEnabled?:boolean;mixingCutaway?:boolean;mixingParking?:boolean;mixingDischarged?:boolean;mixingParameters?:MixingParameters;mixingPage?:MixingPage;packingView?:PackingView;formulation?:FormulationRun;granulation?:GranulationPractice;practice?:MachinePractice;partFocused?:boolean;partOrientation?:EquipmentPartOrientation;tared:boolean;balances?:BalancePractices};
export type GalleryMachineControls=(id:ExhibitId,command:MachineCommand)=>void;
export type MachineCommand=FormulationCommand|BalanceCommand|BalanceFocusCommand|MixingCommand|MixingFocusCommand|GranulationCommand|MachinePracticeCommand|EquipmentPartCommand|'guard'|'clamp'|'start'|'stop'|'prepare'|'outlet'|'binder'|'shake'|'shakeDone';
const guarded=new Set<ExhibitId>(['granulation','tabletting','coating','blister','cartoning']);
const replaceableTablets=new Set<ExhibitId>(['physical-testing','dissolution']);
const sampling=new Set<ExhibitId>(['hplc','dissolution','uv-vis','physical-testing']);
export const galleryRun=(id:ExhibitId,device=id==='blister'?'primary-overview':GALLERY_DEVICES[id]?.[0].id??id):GalleryRun=>({
 id,device,powered:false,guardClosed:id==='granulation'?device!=='hsg':!guarded.has(id),clamped:false,running:false,sample:false,tared:false,
 ...(isFormulationId(id)?{formulation:initialFormulation(id)}:{}),
 ...(id==='granulation'&&isGranulationKind(device)?{granulation:initialGranulation(device)}:{}),
 ...(isMachinePractice(id)&&device!=='primary-overview'?{practice:initialMachinePractice(device==='strip'?'strip':id)}:{}),
 ...(id==='weighing'?{balances:{precision:initialBalance(),analytical:initialBalance()}}:{}),
});
export const balanceFocus=(action:MachineCommand)=>action==='focus-precision'?'precision':action==='focus-analytical'?'analytical':undefined;
export function allowsGalleryCommand(s:GalleryRun,action:MachineCommand){
 if(isEquipmentPartCommand(action))return allowsEquipmentPart(s,action);
 if(s.partFocused&&action==='start')return false;
 if(isMachinePractice(s.id))return allowsMachinePractice(s,action);
 if(isFormulationId(s.id))return allowsFormulation(s,action);
 if(s.id==='weighing'){
  if(balanceFocus(action))return true;
  if(!s.balances||!isBalanceKind(s.device))return false;
  if(action==='manual-dose'||action==='place-vessel'||action==='lift-vessel')return canUseBalanceGesture(s.balances[s.device],s.device,action);
  return action==='balance-overview'||balancePracticeActions(s.balances[s.device],s.device).some(control=>control.id===action&&!control.disabled);
 }
 if(s.id==='mixing')return allowsMixingCommand(s,action);
 if(s.id==='granulation')return allowsGranulation(s,action);
 if(s.id==='premises')return action==='start'?!s.running:action==='stop'&&s.running;
 if(s.id==='environment-monitor'&&action==='guard')return s.running;
 if(s.id==='hplc'){
  switch(action){
   case 'prepare':return s.powered&&!s.flowReady&&!s.running;
   case 'guard':return s.powered&&!s.running;
   case 'load':return s.powered&&s.flowReady===true&&!s.guardClosed&&!s.sample&&!s.running;
   case 'start':return s.powered&&s.flowReady===true&&s.guardClosed&&s.sample&&!s.running;
  }
 }
 if(s.id==='particle-counter'){
  if(action==='guard')return !s.running;
  if(action==='start')return s.powered&&!s.guardClosed&&!s.running;
 }
 if(s.id==='uv-vis'){
  switch(action){
   case 'guard':return !s.running;
   case 'load':return s.powered&&!s.guardClosed&&!s.running&&(s.tared?!s.sample:!s.blank);
   case 'tare':return s.powered&&s.guardClosed&&s.blank===true&&!s.tared;
   case 'start':return s.powered&&s.guardClosed&&s.tared&&s.sample&&!s.running;
  }
 }
 switch(action){
  case 'binder':case 'shake':case 'shakeDone':case 'prepare':return false;
  case 'outlet':return s.id==='pw-generator'&&s.running;
  case 'power':return !s.running;
  case 'guard':return guarded.has(s.id)&&!s.running;
  case 'load':return sampling.has(s.id)&&!s.running&&s.powered&&(!s.sample||replaceableTablets.has(s.id)&&s.sampleUsed===true);
  case 'start':return s.powered&&s.guardClosed&&!s.running&&(!sampling.has(s.id)||s.sample)&&(!replaceableTablets.has(s.id)||!s.sampleUsed);
  case 'stop':return s.running;
  default:return false;
 }
}
export function galleryCommand(s:GalleryRun,action:MachineCommand,weighedAt?:number):GalleryRun {
 if(isEquipmentPartCommand(action))return updateEquipmentPart(s,action);
 if(s.partFocused&&action==='start')return s;
 if(isMachinePractice(s.id))return updateMachinePractice(s,action);
 if(isFormulationId(s.id))return allowsFormulation(s,action)?updateFormulation(s,action):s;
 if(s.id==='granulation')return updateGranulation(s,action);
 if(!allowsGalleryCommand(s,action))return s;
 if(s.id==='mixing'){
  const focus=mixingFocus(action);
  return focus||action==='mixing-overview'?galleryRun('mixing',focus):updateMixing(s,action);
 }
 if(s.id==='weighing'){
  const focus=balanceFocus(action);
  if(focus||action==='balance-overview')return {...s,device:focus??'weighing'};
  if(!s.balances||!isBalanceKind(s.device))return s;
  const command=action==='manual-dose'||action==='place-vessel'||action==='lift-vessel'?action:
   balancePracticeActions(s.balances[s.device],s.device).find(item=>item.id===action)?.id;
  return command?{...s,balances:{...s.balances,[s.device]:updateBalance(s.balances[s.device],s.device,command,weighedAt)}}:s;
 }
 switch(action){
  case 'power':return {...s,powered:!s.powered,clamped:false,tared:false,sample:false,...(replaceableTablets.has(s.id)?{sampleUsed:false}:undefined),...(s.id==='uv-vis'?{blank:false}:undefined),...(s.id==='hplc'?{flowReady:false,guardClosed:true}:undefined),...(s.id==='pw-generator'?{outletOpen:false}:undefined)};
  case 'prepare':return {...s,flowReady:true};
  case 'outlet':return {...s,outletOpen:!s.outletOpen};
  case 'binder':return {...s,binderAdded:true};
  case 'shake':return {...s,filterShaking:true};
  case 'shakeDone':return {...s,filterShaking:false};
  case 'guard':return {...s,guardClosed:!s.guardClosed};
  case 'clamp':return {...s,clamped:!s.clamped};
  case 'load':
   if(s.id==='uv-vis')return s.tared?{...s,blank:false,sample:true}:{...s,blank:true};
   return replaceableTablets.has(s.id)?{...s,sample:true,sampleUsed:false}:{...s,sample:true};
  case 'tare':return {...s,tared:true};
  case 'start':return replaceableTablets.has(s.id)?{...s,running:true,sampleUsed:true}:{...s,running:true};
  case 'stop':
   if(s.id==='pw-generator')return {...s,running:false,outletOpen:false};
   if(s.id==='environment-monitor')return {...s,running:false,guardClosed:true};
   return {...s,running:false};
  default:return s;
 }
}
export function galleryControlPlan(s:GalleryRun):{id:MachineCommand;label:string}[]{
 if(isMachinePractice(s.id))return machinePracticeControlPlan(s);
 if(isFormulationId(s.id))return formulationControls(s);
 if(s.id==='mixing')return mixingControls(s);
 if(s.id==='weighing')return s.balances&&isBalanceKind(s.device)?balancePracticeActions(s.balances[s.device],s.device):[];
 if(s.id==='granulation')return granulationControlPlan(s);
 if(s.id==='environment-monitor')return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'start',label:'Mulai pemantauan'},
  {id:'guard',label:s.guardClosed?'Buka pintu contoh':'Tutup pintu contoh'},
  {id:'stop',label:'Hentikan pemantauan'},
 ];
 if(s.id==='premises')return [
  {id:'start',label:'Jalankan alur'},
  {id:'stop',label:'Hentikan alur'},
 ];
 if(s.id==='pw-generator')return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'start',label:'Mulai aliran air'},
  {id:'outlet',label:s.outletOpen?'Tutup titik pakai':'Buka titik pakai'},
  {id:'stop',label:'Hentikan aliran air'},
 ];
 if(s.id==='hplc')return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'prepare',label:'Siapkan aliran pelarut'},
  {id:'guard',label:s.guardClosed?'Buka pintu autosampler':'Tutup pintu autosampler'},
  {id:'load',label:'Pasang vial latihan'},
  {id:'start',label:'Mulai analisis latihan'},
  {id:'stop',label:'Hentikan analisis'},
 ];
 if(s.id==='particle-counter')return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'guard',label:s.guardClosed?'Buka tutup probe':'Pasang tutup probe'},
  {id:'start',label:'Mulai sampling'},
  {id:'stop',label:'Hentikan sampling'},
 ];
 if(s.id==='uv-vis')return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  {id:'guard',label:s.guardClosed?'Buka tutup kuvet':'Tutup kompartemen kuvet'},
  {id:'load',label:s.tared?'Masukkan kuvet sampel':'Masukkan kuvet blanko'},
  {id:'tare',label:'Nolkan dengan blanko'},
  {id:'start',label:'Mulai pembacaan'},
  {id:'stop',label:'Hentikan pembacaan'},
 ];
 return [
  {id:'power',label:s.powered?'Matikan daya':'Nyalakan daya'},
  ...(guarded.has(s.id)?[{id:'guard' as const,label:s.guardClosed?'Buka pelindung':'Tutup pelindung'}]:[]),
  ...(sampling.has(s.id)?[{id:'load' as const,label:replaceableTablets.has(s.id)&&s.sampleUsed?'Ganti sampel latihan':'Masukkan sampel latihan'}]:[]),
  {id:'start',label:'Jalankan simulasi'},{id:'stop',label:'Hentikan simulasi'},
 ];
}
export function galleryStatus(s:GalleryRun){
 if(isMachinePractice(s.id))return machinePracticeStatus(s);
 if(isFormulationId(s.id))return formulationStatus(s);
 if(s.id==='mixing')return mixingInstruction(s);
 if(s.id==='granulation')return granulationStatus(s);
 if(s.id==='environment-monitor'){
  if(!s.powered)return 'Nyalakan panel untuk memulai.';
  if(!s.running)return 'Mulai pemantauan untuk menampilkan suhu, kelembapan, dan beda tekanan.';
  return s.guardClosed?'Buka pintu contoh, lalu lihat perubahan angka dan jarum pada alat.':'Amati beda tekanan saat pintu terbuka. Tutup pintu untuk melihat pembacaan pulih.';
 }
 if(s.id==='premises'){
  if(s.running)return 'Ikuti tanda yang bergerak pada maket. Hentikan alur untuk memilih jalur lain.';
  if(s.device==='materials')return 'Ikuti jalur oranye dari penerimaan hingga produksi.';
  if(s.device==='air')return 'Ikuti suplai hijau ke ruang dan jalur balik ungu ke unit udara.';
  return 'Ikuti jalur biru dari Hygiene, Gowning, dan airlock personel ke produksi.';
 }
 if(s.id==='pw-generator'){
  if(!s.powered)return 'Nyalakan panel untuk melihat jalur pengolahan air.';
  if(!s.running)return 'Mulai aliran air. Ikuti air masuk, RO, EDI, tangki, lalu pipa sirkulasi.';
  return s.outletOpen?'Air mengalir ke titik pakai. Jalur balik menuju tangki tetap berjalan.':'Air bersirkulasi kembali ke tangki. Buka titik pakai untuk melihat cabangnya.';
 }
 if(s.id==='hplc'){
  if(s.running)return 'Ikuti jalur sampel. Amati puncak yang muncul bertahap pada kromatogram.';
  if(!s.powered)return 'Nyalakan daya alat HPLC untuk memulai.';
  if(!s.flowReady)return 'Siapkan aliran pelarut dari botol ke pompa.';
  if(!s.sample)return s.guardClosed?'Buka pintu autosampler untuk memasang vial.':'Pasang vial latihan di rak autosampler.';
  return s.guardClosed?'Vial sudah siap. Mulai analisis dan amati layar.':'Tutup pintu autosampler sebelum analisis.';
 }
 if(s.id==='particle-counter'){
  if(s.running)return 'Alat mengambil udara melalui probe. Amati hitungan per ukuran di layar.';
  if(!s.powered)return 'Nyalakan alat untuk menampilkan layar sampling.';
  return s.guardClosed?'Buka tutup probe sebelum mulai.':'Probe terbuka. Mulai pengambilan sampel udara.';
 }
 if(s.id==='uv-vis'){
  if(s.running)return 'Pembacaan simulasi berlangsung. Amati kurva di layar alat.';
  if(!s.powered)return 'Nyalakan spektrofotometer untuk memulai.';
  if(!s.tared){
   if(s.blank)return s.guardClosed?'Nolkan pembacaan dengan blanko.':'Tutup kompartemen untuk membaca blanko.';
   return s.guardClosed?'Buka kompartemen kuvet untuk memasukkan blanko.':'Masukkan kuvet blanko.';
  }
  if(!s.sample)return s.guardClosed?'Buka kompartemen dan ganti blanko dengan kuvet sampel.':'Masukkan kuvet sampel.';
  return s.guardClosed?'Pembacaan siap dimulai.':'Tutup kompartemen sebelum memulai pembacaan.';
 }
 if(s.id==='dissolution'){
  if(s.running)return 'Amati dayung dan perubahan tablet di dasar bejana.';
  if(!s.powered)return 'Nyalakan alat untuk memulai.';
  if(s.sampleUsed)return 'Ganti tablet latihan sebelum mengulang uji.';
  return s.sample?'Tablet siap. Jalankan putaran dayung.':'Masukkan tablet latihan ke bejana.';
 }
 if(s.running)return 'Simulasi sedang berjalan';
 if(!s.powered)return 'Daya mati';
 if(s.id==='physical-testing'&&s.sampleUsed)return 'Ganti sampel latihan untuk mengulang uji.';
 if(!s.guardClosed)return 'Tutup pelindung untuk menjalankan mesin.';
 if(sampling.has(s.id)&&!s.sample)return 'Masukkan sampel latihan sebelum menjalankan alat.';
 return 'Alat siap';
}
