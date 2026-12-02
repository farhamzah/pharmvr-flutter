import {workspaceStorage} from '../eln-f/workspace';
import {advance,type Action,type S11Book} from '../particle-b06/study';
import {perform,startStudy,type Request,type Study,type Route} from '../particle-b02/experiment';

import {coat,type Book as CoatingBook,type CoatingEvent} from '../coating-b05/study';
import {capsule,indexCycle,type IndexAction,type Book,type CapsuleEvent} from '../capsule-b04/experiment';
export type Mode='Explorer'|'Training'|'Practice'|'Assessment';
export type Stage='blend'|'lubricate'|'tablet';
export type Formula='F-A'|'F-B';
export const formulas={
  'F-A':{external:.02,lubricant:.005,elastic:.7,adhesion:.28},
  'F-B':{external:.03,lubricant:0,elastic:.25,adhesion:.65}
} as const;
export type Recipe={profile?:'placebo-b07'; ipcMassMg?:number[]; trappedMg?:number; stage:Stage; source:string; grams:number; formula:Formula; weighed:number; excipientLot:string;
  density:number; bin:number; rpm:number; minutes:number; sample:number; loss:number; locked:boolean; clean:boolean; identity:boolean;
  loaded:boolean; tooling:'B'|'D'; diameter:number; depth:number; pre:number; force:number; turns:number; ipcs:number; note:string};
import type {PilotRegistration} from '../development-d/notebook';
export type Origin={independent?:true;route:Route; grams:number; density:number; lot:string;development?:PilotRegistration};
type DomainEvent={id:string;kind:'capsule-index';request:IndexAction}|{id:string; kind:'particle'; request:Request}|{id:string;kind:'development'; request:Recipe}|CapsuleEvent|CoatingEvent|{id:string;kind:'engineering';request:Action};
export type Event=DomainEvent&{localContext?:{mode:Exclude<Mode,'Explorer'>;authority:'local-placebo';academic:false}};
export function withLearningMode(event:Event,mode:Mode):Event{
  if(mode==='Explorer')throw Error('Explorer hanya untuk inspeksi.');
  return {...event,localContext:{mode,authority:'local-placebo',academic:false}};
}
export type Log={version:1;origin:Origin;events:Event[]};
export type Lot={id:string; parent:string; remaining:number; mass:number; condition:string; formula:Formula; core:number; lubeExposure:number};
export type Reading={massMg:number; thicknessMm:number; breakingN:number};
export type Result={samplingSites?:{id:string;position:string;response:number}[]; trappedMg?:number; unusedMg?:number; mechanisms?:string[]; id:string; parent:string; stage:Stage; formula:Formula; input:number; addition:number; loss:number; sample:number;
  rest:number; saleable:number; rejected:number; goodCount:number; rejectCount:number; sampleCount:number; evidence:string;
  readings:Reading[]; assays:number[]; rsd:number|null; outcome:string; note:string; settings:Recipe};
export type State={study:Study;lots:Lot[];results:Result[];capsules:Book;coating:CoatingBook;engineering:S11Book};
const assert=(ok:unknown,message:string)=>{if(!ok)throw Error(message);};
const mg=(g:number)=>Math.round(g*1000);
const rounded=(n:number,places=2)=>Number(n.toFixed(places));
function receivingStudy(o:Origin):Study{
  const d=o.development;
  if(!d)return o.independent?{profile:'RND-B/1.0',route:o.route,lot:o.lot,density:o.density,materials:[],transfers:[]}:startStudy(o.route,o.grams,o.density,o.lot);
  assert(!o.independent&&d.version==='D-PILOT-ISSUE/1'&&d.pilotLot===o.lot&&d.sourceLot===d.formula.lot&&d.formulaId===d.formula.id&&d.mode===d.formula.authorMode&&o.route==='langsung','Identitas transaksi penyerahan formulasi tidak sesuai.');
  assert(Number.isInteger(o.grams)&&o.grams>0&&o.grams<=100&&d.reservedMassMg===o.grams*1000&&d.batchMg===d.portionsMg+d.reservedMassMg&&Number.isFinite(o.density)&&o.density>0,'Massa penerimaan harus sesuai sisa serbuk terukur.');
  return {profile:'RND-B/1.0',route:o.route,lot:o.lot,density:o.density,materials:[{id:o.lot+'/01',lot:o.lot,parent:d.sourceContainer,condition:'premiks',grams:o.grams,remaining:o.grams,water:0}],transfers:[]};
}
export function initial(o:Origin):State{return {engineering:{runs:[]},study:receivingStudy(o),lots:[],results:[],capsules:{runs:[]},coating:{runs:[],samples:[]}};}
export function sources(s:State,stage:Stage){
  if(stage==='blend')return s.study.materials.filter(m=>m.remaining>0&&(
    s.study.route==='langsung'&&['premiks','umpan kempa langsung'].includes(m.condition)||
    s.study.route==='basah'&&['granul endpoint lokal','granul hasil mill'].includes(m.condition)||
    s.study.route==='kering'&&m.condition==='granul hasil mill')).map(m=>({id:m.id,grams:m.remaining,condition:m.condition}));
  return s.lots.filter(m=>m.remaining>0&&(stage==='lubricate'?m.condition==='campuran fase luar':
      m.condition==='siap kempa')).map(m=>({id:m.id,grams:m.remaining/1000,condition:m.condition}));
}
export function target(s:State,q:Recipe){
  if(q.stage==='tablet')return 0;
  if(q.stage==='blend')return rounded(q.grams*formulas[q.formula].external,3);
  const p=s.lots.find(l=>l.id===q.source);
  return p?rounded((q.grams*1000/p.mass)*p.core*formulas[p.formula].lubricant/1000,3):0;
}
export function develop(s:State,q:Recipe):State{
  const eligible=sources(s,q.stage).find(m=>m.id===q.source);
  assert(eligible,'Pilih wadah yang memenuhi tahap dan jalur ini.');
  const input=mg(q.grams),addition=mg(q.weighed),loss=mg(q.loss),sample=mg(q.sample);
  assert(Object.values(q).every(v=>typeof v!=='number'||Number.isFinite(v)),'Lengkapi semua angka percobaan.');
  assert([q.grams,q.weighed,q.loss,q.sample].every(v=>v>=0&&Math.abs(mg(v)-v*1000)<1e-6),'Catat massa per 0,001 g.');
  assert(input>0&&input<=mg(eligible!.grams),'Muatan melebihi sisa wadah.');
  assert(q.identity&&q.clean&&q.loaded&&q.locked,'Periksa identitas dan kebersihan, masukkan bahan, lalu kunci pengaman.');
  assert(q.note.trim().length>=4,'Catat tujuan, diagnosis atau alasan koreksi.');
  const parent=s.lots.find(l=>l.id===q.source);
  assert(!parent||parent.formula===q.formula,'Identitas formula harus mengikuti wadah sumber.');
  const f=formulas[q.formula];assert(f,'Profil formula tidak dikenal.');
  const id=s.study.lot+'/BD'+String(s.results.length+1).padStart(2,'0');
  const r:Result={id,parent:q.source,stage:q.stage,formula:q.formula,input,addition,loss,sample,rest:0,saleable:0,rejected:0,goodCount:0,rejectCount:0,sampleCount:0,
    evidence:'SIM-B03/1 · neraca mg',readings:[],assays:[],rsd:null,outcome:'',note:q.note,settings:{...q}};
  let state=s.study;
  let lots=s.lots.map(l=>l.id===q.source?{...l,remaining:l.remaining-input}:l);
  if(!parent)state={...state,materials:state.materials.map(m=>m.id===q.source?{...m,remaining:rounded(m.remaining-q.grams,3)}:m)};
  if(q.stage!=='tablet'){
    assert(Math.abs(addition-mg(target(s,q)))<=1,'Periksa kembali perhitungan dan hasil timbangan fase luar.');
    assert(q.excipientLot.trim().length>=2&&addition>0,'Catat lot eksipien atau pelumas yang ditimbang.');
    assert(q.bin===5&&q.density>0,'Periksa identitas wadah dan densitas curah.');
    const fill=(input+addition)/1e6/q.density/q.bin;
    assert(fill>=.18&&fill<=.75,'Tingkat pengisian di luar jendela trial pendidikan 18–75%. Sesuaikan alikuot atau wadah.');
    assert(q.rpm>=10&&q.rpm<=50&&q.minutes>0&&q.minutes<=60,'Periksa kecepatan dan waktu percobaan LM 40.');
    assert(sample>=3&&sample+loss<input+addition,'Timbang sampel gabungan tiga posisi dan kehilangan.');
    const exp=q.rpm*q.minutes,spread=(q.formula==='F-A'?16:24)/(1+exp/40)+Math.abs(fill-.45)*2;
    r.assays=[-1,.2,.8].map(v=>rounded(100+v*spread));
    if(q.profile==='placebo-b07')r.samplingSites=r.assays.map((response,i)=>({id:id+'/P'+(i+1),position:['Atas','Tengah','Bawah'][i],response}));
    const mean=r.assays.reduce((a,b)=>a+b,0)/3;
    r.rsd=rounded(100*Math.sqrt(r.assays.reduce((a,b)=>a+(b-mean)**2,0)/2)/mean);
    r.rest=input+addition-loss-sample;
    const condition=q.stage==='blend'&&f.lubricant>0?'campuran fase luar':'siap kempa';
    const exposure=q.stage==='lubricate'?exp:0;
    r.outcome=condition+(exposure>140?' · tanda risiko pelumasan berlebih dalam model':'');
    const core=parent?Math.round(parent.core*input/parent.mass):input;
    lots=[...lots,{id,parent:q.source,mass:r.rest,remaining:r.rest,condition,formula:q.formula,core:Math.round(core*r.rest/(input+addition)),lubeExposure:exposure}];
  }else{
    assert(parent&&addition===0&&sample===0,'Gunakan campuran siap kempa. Sampel IPC dihitung dalam unit tablet.');
    const d=q.diameter;
    assert((q.tooling==='B'||q.tooling==='D')&&d>=4&&d<=(q.tooling==='D'?25:16),'Diameter tidak sesuai konfigurasi tooling.');
    assert(q.depth>=2&&q.depth<=16&&q.density>0&&q.density<=2,'Periksa kedalaman pengisian dan densitas.');
    assert(q.pre>0&&q.pre<=10&&q.force>=q.pre&&q.force<=60,'Periksa pasangan gaya prakompresi dan kompresi utama.');
    assert(q.rpm>=20&&q.rpm<=(q.tooling==='D'?60:120),'Kecepatan melampaui rentang konfigurasi.');
    assert(Number.isInteger(q.turns)&&q.turns>=1&&q.turns<=1000&&Number.isInteger(q.ipcs)&&q.ipcs>=1,'Masukkan putaran utuh dan jumlah sampel IPC.');
    const stations=q.tooling==='D'?8:10, area=Math.PI*d*d/4;
    let ancestor=parent!.parent;
    for(let n=0;n<s.lots.length;n++){const lot=s.lots.find(l=>l.id===ancestor);if(!lot)break;ancestor=lot.parent;}
    const feed=s.study.materials.find(m=>m.id===ancestor);
    assert(feed,'Asal campuran tidak dapat ditelusuri ke trial partikel.');
    const moisture=feed!.grams?feed!.water/feed!.grams:0;
    const routeFlow=s.study.route==='kering'?.985:s.study.route==='langsung'?.965:1;
    r.evidence+=' · bahan '+feed!.id+' · '+feed!.condition+' · densitas '+q.density+' kg/L · air model '+rounded(moisture*100)+'% bb';
    const flow=routeFlow*(1-Math.min(.06,moisture))*(q.formula==='F-A'?.96:.9)*(1-(q.rpm-20)*.0015);
    const unit=Math.max(1,Math.round(area*q.depth*q.density*flow));
    const capRisk=Math.min(.65,Math.max(0,(q.rpm/70+q.force/55-q.pre/7-1)*f.elastic));
    const stickRisk=Math.min(.6,Math.max(0,(q.force/55+.15-(parent!.lubeExposure>0?.28:.1)) * f.adhesion+Math.min(.08,moisture)));
    const count=q.turns*stations;
    assert(count*unit+loss<=input,'Bahan tidak cukup untuk jumlah putaran dan massa tablet ini.');
    r.rejectCount=Math.floor(count*Math.max(capRisk,stickRisk));
    assert(q.ipcs<=count-r.rejectCount,'Jumlah sampel IPC melebihi tablet utuh yang tersedia.');
    r.sampleCount=q.ipcs;r.goodCount=count-r.rejectCount-q.ipcs;
    r.sample=q.ipcs*unit;r.saleable=r.goodCount*unit;r.rejected=r.rejectCount*unit;r.rest=input-count*unit-loss;
    const strength=(q.formula==='F-A'?68:44)*(1-Math.exp(-q.force/19))*(1-.0016*(q.rpm-20))*(parent!.lubeExposure>140?.72:1);
    const thickness=Math.max(1.4,q.depth*flow*(.69-.12*(1-Math.exp(-q.force/15))));
    r.readings=Array.from({length:q.ipcs},(_,i)=>({massMg:unit,thicknessMm:rounded(thickness*(1+.008*Math.sin(i+1))),breakingN:rounded(strength*(1+.025*Math.sin(i+1)),1)}));
    if(q.profile==='placebo-b07'){
      if(q.ipcMassMg!==undefined){
        assert(Array.isArray(q.ipcMassMg)&&q.ipcMassMg.length===q.ipcs&&q.ipcMassMg.every(v=>Number.isSafeInteger(v)&&v>0),'Catat satu massa IPC positif (mg) per tablet sampel.');
        r.sample=q.ipcMassMg.reduce((a,b)=>a+b,0);
        r.rest=input-r.loss-r.saleable-r.rejected-r.sample;
        assert(r.rest>=0,'Massa sampel yang dicatat melampaui bahan tersisa.');
        r.readings=r.readings.map((reading,i)=>({...reading,massMg:q.ipcMassMg![i]}));
      }
      if(q.trappedMg!==undefined){
        assert(Number.isSafeInteger(q.trappedMg)&&q.trappedMg>=0&&q.trappedMg<=r.rest,'Massa tertahan harus dapat direkonsiliasi dengan saldo terpisah dari kehilangan.');
        r.trappedMg=q.trappedMg;r.unusedMg=r.rest-q.trappedMg;
      }
      r.mechanisms=[...(capRisk>0?['capping']:[]),...(stickRisk>0?['sticking']:[])];
      r.evidence+=' · '+q.profile+(q.ipcMassMg?' · massa IPC contoh dicatat per unit':' · massa IPC nominal seragam')+' · respons mekanis simulasi';
    }
    r.outcome=r.rejectCount?(capRisk>stickRisk?'Capping model · periksa udara terperangkap, waktu tinggal dan prakompresi.':'Sticking model · periksa sifat bahan, kondisi permukaan punch dan pelumasan.'):'Tablet teramati utuh pada kondisi model.';
    if(r.rest)lots.push({id,parent:q.source,condition:q.profile==='placebo-b07'?'saldo percobaan · karantina':'sisa mesin · karantina',mass:r.rest,remaining:r.rest,formula:q.formula,core:0,lubeExposure:parent!.lubeExposure});
  }
  assert(r.input+r.addition===r.saleable+r.rejected+r.sample+r.rest+r.loss,'Neraca massa belum tertutup.');
  return {...s,study:state,lots,results:[...s.results,r]};
}
export function replay(log:Log){
  assert(log.version===1&&Array.isArray(log.events),'Versi jurnal tidak didukung.');
  let s=initial(log.origin);const seen=new Set<string>();
  for(const event of log.events){
    if(log.origin.development)assert(event.localContext?.mode===log.origin.development.mode,'Mode transaksi harus mengikuti mode pembuatan lot dari formulasi.');
    assert(event.id&&!seen.has(event.id),'Identitas transaksi ganda.');seen.add(event.id);
    if(event.kind==='particle')s={...s,study:perform(s.study,event.request)};
    else if(event.kind==='capsule-index')s=indexCycle(s,event.request);
    else if(event.kind==='engineering')s=advance(s,event.request);
    else if(event.kind==='coating')s=coat(s,event.request);
    else if(event.kind==='capsule')s=capsule(s,event.request);
    else if(event.kind==='development')s=develop(s,event.request);
    else throw Error('Jenis transaksi tidak dikenal.');
  }
  return s;
}
export const journalKey='pharmvr.rnd.b03.local.v1';
export function readLog():Log|null{
  const raw=workspaceStorage.getItem(journalKey);if(!raw)return null;
  const log=JSON.parse(raw) as Log;replay(log);return log;
}
export async function saveLog(previous:Log|null,next:Log|null){
  if(!navigator.locks)throw Error('Penyimpanan terkunci memerlukan localhost pada peramban yang mendukung Web Locks.');
  return navigator.locks.request(journalKey,()=>{
    if(JSON.stringify(readLog())!==JSON.stringify(previous))throw Error('Trial berubah di tab lain. Muat ulang sebelum melanjutkan.');
    if(next){
      if(previous?.origin.development||next.origin.development)assert(previous&&JSON.stringify(previous.origin)===JSON.stringify(next.origin)&&next.events.length>=previous.events.length&&previous.events.every((e,i)=>JSON.stringify(e)===JSON.stringify(next.events[i])),'Asal dan histori transaksi lot formulasi harus dipertahankan.');
      replay(next);workspaceStorage.setItem(journalKey,JSON.stringify(next));
    }
    else if(previous){
      workspaceStorage.setItem(journalKey+'.archive.'+previous.origin.lot,JSON.stringify(previous));
      workspaceStorage.removeItem(journalKey);
    }
  });
}

