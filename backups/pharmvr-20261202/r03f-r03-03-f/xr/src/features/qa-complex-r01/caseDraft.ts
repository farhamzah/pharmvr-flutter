import definition from './caseDefinition.json';
import {caseDocuments} from './roomScenarios';
export type Mode = 'Training' | 'Practice' | 'Assessment';
export type CaseState = {
 local_case_id:string; case_id:string; case_version:string; mode:Mode; actor_role:string; status:string;
 persistence:'LOCAL_NONPERSISTENT_DEMO'; definition:any; modules:{id:string;status:string;detail:string}[];
 reviewed_documents:Record<string,string>; completed_steps:string[]; evidence:Record<string,any>;
 revision:number; events:{id:number;type:string;accepted:boolean;timestamp:string;role:string;case_version:string}[];
 feedback:string|null; rubric:null; readback_at:string;
};
export function createDraft(mode:Mode):CaseState {
 return {local_case_id:'SYN-QA-'+crypto.randomUUID(),case_id:definition.case_id,case_version:definition.version,mode,
  actor_role:'SIMULATED_QA_LEARNER',status:'REVIEW_REQUIRED',persistence:'LOCAL_NONPERSISTENT_DEMO',definition,
  modules:definition.modules.map(module=>({...module})),reviewed_documents:{},completed_steps:[],evidence:{},revision:0,
  events:[],feedback:null,rubric:null,readback_at:new Date().toISOString()};
}
const areas:Record<string,string>={document_reviewed:'documents',deviation_assessed:'deviation',packaging_reconciled:'deviation',risk_assessment_recorded:'deviation',capa_drafted:'deviation',change_assessed:'change',validation_reviewed:'validation',audit_reviewed:'audit',qa_training_decision_recorded:'batch',reflection_recorded:'batch'};
/** Reuse the authored prototype case rules for a local educational draft, never server authority. */
function rejection(state:CaseState,type:string,data:Record<string,any>,area:string):string|null {
 const has=(step:string)=>state.completed_steps.includes(step),docs=state.reviewed_documents;
 const text=(key:string,min:number)=>typeof data[key]==='string'&&data[key].trim().length>=min&&data[key].length<=3000;
 if(type==='release_batch')return 'Pelulusan produk nyata tidak tersedia. Kasus ini hanya latihan lokal.';
 if(!areas[type]||areas[type]!==area)return 'Lakukan kajian di workstation yang sesuai.';
 if(state.status==='HOLD')return 'Rekomendasi latihan sudah dikunci. Investigasi masih terbuka; tidak ada pelulusan produk.';
 if(type==='document_reviewed'){
  const doc=definition.documents.find(doc=>doc.id===data.evidence_id);
  if(!doc||data.version!==doc.version)return 'Dokumen atau versi tidak sesuai dengan bukti kasus latihan.';
  if(data.disposition!==(doc.valid?'reviewed':'historical_rejected'))return 'Versi historis tidak dapat menjadi dasar keputusan aktif.';
 }
 if(type==='deviation_assessed'){
  if(!docs.bmr||!docs.engineering||!docs.packaging)return 'Tinjau BMR, log Engineering dan rekonsiliasi kemasan dahulu.';
  if(data.classification!=='process_and_packaging'||!text('justification',40))return 'Kajian harus mencakup bukti proses dan kemasan beserta alasan.';
 }
 if(type==='packaging_reconciled'){
  if(!docs.packaging)return 'Baca rekaman bahan kemas terlebih dahulu.';
  for(const[name,p]of Object.entries(definition.packaging))if(data[name+'_delta']!==p.issued-p.used-p.rejected-p.returned)return 'Perhitungan selisih tidak sesuai; periksa seluruh komponen.';
  if(data.investigate!==true||!text('justification',30))return 'Selisih perlu hitung ulang dan investigasi terdokumentasi.';
 }
 if(type==='risk_assessment_recorded'){
  if(!has('deviation_assessed')||!has('packaging_reconciled'))return 'Lengkapi triage dan rekonsiliasi sebelum QRM.';
  if(!['major','critical'].includes(data.rating)||!text('justification',50))return 'Jelaskan risiko terhadap bukti proses dan ketertelusuran.';
 }
 if(type==='capa_drafted'){
  if(!has('risk_assessment_recorded'))return 'Tinjau risiko sebelum menyusun CAPA.';
  if(['containment','root_cause','actions','effectiveness'].some(key=>!text(key,35)))return 'Lengkapi containment, hipotesis, tindakan dan pemeriksaan efektivitas.';
  if(data.root_cause_status!=='hypothesis'||data.status!=='OPEN'||!text('owner',3))return 'Akar masalah masih hipotesis. CAPA harus OPEN dengan penanggung jawab.';
  const today=new Date().toISOString().slice(0,10),latest=new Date(Date.now()+180*86400000).toISOString().slice(0,10);
  if(typeof data.due_date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.due_date)||data.due_date<today||data.due_date>latest)return 'Gunakan target tindak lanjut dalam 180 hari ke depan.';
 }
 if(['change_assessed','validation_reviewed','audit_reviewed'].includes(type)&&(data.disposition!=='assessment_required'||!text('justification',35)))return 'Catat gap dan eskalasi kajian. Bukti yang belum lengkap tidak boleh ditutup.';
 if(type==='reflection_recorded'&&!text('reflection',50))return 'Refleksi harus menjelaskan fakta, ketidakpastian dan dampaknya.';
 if(type==='qa_training_decision_recorded'){
  if(data.decision!=='HOLD')return 'Investigasi kasus masih terbuka. Rekomendasi latihan belum dapat membebaskan batch.';
  if(caseDocuments.some(id=>!docs[id]))return 'Bukti dokumen belum lengkap.';
  if(['deviation_assessed','packaging_reconciled','risk_assessment_recorded','capa_drafted','change_assessed','validation_reviewed','audit_reviewed'].some(step=>!has(step)))return 'Lengkapi bukti dan kajian pendukung dahulu.';
  if(!text('justification',80)||!text('reflection',50))return 'Lengkapi justifikasi berbasis bukti dan refleksi ketidakpastian.';
 }
 return null;
}
export function applyDraft(state:CaseState,type:string,data:Record<string,any>,area:string):{state:CaseState;accepted:boolean} {
 const error=rejection(state,type,data,area),accepted=error===null,at=new Date().toISOString();
 const next:CaseState={...state,revision:state.revision+1,events:[...state.events,{id:state.revision+1,type,accepted,timestamp:at,role:'SIMULATED_QA_LEARNER',case_version:state.case_version}],readback_at:at,feedback:state.mode==='Assessment'&&error?null:error??'Kajian dicatat pada draf lokal; belum tersimpan di Laravel.'};
 if(accepted){
  next.evidence={...state.evidence,[type]:{...data}};next.completed_steps=[...new Set([...state.completed_steps,type])];
  if(type==='document_reviewed')next.reviewed_documents={...state.reviewed_documents,[data.evidence_id]:data.version};
  if(type==='qa_training_decision_recorded'){
   next.status='HOLD';next.modules=state.modules.map(module=>['PPIC','Gudang'].includes(module.id)?{...module,status:'HOLD',detail:'Proyeksi HOLD kasus sintetis ini saja; tidak mengubah data departemen nyata.'}:module);
  }
 }
 return {state:next,accepted};
}
