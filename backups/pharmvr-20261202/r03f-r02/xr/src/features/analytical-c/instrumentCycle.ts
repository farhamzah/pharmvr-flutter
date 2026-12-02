import type {Raw,StationId} from './methods';

export const consoleTools={
 dissolution:{guard:'Posisi kepala pengaduk',open:'Angkat kepala pengaduk',close:'Turunkan dan kunci kepala',failure:'Kepala pengaduk terangkat. Motor tertahan.',ready:'Kepala terkunci'},
 hplc:{guard:'Jalur injeksi',open:'Buka pintu autosampler',close:'Tutup pintu autosampler',failure:'Pintu autosampler terbuka. Injeksi tertahan.',ready:'Autosampler tertutup'},
 uv:{guard:'Kompartemen optik',open:'Buka tutup kompartemen',close:'Tutup kompartemen optik',failure:'Kompartemen kuvet terbuka. Akuisisi tertahan.',ready:'Kompartemen tertutup'},
} as const;
export type ElectronicTool=keyof typeof consoleTools;
export function electronic(id:StationId):id is ElectronicTool{return Object.hasOwn(consoleTools,id);}
export type InstrumentAudit={version:1;elapsedSeconds:number;actions:{kind:'trip'|'correct';seconds:number;note:string}[]};
export type GateAction='trip'|'close'|'correct';
export type InstrumentGate={open:boolean;alarm:boolean;trace:InstrumentAudit};
export function transitionGate(before:InstrumentGate|undefined,action:GateAction,seconds:number,note:string):InstrumentGate{
 const previous=before??{open:false,alarm:false,trace:{version:1,elapsedSeconds:0,actions:[]}};
 if(!Number.isInteger(seconds)||seconds<previous.trace.elapsedSeconds||!note.trim())throw Error('Waktu operasi atau catatan koreksi tidak sah.');
 if(action==='trip'&&previous.open||action==='close'&&!previous.open||action==='correct'&&(previous.open||!previous.alarm))throw Error('Urutan interlock tidak sesuai dengan keadaan instrumen tersimpan.');
 const actions=action==='close'?[...previous.trace.actions]:[...previous.trace.actions,{kind:action,seconds,note:note.trim()}];
 return {open:action==='trip',alarm:action!=='correct',trace:{version:1,elapsedSeconds:seconds,actions}};
}
export function operatingReadout(id:ElectronicTool,raw:Raw,elapsed:number,running:boolean,hold:boolean){
 if(id==='dissolution'){
  const rpm=Number(raw.rpm),target=Number.isFinite(rpm)&&rpm>0?rpm:0;
  return {target:target?target+' rpm · '+(raw.temp||'—')+' °C':'Belum dipilih',actual:(running&&!hold?target:0)+' rpm · gerak poros model',channel:'Suhu aktual berasal dari pembacaan sampel yang dicatat.'};
 }
 if(id==='hplc')return {target:'Urutan akuisisi standar dan sampel',actual:hold?'Injektor terkunci':running?'Siklus injeksi / akuisisi':'Injektor diam',channel:'Waktu retensi dan area berasal dari lembar akuisisi.'};
 return {target:raw.wavelength?raw.wavelength+' nm':'Pilih panjang gelombang metode',actual:hold?'Lintasan optik terbuka':running?'Pembacaan optik aktif':'Pembacaan berhenti',channel:'Absorbansi berasal dari lembar blanko, standar dan sampel.'};
}
