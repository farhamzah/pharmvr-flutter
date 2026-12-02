import {readLedger} from '../analytical-c/ledger';
import {findPilotRegistration,type Formula,type Project} from '../development-d/notebook';
import type {TrialMode} from '../analytical-c/ledger';
import {must,decisions,topics,type Archive,type Transfer} from './archive';

export function snapshot(p:Project,f:Formula,mode:TrialMode,b:Archive){
 const ledger=readLedger();
 const studies=b.studies.filter(s=>s.project===p.id&&s.formula===f.id&&s.formulaTime===f.at&&s.mode===mode);
 const pulls=new Set(studies.flatMap(s=>s.pulls.map(r=>r.id)));
 const stabilityResults=ledger.tests.filter(t=>pulls.has(t.sampleId)&&t.result&&t.mode===mode)
  .map(t=>({id:t.id,sample:t.sampleId,method:t.methodVersion,source:t.observationOrigin,raw:t.raw,results:t.result,reason:t.interpretation}));
 const pilot=findPilotRegistration(f,mode);
 const formulaHistory=p.formulas.map(v=>({id:v.id,at:v.at,ingredient:v.ingredient,base:v.base,percent:v.percent,lot:v.lot,cqa:v.cqa,target:v.target}));
 return {authority:'R&D · telaah lokal',project:p.id,formula:{...f},formulaHistory,risk:p.risks.filter(r=>r.formula===f.id),
  experiments:p.experiments.filter(x=>x.formula===f.id&&x.mode===mode&&x.report).map(x=>({id:x.run.id,method:x.run.caseId,report:x.report,prediction:x.prediction,...(x.portionPlan?{portionPlan:x.portionPlan}:{}),portions:x.portions,results:x.run.facts})),
  preform:p.studies.filter(s=>s.formula===f.id&&s.mode===mode&&s.argument).map(s=>({id:s.id,method:s.data.map(d=>d.method).filter((v,i,a)=>i===a.indexOf(v)),pair:s.pair,argument:s.argument,next:s.next})),
  pilot:pilot??null, pilotResults:p.links.filter(l=>l.projectFormula===f.id&&l.mode===mode&&pilot&&l.lot===pilot.pilotLot&&l.study===pilot.studyId&&l.experiment===pilot.experimentId),
  stability:studies.map(s=>({id:s.id,lot:s.lot,source:s.origin,originRun:s.originRun,originContainer:s.originContainer,condition:[s.temp,s.rh],protocol:[s.toleranceC,s.toleranceRH],mode:s.mode,hour:s.hour,observations:s.readings.length,alarms:s.alarms,pulls:s.pulls,retain:s.retain,interpretation:s.interpretation})),stabilityResults};
}
type Packet=ReturnType<typeof snapshot>;
export function evidenceForTopic(packet:unknown,topic:string):string[]{
 const p=packet as Packet;
 if(!p?.formula||!Array.isArray(p.experiments)||!Array.isArray(p.preform))return [];
 const results=[...p.stabilityResults.map(r=>r.id),...p.pilotResults.map(r=>r.test)];
 if(topic==='Fasilitas')return [...p.stability.map(s=>s.id),...(p.pilot?[p.pilot.pilotLot]:[])];
 if(topic==='Peralatan')return [...p.experiments.map(x=>x.id),...(p.pilot?[p.pilot.pilotLot]:[])];
 if(topic==='Metode analitik')return [...results,...p.preform.map(x=>x.id)];
 if(topic==='Dokumentasi')return [p.formula.id,...results];
 if(topic==='Risiko scale-up')return [...p.risk.map(r=>r.at),...(p.pilot?[p.pilot.pilotLot]:[])];
 return [];
}
export function issueDossier(b:Archive,p:Project,f:Formula,mode:TrialMode,from:string,to:string,author:string,objective:string){
 must(f.authorMode===mode,'Gunakan versi formula pada mode penyusunan dossier.');
 must([from,to,author,objective].every(v=>v.trim().length>=2)&&from.trim().toLowerCase()!==to.trim().toLowerCase(),'Identifikasi unit pengirim, penerima yang berbeda, penyusun, dan tujuan transfer.');
 const packet=snapshot(p,f,mode,b);
 must(packet.experiments.length+packet.preform.length+packet.stabilityResults.length>0,'Sertakan bukti eksperimen sebelum menerbitkan dossier pengirim.');
 const d={id:'TT-'+crypto.randomUUID(),at:new Date().toISOString(),project:p.id,formula:f.id,formulaTime:f.at,mode,sending:from.trim(),receiving:to.trim(),author:author.trim(),objective:objective.trim(),packet};
 (b.dossiers??=[]).push(d);return d;
}
export function reviewDossier(b:Archive,p:Project,f:Formula,mode:TrialMode,id:string,reviewer:string,decision:string,rationale:string,residual:string,control:string,next:string,gaps:Transfer['gaps']){
 const d=b.dossiers?.find(x=>x.id===id&&x.formula===f.id&&x.formulaTime===f.at&&x.project===p.id&&x.mode===mode);
 must(d&&!b.transfers.some(t=>t.dossier===id),'Pilih dossier terbuka pada versi dan mode ini.');
 must([reviewer,rationale,residual,control,next].every(v=>v.trim().length>=3)&&reviewer.trim().toLowerCase()!==d.author.toLowerCase(),'Isi penelaah penerima yang berbeda, alasan, risiko residual, kendali dan tindak lanjut.');
 must(decisions.includes(decision)&&topics.every(topic=>gaps.some(g=>g.topic===topic&&['Siap','Butuh verifikasi','Ada gap'].includes(g.status)&&g.basis.trim().length>=3)),'Catat status dan dasar penilaian kelima aspek kesiapan.');
 const current=snapshot(p,f,mode,b);
 if(decision==='Ajukan transfer teknologi'){
  must(JSON.stringify(d.packet)===JSON.stringify(current),'Data berubah sejak pengirim membekukan dossier. Terbitkan versi baru sebelum pengajuan.');
  must(current.risk.length&&current.preform.length&&current.experiments.length&&current.pilot&&current.pilotResults.length&&current.stabilityResults.length&&current.stability.length&&current.stability.every(s=>s.interpretation&&s.alarms.every(a=>a.closed!=null)),'Pengajuan memerlukan bukti desain, studi, pembentukan lot, LIMS serta evaluasi stabilitas yang lengkap.');
  must(current.stability.some(s=>s.originRun===current.pilot?.experimentId&&current.stabilityResults.some(r=>s.pulls.some(t=>t.id===r.sample))),'Sertakan studi stabilitas dari percobaan pembentuk lot Pilot yang sama dan hasil LIMS terkait.');
  const source=current.experiments.find(x=>x.id===current.pilot?.experimentId);
  if(source?.portions)must(source.portionPlan&&source.portions.review?.outsideCount===0,'Pengajuan tertahan. Telaah variasi unit pada profil formula dan tindak lanjuti unit menyimpang dalam trial baru.');
  must(topics.every(t=>gaps.some(g=>g.topic===t&&!!g.evidenceRef&&evidenceForTopic(d.packet,t).includes(g.evidenceRef))),'Sertakan rujukan bukti dossier yang sesuai untuk setiap aspek kesiapan.');
  must(gaps.every(g=>g.status==='Siap'),'Pengajuan transfer tertahan karena kesiapan unit penerima masih terbuka.');
 }
 b.transfers.push({id:'TT-R-'+crypto.randomUUID(),dossier:id,at:new Date().toISOString(),project:p.id,formula:f.id,formulaTime:f.at,mode,sending:d.sending,receiving:d.receiving,reviewer,decision,rationale,residual,control,next,gaps:gaps.map(x=>({...x})),packet:d.packet});
}

