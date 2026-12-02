import {workspaceStorage} from '../eln-f/workspace';
import {startPractice,performOperation,resolveDeviation,type PracticeRun} from '../rd-wave6-activities/practiceRun';
import type {ActivityId} from '../rd-wave6-activities/catalog';
import {protocols,materials,scan,specimens,pairs,powderProtocol,type Channel,type Pair,type Sample} from './science';
import {journalKey,readLog,replay,type Log} from '../tablet-b03/trial';
import {readLedger,pilotSources} from '../analytical-c/ledger';
export type Mode='Explorer'|'Training'|'Practice'|'Assessment';
export const KEY='pharmvr.formulation.d/1';
export type Formula={id:string;at:string;brief:string;target:string;cqa:string;ingredient:string;base:string;percent:number;lot:string;authorMode:Mode;materialLots?:{ingredient:string;base:string}};
type Risk={cma:string;cpp:string;hypothesis:string;priority:string;control:string};
export type Experiment={run:PracticeRun;formula:string;formulaSnapshot?:Formula;mode:Mode;report?:string;prediction?:string;portionPlan?:{targetG:number;limitPercent:number;profile:string;at:string};portions?:{method:string;source:string;containers:{id:string;g:number}[];unallocatedG:number;review?:import('./portionReview').PortionReview}};
export type PilotRegistration={version:'D-PILOT-ISSUE/1';at:string;projectId:string;formulaId:string;formula:Formula;experimentId:string;studyId:string;study:{pair:Pair;lotA:string;lotB:string;condition:string;preparation:string;controls:string[];argument:string;next:string};sourceLot:string;sourceContainer:string;pilotLot:string;reservedMassMg:number;batchMg:number;portionsMg:number;mode:Exclude<Mode,'Explorer'>;authority:'local-placebo'};
export type Study={id:string;formula:string;mode:Mode;pair:Pair;lotA:string;lotB:string;condition:string;preparation:string;data:ReturnType<typeof scan>[];argument?:string;next?:string};
export type Project={id:string;formulas:Formula[];risks:(Risk&{formula:string;at:string})[];experiments:Experiment[];studies:Study[];links:ReturnType<typeof evidence>[];notes:{at:string;formula:string;mode:Mode;decision:string;reason:string;references:string[]}[]};
export type Notebook={schema:1;revision:number;projects:Project[]};
export function readBook():Notebook{const s=workspaceStorage.getItem(KEY);if(!s)return {schema:1,revision:0,projects:[]};const book=JSON.parse(s);if(book.schema!==1||!Number.isInteger(book.revision)||!Array.isArray(book.projects))throw Error('Format jurnal perangkat belum dikenali.');return book;}
const check=(value:unknown,message:string)=>{if(!value)throw Error(message);};
export async function transact(rev:number,fn:(book:Notebook)=>void){
 const apply=()=>{const book=readBook();check(book.revision===rev,'Jurnal berubah di tab lain. Muat catatan terbaru sebelum melanjutkan.');fn(book);book.revision++;workspaceStorage.setItem(KEY,JSON.stringify(book));return book;};
 if(!navigator.locks)throw Error('Penyimpanan percobaan memerlukan dukungan penguncian browser lokal.');return navigator.locks.request(KEY,apply);
}
export const now=()=>new Date().toISOString();
export const unique=()=>crypto.randomUUID().slice(0,12);
export function revise(book:Notebook,id:string,f:Omit<Formula,'id'|'at'>){
 check(/^[\w.-]{2,48}$/.test(id)&&/^[\w./-]{2,80}$/.test(f.lot),'Masukkan ID proyek dan lot yang dapat ditelusuri.');
 check(f.target.trim()&&f.brief.trim()&&f.cqa.trim(),'Isi brief, QTPP dan CQA.');check(materials.some(m=>m.id===f.ingredient&&m.kind!=='Kemasan')&&materials.some(m=>m.id===f.base&&m.kind!=='Kemasan')&&f.ingredient!==f.base,'Pilih dua bahan berbeda.');
 check(Number.isFinite(f.percent)&&f.percent>0&&f.percent<100,'Persen massa komponen pertama harus antara 0 dan 100; komponen kedua melengkapi hingga 100%.');
 let p=book.projects.find(p=>p.id===id);if(!p){p={id,formulas:[],risks:[],experiments:[],studies:[],links:[],notes:[]};book.projects.push(p);}
 const materialLots=f.materialLots??{ingredient:materials.find(m=>m.id===f.ingredient)!.lot,base:materials.find(m=>m.id===f.base)!.lot};
 check(!!materialLots.ingredient.trim()&&!!materialLots.base.trim(),'Identifikasi kedua lot bahan sebelum menyimpan formula.');
 p.formulas.push({...f,materialLots:{...materialLots},id:id+'/F'+(p.formulas.length+1),at:now()});return p;
}
export function saveRisk(p:Project,formula:string,r:Risk){check(Object.values(r).every(x=>x.trim()),'Lengkapi atribut bahan, parameter, prioritas, alasan dan strategi kendali.');p.risks.push({...r,formula,at:now()});}
export function beginRun(p:Project,f:Formula,id:ActivityId,mode:Mode,variant:'normal'|'deviation'){check(mode!=='Explorer'&&!!protocols[id],'Pilih mode operasional.');const run=startPractice(id,variant,unique());run.lotId=f.lot;
 check(f.authorMode===mode,'Mulai dengan versi formula yang dibuat dalam mode yang sama.');
 const x={run,formula:f.id,formulaSnapshot:{...f},mode};p.experiments.push(x);return x;}
export function stepRun(x:Experiment,mode:Mode,input:string,correction:string,prediction:string){
 check(x.mode===mode,'Mode percobaan terkunci.');const run=x.run,def=run.caseId==='S03-POWDER'&&x.formulaSnapshot?powderProtocol(x.formulaSnapshot.percent,run.lotId):protocols[run.caseId];check(run.phase!=='complete','Siklus telah selesai.');
 const op=def.operations[run.progress];
 if(run.phase==='held'){x.run=resolveDeviation(run,correction,undefined,def);return;}
 if(run.caseId==='S14-QBD'&&op.id==='confirm'){check(prediction.trim(),'Catat prediksi atau hipotesis sebelum membuka sampel konfirmasi.');}
 x.run=performOperation(run,op.id,input,undefined,def);
 if(x.run.progress>run.progress&&op.id==='confirm')x.prediction=prediction.trim();
}
export function recordPortions(x:Experiment,mode:Mode,input:string){
 check(x.mode===mode&&mode!=='Explorer'&&x.run.caseId==='S03-POWDER'&&x.run.phase==='complete'&&!x.portions,'Selesaikan satu pencampuran dan gunakan lot yang belum dibagi.');
 const tokens=input.trim().split(/\s+/);
 check(tokens.length===10&&tokens.every(t=>/^\d+(?:[.,]\d{1,3})?$/.test(t)),'Masukkan sepuluh massa positif dalam gram, dipisahkan spasi.');
 const mg=tokens.map(t=>Math.round(Number(t.replace(',','.'))*1000));
 const batch=Math.round(Number(x.run.facts['Massa serbuk (g)'])*1000),total=mg.reduce((a,b)=>a+b,0);
 check(mg.every(v=>Number.isSafeInteger(v)&&v>0)&&total<=batch,'Jumlah massa porsi harus berada dalam massa pulvis sumber.');
 const source=x.run.lotId+'/'+x.run.id;
 x.portions={method:'D-PORTION-LEARNER/2',source,containers:mg.map((mass,i)=>({id:source+'/P'+String(i+1).padStart(2,'0'),g:mass/1000})),unallocatedG:(batch-total)/1000};
}
export function registerStudy(p:Project,f:Formula,mode:Mode,pair:Pair,lotA:string,lotB:string,condition:string,preparation:string,identityA:string,identityB:string){
 check(mode===f.authorMode&&['awal','paparan'].includes(condition),'Periksa mode versi formula dan kondisi model.');
 check(pairs[pair]?.[0]===identityA.trim()&&pairs[pair]?.[1]===identityB.trim(),'Identitas pada label tidak cocok dengan pasangan studi. Periksa kembali wadah.');
 check(mode!=='Explorer'&&!!lotA.trim()&&!!lotB.trim()&&lotA.trim()!==lotB.trim()&&preparation.trim(),'Periksa kedua lot berbeda dan dokumentasikan penyiapan atau kontak.');
 const s:Study={id:f.id+'/K'+(p.studies.length+1),mode,formula:f.id,pair,lotA,lotB,condition,preparation,data:[]};p.studies.push(s);return s;
}
export function acquire(s:Study,ch:Channel,sample:Sample,mode:Mode){
 check(s.mode===mode&&!s.argument,'Studi ini terkunci atau sudah ditelaah.');const recorded=s.data.filter(d=>d.ch===ch);
 check(!recorded.some(d=>d.s===sample),'Pembacaan sudah tersimpan pada studi ini.');check(sample==='Blanko'||recorded.some(d=>d.s==='Blanko'),'Rekam baseline instrumen sebelum sampel.');
 if(sample==='Pasangan terpapar')check(specimens.slice(0,4).every(sp=>recorded.some(d=>d.s===sp)),'Ukur blanko, kedua komponen dan pasangan awal sebelum pasangan terpapar.');
 s.data.push(scan(s.pair,ch,sample,s.condition));
}
export function closeStudy(s:Study,mode:Mode,argument:string,next:string){
 check(!s.argument&&s.mode===mode&&argument.trim()&&next.trim(),'Sertakan argumentasi dengan keterbatasan dan pemeriksaan lanjutan.');
 check(['DSC','ATR-FTIR'].every(ch=>specimens.every(k=>s.data.some(d=>d.ch===ch&&d.s===k))),'Dua metode, blanko, komponen pembanding serta pasangan awal dan terpapar diperlukan untuk telaah ini.');
 s.argument=argument;s.next=next;
}
function logsFor(f:Formula):Log[]{
 const prefix=journalKey+'.archive.',keys=[journalKey];
 for(let i=0;i<workspaceStorage.length;i++){const key=workspaceStorage.key(i);if(key?.startsWith(prefix))keys.push(key);}
 const found=new Map<string,Log>();
 for(const key of keys){const raw=workspaceStorage.getItem(key);if(!raw)continue;
  const log=JSON.parse(raw) as Log,d=log.origin?.development;
  if(!d||d.formulaId!==f.id||key!==journalKey&&key!==prefix+log.origin.lot||JSON.stringify(d.formula)!==JSON.stringify(f))continue;
  replay(log);if(!found.has(log.origin.lot))found.set(log.origin.lot,log);
 }
 return [...found.values()];
}
export function findPilotRegistration(f:Formula,mode?:Mode,experimentId?:string){
 return logsFor(f).map(l=>l.origin.development!).find(v=>(!mode||v.mode===mode)&&(!experimentId||v.experimentId===experimentId))??null;
}
export async function createPilotFromFormula(revision:number,projectId:string,formulaId:string,studyId:string,experimentId:string,mode:Mode,density:number){
 if(!navigator.locks)throw Error('Pengiriman membutuhkan penguncian tab lokal.');
 return navigator.locks.request(KEY,()=>navigator.locks.request(journalKey,()=>{
  const b=readBook(),p=b.projects.find(v=>v.id===projectId),f=p?.formulas.find(v=>v.id===formulaId);
  if(!p||!f||mode==='Explorer'||f.authorMode!==mode)throw Error('Versi formula atau mode penyerahan tidak cocok.');
  const prior=logsFor(f).find(l=>l.origin.development!.experimentId===experimentId);
  if(prior){const d=prior.origin.development!;check(d.studyId===studyId&&d.mode===mode&&prior.origin.density===density,'Sisa ini sudah diterbitkan dengan kondisi lain.');return d;}
  check(b.revision===revision,'Jurnal berubah. Muat ulang sebelum mengirim.');
  const x=p.experiments.find(v=>v.run.id===experimentId),s=p.studies.find(v=>v.id===studyId);
  if(!x?.portions||!s?.argument||!s.next||x.formula!==f.id||s.formula!==f.id||s.mode!==mode||x.mode!==mode||JSON.stringify(x.formulaSnapshot)!==JSON.stringify(f)||x.run.phase!=='complete'||x.run.caseId!=='S03-POWDER')throw Error('Pilih studi tertelaah dan pulvis terukur dari versi formula serta mode yang sama.');
  const lots:Record<string,string|undefined>={[f.ingredient]:f.materialLots?.ingredient,[f.base]:f.materialLots?.base};
  check(s.pair==='Produk–kemasan'?s.lotA===f.lot:pairs[s.pair].every((m,i)=>lots[m]===([s.lotA,s.lotB][i])),'Identitas dan lot bahan atau lot produk studi tidak cocok dengan formula.');
  check(!readLog(),'Arsipkan trial Pilot aktif sebelum mengirim lot baru.');
  const batchMg=Math.round(Number(x.run.facts['Massa serbuk (g)'])*1000),portionsMg=x.portions.containers.reduce((sum,c)=>sum+Math.round(c.g*1000),0),reservedMassMg=Math.round(x.portions.unallocatedG*1000);
  check(x.portions.containers.length===10&&reservedMassMg>0&&reservedMassMg%1000===0&&batchMg===portionsMg+reservedMassMg,'Serahkan sisa tertimbang dalam gram bulat sesuai resolusi peralatan Pilot. Selisih atau pembulatan tidak diterima.');
  const pilotLot=f.id+'/PILOT-'+x.run.id;
  check(!workspaceStorage.getItem(journalKey+'.archive.'+pilotLot),'Identitas arsip Pilot sudah terpakai.');
  const d:PilotRegistration={version:'D-PILOT-ISSUE/1',at:now(),projectId,formulaId,formula:{...f},mode,pilotLot,experimentId,studyId,sourceLot:f.lot,sourceContainer:x.portions.source,batchMg,portionsMg,reservedMassMg,authority:'local-placebo',study:{pair:s.pair,lotA:s.lotA,lotB:s.lotB,condition:s.condition,preparation:s.preparation,controls:s.data.map(d=>d.method+' · '+d.s),argument:s.argument,next:s.next}};
  const log:Log={version:1,origin:{route:'langsung',grams:reservedMassMg/1000,density,lot:pilotLot,development:d},events:[]};
  replay(log);workspaceStorage.setItem(journalKey,JSON.stringify(log));return d;
 }));
}
export function eligibleResults(f:Formula,mode:Mode=f.authorMode){
 const ledger=readLedger(),sources=logsFor(f).filter(l=>l.origin.development!.mode===mode).flatMap(pilotSources);
 return ledger.tests.filter(t=>t.result&&t.mode===mode&&ledger.samples.some(s=>s.id===t.sampleId&&s.source.id===t.sourceId&&sources.some(src=>
  src.id===s.source.id&&src.originLot===s.source.originLot&&src.parent===s.source.parent&&src.provenance===s.source.provenance&&src.modelVersion===s.source.modelVersion&&src.condition===s.source.condition&&src.form===s.source.form&&src.purpose===s.source.purpose&&src.massMg===s.source.massMg&&src.units===s.source.units)));
}
export function evidence(f:Formula,testId:string,mode:Mode=f.authorMode){
 const t=eligibleResults(f,mode).find(t=>t.id===testId);
 const pilot=t&&logsFor(f).find(l=>pilotSources(l).some(src=>src.id===t.sourceId));
 if(!t?.result||!pilot)throw Error('Pilih satu hasil LIMS dengan jejak formula, lot, alikuot dan mode yang cocok.');
 const d=pilot.origin.development!;
 return {at:now(),projectFormula:f.id,lot:d.pilotLot,sourceLot:d.sourceLot,study:d.studyId,experiment:d.experimentId,pilotEvents:pilot.events.length,aliquot:t.sampleId,sourceAliquot:t.sourceId,test:t.id,method:t.methodVersion,source:t.observationOrigin,mode,status:t.status,values:t.result.values,raw:t.raw,interpretation:t.interpretation,authority:'local-observation' as const};
}

