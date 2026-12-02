/** Mass values use integer units of 0.0001 g to keep the displayed readings repeatable. */
export const balanceKinds=['precision','analytical'] as const;
export type BalanceKind=(typeof balanceKinds)[number];
export const balanceProfiles={
 precision:{name:'Timbangan presisi',decimals:2,step:100,readability:'0,01 g',boat:124000,target:100000,tolerance:500,scoop:24000,trim:1000,settleMs:570},
 analytical:{name:'Timbangan analitik',decimals:4,step:1,readability:'0,0001 g',boat:26381,target:2500,tolerance:10,scoop:618,trim:7,settleMs:950},
} satisfies Record<BalanceKind,{name:string;decimals:number;step:number;readability:string;boat:number;target:number;tolerance:number;scoop:number;trim:number;settleMs:number}>;
export const BALANCE_DOSE_MS=470;
export const balanceMaterial={name:'Laktosa monohidrat',code:'RM-SIM-01',lot:'LAT-LAC-01',analysis:'AN-LAC-001'} as const;

export type BalanceSide='left'|'right';
export type BalanceGesture='place-vessel'|'lift-vessel'|'manual-dose';
export type BalanceCommand=BalanceGesture|'power'|'guard-left'|'guard-right'|'load'|'tare'|'weigh'|'fine-dose'|'remove-dose'|'record-weight'|'print-weight'|'reset-balance';
export type BalanceFocusCommand='focus-precision'|'focus-analytical'|'balance-overview';
type RecordedBalance={units:number;tare:number;weighedAt:number};
export type BalanceReceipt=RecordedBalance&{serial:number;initials:string};

export type BalancePractice={
 powered:boolean;
 leftDoorOpen:boolean;
 rightDoorOpen:boolean;
 boatOnPan:boolean;
 material:number;
 tare:number;
 settling:boolean;
 revision:number;
 dose?:'add'|'remove';
 pendingMaterial?:number;
 initials?:string;
 recorded?:RecordedBalance;
 receipt?:BalanceReceipt;
 note?:string;
};
export type BalancePractices=Record<BalanceKind,BalancePractice>;

export const isBalanceKind=(kind:string):kind is BalanceKind=>kind==='precision'||kind==='analytical';
export const anyBalanceDoorOpen=(s:BalancePractice)=>s.leftDoorOpen||s.rightDoorOpen;
export const balanceDoorOpen=(s:BalancePractice,side:BalanceSide)=>side==='left'?s.leftDoorOpen:s.rightDoorOpen;
export function initialBalance(revision=0):BalancePractice{
 return {powered:false,leftDoorOpen:false,rightDoorOpen:false,boatOnPan:false,material:0,tare:0,settling:false,revision};
}

const formatter=(digits:number)=>new Intl.NumberFormat('id-ID',{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:false});
const formats={precision:formatter(balanceProfiles.precision.decimals),analytical:formatter(balanceProfiles.analytical.decimals)};
export function formatBalanceMass(kind:BalanceKind,units:number){
 const {step}=balanceProfiles[kind],shown=Math.round(units/step)*step;
 return formats[kind].format(shown/10000)+' g';
}
const receiptDate=new Intl.DateTimeFormat('id-ID',{
 timeZone:'Asia/Jakarta',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
export function balanceReceiptFields(kind:BalanceKind,receipt:BalanceReceipt){
 return [
  {label:'Kode bahan',value:balanceMaterial.code},
  {label:'No. bets bahan',value:balanceMaterial.lot},
  {label:'No. analisis',value:balanceMaterial.analysis},
  {label:'Ditimbang',value:receiptDate.format(receipt.weighedAt)+' WIB'},
  {label:'Berat bersih',value:formatBalanceMass(kind,receipt.units)},
  {label:'Tara',value:formatBalanceMass(kind,receipt.tare)},
  {label:'Berat kotor',value:formatBalanceMass(kind,receipt.units+receipt.tare)},
  {label:'Paraf penimbang',value:receipt.initials||'________'},
  {label:'Paraf pemeriksa',value:'________'},
 ];
}

export function balanceReading(s:BalancePractice,kind:BalanceKind){
 return (s.boatOnPan?balanceProfiles[kind].boat+s.material:0)-s.tare;
}
export function balanceStability(s:BalancePractice){
 return !s.powered?'Mati':s.pendingMaterial!==undefined?'Menakar':anyBalanceDoorOpen(s)?'Pintu terbuka':s.settling?'Menunggu stabil':'Stabil';
}

export function balancePracticeActions(s:BalancePractice,kind:BalanceKind):{id:BalanceCommand;label:string;disabled?:boolean}[]{
 const vesselAccess=kind==='precision'||s.leftDoorOpen,materialAccess=kind==='precision'||s.rightDoorOpen;
 const dosing=s.pendingMaterial!==undefined,dosable=s.powered&&s.boatOnPan&&materialAccess&&!dosing;
 return [
  {id:'power',label:s.powered?'Matikan':'Nyalakan',disabled:dosing},
  ...(kind==='analytical'?([
   {id:'guard-left',label:s.leftDoorOpen?'Tutup kaca kiri':'Buka kaca kiri',disabled:dosing},
   {id:'guard-right',label:s.rightDoorOpen?'Tutup kaca kanan':'Buka kaca kanan',disabled:dosing},
  ] as const):[]),
  {id:'load',label:s.boatOnPan?'Angkat wadah':'Letakkan wadah',disabled:!vesselAccess||dosing},
  {id:'tare',label:'Tara',disabled:!s.powered||dosing},
  {id:'weigh',label:'Tambah satu takaran',disabled:!dosable},
  {id:'fine-dose',label:'Tambah sedikit',disabled:!dosable},
  {id:'remove-dose',label:'Kurangi sedikit',disabled:!dosable||!s.material},
  {id:'record-weight',label:'Catat hasil',disabled:!s.powered},
  {id:'print-weight',label:'Cetak hasil',disabled:s.recorded===undefined||dosing},
  {id:'reset-balance',label:'Ulangi latihan'},
 ];
}

export function canUseBalanceGesture(s:BalancePractice,kind:BalanceKind,action:BalanceGesture){
 if(s.pendingMaterial!==undefined)return false;
 if(action==='manual-dose')return s.powered&&s.boatOnPan&&(kind==='precision'||s.rightDoorOpen);
 return s.boatOnPan===(action==='lift-vessel')&&(kind==='precision'||s.leftDoorOpen);
}

/** The buttons on the model and the written controls submit the same commands. */
export function updateBalance(s:BalancePractice,kind:BalanceKind,action:BalanceCommand,weighedAt?:number):BalancePractice{
 const spec=balanceProfiles[kind];
 const remark=(note:string)=>({...s,note});
 if(action==='reset-balance')return initialBalance(s.revision+1);
 if(s.pendingMaterial!==undefined)return remark('Tunggu spatula selesai bergerak.');
 if(action==='print-weight')return s.recorded===undefined?remark('Catat hasil yang stabil sebelum mencetak.'):
  {...s,receipt:{...s.recorded,serial:(s.receipt?.serial??0)+1,initials:s.initials??''},note:'Label latihan dicetak.'};
 const revise=(change:Partial<BalancePractice>):BalancePractice=>{
  const next={...s,revision:s.revision+1,dose:undefined,recorded:undefined,note:undefined,...change};
  return {...next,settling:next.powered&&!anyBalanceDoorOpen(next)};
 };
 if(action==='power')return revise({powered:!s.powered,tare:0});
 if(action==='guard-left'||action==='guard-right'){
  if(kind!=='analytical')return s;
  return action==='guard-left'?revise({leftDoorOpen:!s.leftDoorOpen}):revise({rightDoorOpen:!s.rightDoorOpen});
 }
 if(action==='load'||action==='lift-vessel'||action==='place-vessel'){
  if(kind==='analytical'&&!s.leftDoorOpen)return remark('Buka kaca kiri untuk memindahkan wadah.');
  const boatOnPan=action==='load'?!s.boatOnPan:action==='place-vessel';
  return boatOnPan===s.boatOnPan?s:revise({boatOnPan});
 }
 if(!s.powered)return remark('Nyalakan timbangan terlebih dahulu.');
 if(action==='tare'||action==='record-weight'){
  if(anyBalanceDoorOpen(s))return remark('Tutup kedua kaca, lalu tunggu indikator Stabil.');
  if(s.settling)return remark('Tunggu indikator Stabil sebelum membaca angka.');
  if(!s.boatOnPan)return remark('Letakkan wadah pada piring timbang.');
  if(action==='tare'){
   if(s.material)return remark('Gunakan wadah kosong untuk tara. Kurangi serbuk atau ulangi latihan.');
   return revise({tare:spec.boat});
  }
  if(!s.tare)return remark('Angka masih mencakup berat wadah. Tara wadah kosong sebelum menimbang bahan.');
  if(!s.material)return remark('Tambahkan serbuk sebelum mencatat hasil.');
  return {...s,dose:undefined,recorded:{units:balanceReading(s,kind),tare:s.tare,weighedAt:weighedAt??Date.now()},note:undefined};
 }
 if(!s.boatOnPan)return remark('Letakkan wadah pada piring timbang.');
 if(kind==='analytical'&&!s.rightDoorOpen)return remark('Buka kaca kanan untuk menambah atau mengurangi serbuk.');
 if(action==='manual-dose'){
  const increment=spec.target-s.material>=spec.scoop?spec.scoop:spec.trim;
  return s.material+increment>spec.target*2?remark('Wadah latihan sudah penuh.'):revise({material:s.material+increment});
 }
 const amount=action==='weigh'?spec.scoop:action==='fine-dose'?spec.trim:-spec.trim;
 if(s.material+amount>spec.target*2)return remark('Wadah latihan sudah penuh. Kurangi serbuk atau ulangi latihan.');
 const material=Math.max(0,s.material+amount);
 return material===s.material?s:{...revise({pendingMaterial:material,dose:amount>0?'add':'remove'}),settling:false};
}

export function finishBalanceDose(s:BalancePractice,revision:number):BalancePractice{
 return s.pendingMaterial===undefined||s.revision!==revision?s:
  {...s,material:s.pendingMaterial,pendingMaterial:undefined,settling:!anyBalanceDoorOpen(s),note:undefined};
}

export function settleBalance(s:BalancePractice,revision:number):BalancePractice{
 return s.settling&&s.revision===revision?{...s,settling:false,note:undefined}:s;
}

export function balanceInstruction(s:BalancePractice,kind:BalanceKind){
 if(s.note)return s.note;
 if(s.pendingMaterial!==undefined)return 'Amati serbuk yang berpindah sebelum membaca angka.';
 if(s.recorded!==undefined){
  const difference=s.recorded.units-balanceProfiles[kind].target;
  if(Math.abs(difference)<=balanceProfiles[kind].tolerance)return 'Hasil tercatat dalam toleransi latihan. Anda dapat mencetak label.';
  return 'Hasil tercatat. '+(difference>0?'Kurangi ':'Tambah ')+formatBalanceMass(kind,Math.abs(difference))+' untuk mendekati target.';
 }
 if(!s.powered)return 'Nyalakan timbangan dan tunggu pembacaan nol.';
 if(!s.boatOnPan)return kind==='analytical'&&!s.leftDoorOpen?'Buka kaca kiri dan masukkan wadah kosong.':'Letakkan wadah kosong di piring timbang.';
 if(!s.tare){
  if(s.material)return 'Pembacaan masih berat kotor. Kosongkan wadah, lalu tara.';
  if(anyBalanceDoorOpen(s))return 'Tutup kedua kaca sebelum melakukan tara.';
  return s.settling?'Tunggu indikator Stabil, lalu tekan Tara.':'Tekan Tara agar berat wadah menjadi nol.';
 }
 if(!s.material)return kind==='analytical'&&!s.rightDoorOpen?'Buka kaca kanan untuk memasukkan serbuk.':'Gunakan spatula untuk memasukkan serbuk.';
 if(anyBalanceDoorOpen(s))return 'Tambahkan bahan lewat kaca kanan, lalu tutup kedua kaca.';
 if(s.settling)return 'Tunggu angka stabil. Gunakan dosis kecil ketika mendekati target.';
 return 'Cocokkan berat bersih dengan target, lalu pilih Catat hasil.';
}
