import {workspaceStorage} from '../eln-f/workspace';
import {stabilitySources,allowedMethods} from '../stability-e/archive';
import {validateAction,checkStoredLedger} from './domainChecks';
import {calculate, COMPARISON_VERSION,datasetVersion,demand,exampleRaw,METHODS,type Form,type Raw,type Result,type StationId} from './methods';
import {journalKey,readLog,replay,type Log} from '../tablet-b03/trial';
import {massAt,outputs} from '../coating-b05/study';
import type {Mode} from '../tablet-b03/trial';
export type TrialMode=Exclude<Mode,'Explorer'>;
export type {Form,Raw,StationId} from './methods';
export type Source={id:string;parent:string;condition:string;massMg:number|null;units:number|null;purpose:string;form:Form;sourceMode?:TrialMode;formulaKey?:string;formulaTime?:string;projectKey?:string;provenance:'pilot-local'|'synthetic-analytical'|'stability-local';modelVersion:string;originLot:string;group?:'coating'|'particle'|'engineering';datasetId?:string};
export type ReceiptSource=Source;
export type Observed=Pick<Source,'id'|'parent'|'originLot'|'condition'|'massMg'|'units'|'purpose'>&{methodVersion:string};
export type Sample={id:string;source:Source;status:'diterima'|'digunakan'|'selesai diuji'|'ditinjau';remainingMg:number|null;remainingUnits:number|null;station:StationId;methodVersion:string};
import {electronic,transitionGate,type GateAction,type InstrumentGate,type InstrumentAudit} from './instrumentCycle';
export type Test={id:string;sampleId:string;station:StationId;methodVersion:string;sourceId:string;mode?:TrialMode;datasetId?:string;observationOrigin?:'synthetic-reference'|'learner-entered-local'|'pilot-placebo-observation'|'stability-learner-observation';status:'digunakan'|'selesai diuji'|'ditinjau';quantity:number;issuedMg:number|null;firstUnit:number|null;unitIds:string[];raw?:Raw;result?:Result;interpretation?:string;reviewNote?:string;instrument?:InstrumentAudit;instrumentGate?:InstrumentGate};
type Hold={sourceId:string;station:StationId;reason:string;observed:Observed;at:string};
export type Action={type:'receive';sourceId:string;observed:Observed;station:StationId}|{type:'use';sampleId:string;station:StationId;quantity:number;mode:TrialMode}|{type:'instrument';testId:string;station:StationId;mode:TrialMode;kind:GateAction;seconds:number;note:string}|{type:'finish';testId:string;raw:Raw;interpretation:string;mode:TrialMode;instrument?:InstrumentAudit}|{type:'review';testId:string;note:string};
type Audit={id:string;type:Action['type'];at:string;ref:string;payload:string;authority:'local-training'};
export type Ledger={schema:'PHVR-ANALYTICAL-LOCAL/1';samples:Sample[];tests:Test[];holds:Hold[];events:Audit[]};
export const LEDGER_KEY='pharmvr.rnd.analytical.c.v1';
/** Records issued before mode tracking keep unknown provenance and resume with independent controls. */
export function pendingMode(ledger:Ledger):TrialMode|null{
 const test=ledger.tests.find(t=>t.status==='digunakan');
 return test?(test.mode??'Assessment'):null;
}
export function emptyLedger():Ledger{return {schema:'PHVR-ANALYTICAL-LOCAL/1',samples:[],tests:[],holds:[],events:[]};}
export function fixtures():Source[]{
 const cases:[Form,string,number|null,number|null,StationId[]][]=[
  ['powder','Serbuk contoh tersimpan',null,120000,['flow','density','sieve','lod']],
  ['granule','Granul contoh kering',null,120000,['flow','density','sieve','lod','dissolution']],
  ['tablet','Tablet contoh utuh',30,7500,['visual','balance','dimensions','breaking','friability','disintegration','dissolution']],
  ['capsule','Kapsul contoh utuh',30,10290,['visual','balance','capsule','disintegration','dissolution']],
  ['dispersion','Vial preparasi larutan contoh',5,null,['hplc','uv']]
 ];
 return cases.flatMap(([form,condition,units,massMg,ids])=>ids.map(station=>{
  const version=datasetVersion(station,form);
  const parent=(version===COMPARISON_VERSION?'SIM-D/':'SIM-C/')+form.toUpperCase(),id=parent+'/'+station.toUpperCase(),datasetId=version+'/'+form+'/'+station;
  return {id,parent,originLot:parent,condition,massMg,units,purpose:station,form,provenance:'synthetic-analytical' as const,modelVersion:version,datasetId};
 }));
}
const reserved=(id:string)=>'R03C:receive:'+id;
export function pilotSources(log:Log):Source[]{
 const st=replay(log),originLot=st.study.lot,records:Source[]=[];
 const base={originLot,sourceMode:log.origin.development?.mode,provenance:'pilot-local' as const};
 for(const t of st.study.transfers){
  if(t.destination!=='as'||!t.fractions)continue;
  t.fractions.forEach((g,i)=>{if(g>0)records.push({...base,group:'particle',id:t.child+'/F'+(i+1),parent:t.child,condition:'Fraksi '+(i+1)+' setelah pengayakan',massMg:g*1000,units:null,purpose:'S06 · karakterisasi fraksi',form:st.study.route==='langsung'?'powder':'granule',modelVersion:st.study.profile});});
 }
 for(const run of st.engineering.runs)for(const a of run.samples){
  if(a.purpose==='Retain'||a.purpose.startsWith('S14'))continue;
  records.push({...base,group:'engineering',id:a.id,parent:run.id+'/B',condition:run.plan.method==='wurster'?'Granul placebo bersalut':'Partikel placebo hasil tangkap',massMg:a.mg,units:null,purpose:a.purpose,form:run.plan.method==='wurster'?'granule':'powder',modelVersion:run.profile});
 }
 const products=outputs(st);
 for(const a of st.coating.samples){
  if(a.purpose==='Retain')continue;
  const prior=log.events.find(e=>e.id===reserved(a.id));
  const owned=prior?.kind==='coating'&&prior.request.act==='consume'&&prior.request.sample===a.id;
  if(a.status!=='disiapkan'&&!(a.status==='digunakan'&&owned))continue;
  const p=products.find(o=>o.id===a.source);if(!p)continue;
  const coat=st.coating.runs.find(r=>r.id===a.source),cap=st.capsules.runs.find(r=>r.testSample===a.source),core=st.results.find(r=>r.id===a.source);
  const modelVersion=coat?[coat.profile,coat.plan.growth].filter(Boolean).join('/'):cap?'B04/'+(cap.plan.sampling??'legacy-good-units'):'B03/'+(core?.settings.profile??'legacy-v1');
  records.push({...base,group:'coating',id:a.id,parent:a.source,condition:p.kind,massMg:a.massMg,units:a.count,purpose:a.purpose,form:p.kind==='IPC kapsul'?'capsule':'tablet',modelVersion});
 }
 return records;
}
export function readSources():Source[]{const log=readLog();return [...(log?pilotSources(log):[]),...fixtures(),...stabilitySources()];}
export function observedFor(s:Source,station:StationId):Observed{
 return {id:s.id,parent:s.parent,originLot:s.originLot,condition:s.condition,massMg:s.massMg,units:s.units,purpose:s.purpose,methodVersion:METHODS[station].version};
}
export function compatible(s:Source,k:StationId){
 if(s.provenance==='stability-local')return s.purpose===k&&allowedMethods(s.form).includes(k);
 if(!METHODS[k]?.forms.includes(s.form))return false;
 if(s.provenance==='synthetic-analytical')return s.purpose===k;
 const module=METHODS[k].module;
 if(s.purpose==='Disolusi'||s.purpose.startsWith('S12'))return k==='dissolution';
 if(s.purpose==='Waktu hancur')return k==='disintegration';
 if(s.purpose==='Fisik'||s.purpose.startsWith('S09'))return module==='S09'&&k!=='disintegration';
 return s.purpose.startsWith('S06')&&module==='S06';
}
export function readLedger():Ledger{
 const saved=workspaceStorage.getItem(LEDGER_KEY);if(!saved)return emptyLedger();
 const l:Ledger=JSON.parse(saved);demand(l.schema==='PHVR-ANALYTICAL-LOCAL/1'&&Array.isArray(l.samples)&&Array.isArray(l.tests)&&Array.isArray(l.holds)&&Array.isArray(l.events),'Versi atau struktur jurnal analitik tidak cocok.');checkStoredLedger(l);return l;
}
export function recommendedQuantity(station:StationId,raw:Raw=exampleRaw(station),form:Form=METHODS[station].forms[0]){
 const count=(key:string)=>raw[key]?.split(',').length||1;
 if(['tablet','capsule','suppository','ovule'].includes(form)){
  const key=({visual:'marks',balance:'masses',dimensions:'thickness',breaking:'forces',capsule:'gross',disintegration:'times'} as Partial<Record<StationId,string>>)[station];
  return key?count(key):station==='friability'?Number(raw.count):1;
 }
 if(['flow','density','sieve'].includes(station))return Math.round(Number(raw.mass)*1000);
 if(station==='lod')return Math.round((Number(raw.wet)-Number(raw.tare))*1000);
 if(form==='granule'&&station==='dissolution')return Number(raw.portionMg);
 return 1;
}
const keyList: (keyof Observed)[]=['id','parent','originLot','condition','massMg','units','purpose','methodVersion'];
export function advanceLedger(before:Ledger,action:Action,sources:Source[],eventId:string,at:string):Ledger{
 validateAction(action);
 const payload=JSON.stringify(action);
 const previous=before.events.find(e=>e.id===eventId);
 if(previous){demand(previous.payload===payload,'ID transaksi sudah terpakai untuk isi lain.');return before;}
 demand(eventId.length>0&&!Number.isNaN(Date.parse(at)),'ID atau waktu event tidak sah.');
 const out:Ledger={...before,samples:before.samples.map(s=>({...s})),tests:before.tests.map(t=>({...t})),holds:[...before.holds],events:[...before.events]};let ref='';
 if(action.type==='receive'){
  const {sourceId,station,observed}=action,source=sources.find(s=>s.id===sourceId);ref=sourceId;demand(METHODS[station],'Metode tidak tersedia.');
  const want=source&&observedFor(source,station),bad=want?keyList.filter(k=>want[k]!==observed[k]):['sumber tidak tersedia'];
  if(source&&!compatible(source,station))bad.push('tujuan/metode');
  if(!source||bad.length){out.holds.push({sourceId,station,observed:{...observed},reason:'HOLD · '+bad.join(', '),at});}
  else{
   demand(!out.samples.some(s=>s.id===sourceId),'Alikuot telah diterima. Periksa jurnal.');
   out.samples.push({id:source.id,source:{...source},station,methodVersion:METHODS[station].version,status:'diterima',remainingMg:source.massMg,remainingUnits:source.units});
  }
 }else if(action.type==='use'){
  const {sampleId,station,quantity}=action,s=out.samples.find(v=>v.id===sampleId);
  const lockedMode=pendingMode(out);
  demand(!lockedMode||action.mode===lockedMode,'Selesaikan percobaan aktif sebelum mengganti mode pengujian.');
  demand(s&&s.station===station&&compatible(s.source,station),'Sampel/tujuan tidak cocok dengan metode rencana.');
  demand(Number.isSafeInteger(quantity)&&quantity>0,'Jumlah pemakaian harus bilangan bulat positif dalam mg atau unit.');
  demand(!out.tests.some(t=>t.sampleId===sampleId&&t.status==='digunakan'),'Selesaikan pengujian aktif sebelum mengeluarkan alikuot berikut.');
  demand(!s.source.sourceMode||action.mode===s.source.sourceMode,'Gunakan mode sumber saat pengujian.');
  const amount=s.remainingUnits??s.remainingMg;demand(amount!==null&&quantity<=amount,'Jumlah melebihi saldo atau sampel sudah dikonsumsi.');
  const firstUnit=s.source.units===null?null:s.source.units-s.remainingUnits!+1;
  const issuedMg=s.source.units===null?quantity:s.source.massMg===null?null:massAt(s.source.massMg,s.source.units,firstUnit!-1,quantity);
  if(s.remainingMg!==null&&issuedMg!==null)s.remainingMg-=issuedMg;if(s.remainingUnits!==null)s.remainingUnits-=quantity;
  const id=sampleId+'/C-T'+(out.tests.filter(t=>t.sampleId===sampleId).length+1);
  const unitIds=firstUnit===null?[]:Array.from({length:quantity},(_,i)=>sampleId+'/U'+(firstUnit+i));
  out.tests.push({id,sampleId,sourceId:s.source.id,station,methodVersion:s.methodVersion,mode:action.mode,datasetId:s.source.datasetId,quantity,firstUnit,unitIds,issuedMg,status:'digunakan'});s.status='digunakan';ref=id;
 }else if(action.type==='instrument'){
  const t=out.tests.find(v=>v.id===action.testId);demand(t&&t.status==='digunakan'&&t.station===action.station&&electronic(t.station),'Interlock tidak terikat pada pengujian aktif ini.');
  demand((t.mode??'Assessment')===action.mode,'Mode interlock harus mengikuti percobaan.');
  t.instrumentGate=transitionGate(t.instrumentGate,action.kind,action.seconds,action.note);ref=t.id;
 }else if(action.type==='finish'||action.type==='review'){
  const t=out.tests.find(v=>v.id===action.testId);demand(t,'Pengujian tidak ditemukan.');const s=out.samples.find(v=>v.id===t.sampleId)!;ref=t.id;
  if(action.type==='review'){
   demand(t.status==='selesai diuji'&&action.note.trim().length>=4,'Periksa hasil lebih dahulu dan masukkan catatan telaah.');t.status='ditinjau';t.reviewNote=action.note.trim();
  }else{
   demand(!s.source.sourceMode||s.source.sourceMode===action.mode,'Mode bukti harus sama dengan mode pembentukan sumber.');
   demand(action.mode===(t.mode??'Assessment'),'Lanjutkan pengujian dalam mode saat alikuot dikeluarkan.');
   demand(t.status==='digunakan'&&action.interpretation.trim().length>=4,'Perlu transaksi penggunaan aktif dan interpretasi mandiri.');
   const raw={...action.raw},k=t.station;
   if(k==='dissolution'&&s.source.provenance!=='synthetic-analytical')demand(!raw.concentrations?.trim()&&!raw.dose?.trim(),'Lot placebo hanya mendukung operasi dan sampling. Konsentrasi memerlukan dataset analit terpisah.');
   if(k==='dissolution'&&s.source.provenance==='synthetic-analytical')demand(raw.concentrations?.trim()&&raw.dose?.trim(),'Lengkapi data analit dari berkas contoh yang ditetapkan.');
   const result=calculate(k,raw);
   const looseGranule=k==='dissolution'&&s.source.form==='granule';
   if(looseGranule&&raw.dose?.trim())demand(Number(raw.dose)<=t.quantity,'Analit acuan melebihi massa granul yang disampling.');
   if(s.source.units!==null||looseGranule||['flow','density','sieve','lod'].includes(k))demand(t.quantity===recommendedQuantity(k,raw,s.source.form),'Jumlah unit atau massa pengukuran berbeda dari alikuot yang dikeluarkan.');
   const reference=s.source.datasetId?exampleRaw(k,s.source.form,s.source.datasetId):null;
   t.observationOrigin=s.source.provenance==='stability-local'?'stability-learner-observation':!reference?'pilot-placebo-observation':METHODS[k].fields.every(f=>raw[f.key]===reference[f.key])?'synthetic-reference':'learner-entered-local';
   if(t.instrumentGate)demand(!t.instrumentGate.alarm&&action.instrument&&action.instrument.elapsedSeconds>=t.instrumentGate.trace.elapsedSeconds&&JSON.stringify(action.instrument.actions)===JSON.stringify(t.instrumentGate.trace.actions),'Interlock atau jejak koreksi percobaan belum diselesaikan.');
   if(action.instrument)t.instrument=structuredClone(action.instrument);
   t.raw=raw;t.result=result;t.interpretation=action.interpretation.trim();t.status='selesai diuji';
   if(!METHODS[k].destructive){if(s.remainingMg!==null&&t.issuedMg!==null)s.remainingMg+=t.issuedMg;if(s.remainingUnits!==null)s.remainingUnits+=t.quantity;}
  }
  const all=out.tests.filter(v=>v.sampleId===s.id);
  s.status=all.some(v=>v.status==='digunakan')?'digunakan':all.every(v=>v.status==='ditinjau')?'ditinjau':'selesai diuji';
 }else throw Error('Transisi belum diotorisasi. Validasi ahli memerlukan kewenangan terpisah.');
 out.events.push({id:eventId,type:action.type,at,ref,payload,authority:'local-training'});return out;
}
export async function mutate(action:Action,eventId=crypto.randomUUID() as string):Promise<Ledger>{
 demand(navigator.locks,'Gunakan localhost atau HTTPS dengan dukungan Web Locks.');
 return navigator.locks.request(journalKey,()=>navigator.locks.request(LEDGER_KEY,()=>{
  const before=readLedger(),log=readLog(),sources=[...(log?pilotSources(log):[]),...fixtures(),...stabilitySources()],next=advanceLedger(before,action,sources,eventId,new Date().toISOString());
  if(next===before)return before;
  if(action.type==='receive'&&log&&next.samples.length>before.samples.length){
   const s=next.samples.at(-1)!.source;
   if(s.group==='coating'&&!log.events.some(e=>e.id===reserved(s.id))){
    const outgoing:Log={...log,events:[...log.events,{id:reserved(s.id),kind:'coating',request:{act:'consume',sample:s.id}}]};
    replay(outgoing);workspaceStorage.setItem(journalKey,JSON.stringify(outgoing));
   }
  }
  workspaceStorage.setItem(LEDGER_KEY,JSON.stringify(next));return next;
 }));
}
export function coverage(l:Ledger,mode?:Mode){
 const done=l.tests.filter(t=>t.result&&t.status!=='digunakan'&&(!mode||t.mode===mode)&&l.samples.find(s=>s.id===t.sampleId)?.source.provenance!=='stability-local');
 const form=(t:Test)=>l.samples.find(s=>s.id===t.sampleId)!.source.form;
 const s06=new Set(done.filter(t=>METHODS[t.station].module==='S06').map(t=>t.station));
 const s06ByForm=Object.fromEntries(['powder','granule'].map(f=>[f,[...new Set(done.filter(t=>METHODS[t.station].module==='S06'&&form(t)===f).map(t=>t.station))]])) as Record<'powder'|'granule',StationId[]>;
 const s09=done.filter(t=>METHODS[t.station].module==='S09'&&(t.station!=='balance'||form(t)==='tablet'));
 const groups:Partial<Record<StationId,string>>={visual:'visual',balance:'mass',capsule:'mass',dimensions:'thickness',breaking:'hardness',friability:'friability',disintegration:'disintegration'};
 const s09Methods=[...new Set(s09.map(t=>groups[t.station]!))],s09Forms=[...new Set(s09.map(form))];
 const profiles=done.filter(t=>t.station==='dissolution'&&t.result?.series?.length);
 const s12Forms=[...new Set(profiles.map(form))];
 const s12Pair=s12Forms.includes('tablet')&&s12Forms.includes('capsule');
 const s12Complete=s12Pair&&s12Forms.includes('granule');
 return {s06:[...s06],s06ByForm,s06Complete:s06ByForm.powder.length===4&&s06ByForm.granule.length===4,s09Methods,s09Forms,s09Complete:s09Methods.length>=5&&s09Forms.includes('tablet')&&s09Forms.includes('capsule'),s12Forms,s12Pair,s12ThreeFormsLocal:s12Complete,s12Complete,serverEvidence:'unlinked' as const,official:false};
}
