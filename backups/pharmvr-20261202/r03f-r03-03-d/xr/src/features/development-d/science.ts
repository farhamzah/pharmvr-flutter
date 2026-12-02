import {qbdPracticeActivity} from '../rd-wave6-activities/qbdPracticeActivity';
import {foundationActivities} from '../rd-wave6-activities/foundationActivities';
import {specialActivities} from '../rd-wave6-activities/specialActivities';
import type {ActivityDefinition,Operation,Readings} from '../rd-wave6-activities/activityTypes';

export const protocols:Record<string,ActivityDefinition>={
 'S14-QBD':qbdPracticeActivity,'S03-POWDER':foundationActivities['S03-POWDER'],
 'S13-SUP':specialActivities['S13-SUP'],'S13-OVU':specialActivities['S13-OVU']
};
export const materials=[
 {id:'SIM-API-A',kind:'API model',role:'Penanda formulasi A',lot:'A-D01',attribute:'Bentuk kristalin model dan distribusi ukuran'},
 {id:'SIM-API-B',kind:'API model',role:'Penanda formulasi B',lot:'B-D01',attribute:'Profil termal pembanding'},
 {id:'SIM-FILL-A',kind:'Eksipien',role:'Pengisi model',lot:'SIM-MAT-F17',attribute:'Distribusi ukuran dan densitas curah'},
 {id:'SIM-BIND-A',kind:'Eksipien',role:'Pengikat model',lot:'E-D03',attribute:'Kadar lembap dan sifat alir'},
 {id:'SIM-BASE-FAT',kind:'Basis',role:'Basis lemak keras model',lot:'FAT-D03',attribute:'Perilaku leleh dan solidifikasi'},
 {id:'SIM-BASE-PEG',kind:'Basis',role:'Basis PEG model',lot:'PEG-D03',attribute:'Kalibrasi massa isi tiap rongga'},
 {id:'SIM-PACK-A',kind:'Kemasan',role:'Film kontak model',lot:'PK-D02',attribute:'Riwayat kontak dan kondisi paparan'}
];
export const pairs={
 'API–API':['SIM-API-A','SIM-API-B'],
 'API–eksipien':['SIM-API-A','SIM-FILL-A'],
 'Produk–kemasan':['Prototipe placebo','SIM-PACK-A']
} as const;
export type Pair=keyof typeof pairs;
export type Channel='DSC'|'ATR-FTIR';
export type Sample='Blanko'|'Komponen A'|'Komponen B'|'Pasangan awal'|'Pasangan terpapar';
export const specimens:Sample[]=['Blanko','Komponen A','Komponen B','Pasangan awal','Pasangan terpapar'];
export const modelId='D-COMP-SYN/1';
export function powderProtocol(percent:number,lot:string):ActivityDefinition{
 const base=protocols['S03-POWDER'];
 return {...base,operations:base.operations.map((op):Operation=>{
  if(op.id==='measure')return {...op,observe:({input}):Readings=>({'Massa serbuk (g)':Number(input),'Komponen pertama (g)':Number((Number(input)*percent/100).toFixed(4)),'Komponen kedua (g)':Number((Number(input)*(100-percent)/100).toFixed(4))})};
  if(op.id==='load')return {...op,observe:{'Penutup':'Terkunci','Lot pencampuran':lot}};
  if(op.id==='report')return {...op,observe:{'Catatan':'Indeks model dari kedua posisi disimpan. Massa per porsi dicatat dari sepuluh penimbangan terpisah.'}};
  return op;
 })};
}
export function powderReadings(facts:Readonly<Record<string,number|string>>){
 return Object.fromEntries(Object.entries(facts).filter(([k])=>!['P01–P05 (g per porsi)','P06–P10 (g per porsi)','Total porsi (g)','Rekonsiliasi (g)','Target per porsi latihan (g)','Pulveres'].includes(k)));
}
export function scan(pair:Pair,ch:Channel,s:Sample,condition:string){
 const group=Object.keys(pairs).indexOf(pair),thermal=ch==='DSC',first=thermal?35:1800,step=thermal?2:-15,n=thermal?71:61;
 const gaussian=(x:number,mu:number,sigma:number)=>Math.exp(-Math.pow((x-mu)/sigma,2)/2);
 const index=specimens.indexOf(s);const signal=(x:number)=>{
  const change=index===4?(condition==='paparan'?1:.2):0;
  const a=thermal?gaussian(x,103+group*5-change*3,7+change):gaussian(x,1510+group*12-change*9,36)+.45*gaussian(x,1110,28);
  const b=thermal?.74*gaussian(x,138-group*6,10):.72*gaussian(x,1240+group*20,42);
  const value=index===0?0:index===1?a:index===2?b:.55*a+.45*b;
  return Number(((thermal?.05:.015)+value+(index===0?0:.002*Math.sin(x/13))).toFixed(4));
 };
 const points=Array.from({length:n},(_,i)=>{const x=first+i*step;return {x,y:signal(x)};});
 return {method:modelId+'/'+ch,pair,ch,s,condition,points,xUnit:thermal?'°C':'cm⁻¹',unit:thermal?'W/g':'AU',protocol:thermal?'Simulasi heat flow spesifik, arah endotermik positif':'Simulasi absorbansi ATR terhadap bilangan gelombang'};
}

