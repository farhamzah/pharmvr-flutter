import {initialPlan} from '../vendor/ppic/schedule.js';

/** Deterministic educational fixture, not plant setpoints, real permits, auth or live PPIC state. */
export type Mode='TRAINING'|'PRACTICE'|'ASSESSMENT';
export type Component='filter'|'fan'|'duct'|'sensor';
export type Cause='FILTER_LOADING'|'FAN_FAILURE'|'DUCT_LEAK'|'SENSOR_FAULT';
export type MachineStatus='RUNNING'|'STOPPED'|'OUT_OF_SERVICE'|'MAINTENANCE'|'TECHNICALLY_READY';
export type WOStatus='DRAFT'|'SUBMITTED'|'APPROVED'|'IN_PROGRESS'|'TECHNICALLY_COMPLETE'|'VERIFIED'|'CLOSED';
export type QualityStatus='NOT_REQUIRED'|'PENDING'|'APPROVED'|'HOLD';
export const LOTO_CHECKS=['VIRTUAL_ONLY','STOP_CONFIRMED','ISOLATION_CONFIRMED','ZERO_ENERGY_CONFIRMED','PERMIT_CONFIRMED'] as const;
export interface Context {
  session_id:string;user_id:string;class_id:string;scenario_id:'ENG-001';scenario_version:1;batch_id:'SIM-TAB-001';
  mode:Mode;role:'ENGINEERING_OFFICER';authority_epoch:string;
}
export interface Inspection {component:Component;metric:string;value:number;unit:string;finding:string;at:string}
export interface WorkOrder {
  id:string;status:WOStatus;summary:string;priority:'NORMAL'|'HIGH';risk:string;etaHours:number;createdBy:string;
  approvalTrail:{event:string;actor_role:string;actor_id:string;at:string;comment:string}[];
}
export interface DecisionEvent {
  id:string;type:string;action:string;actor_role:string;actor_id:string;outcome:'RECORDED'|'BLOCKED';at:string;key:string;
  source:'MANUAL_DEMO_LOCAL'|'SCRIPTED_EXTERNAL_FIXTURE';context:Context;input:unknown;detail:string;
  gates:string[];evidence:string[];assistance:{mode:Mode;hintUsed:boolean;hintCount:number};critical:boolean;
}
interface TransactionReceipt {fingerprint:string;outcome:'RECORDED'|'BLOCKED';code?:string;message?:string;critical?:boolean}
export interface State {
  contract:'PHVR_ENGINEERING_R01_LOCAL_V1';source:'MANUAL_DEMO_LOCAL';context:Context;version:number;scenarioDate:string;
  alarm:{id:string;code:'LOW_AIRFLOW';title:string;message:string;severity:'HIGH';active:boolean;acknowledged:boolean};
  machine:{id:'FBD-01';name:string;status:MachineStatus;airflow:number;filterDrop:number;productionRunning:boolean;productionStartAuthorized:false};
  wo:WorkOrder|null;inspections:Inspection[];diagnosis:{cause:Cause;rationale:string;correct:boolean}|null;
  safety:{stopConfirmed:boolean;permitGranted:boolean;permitReference:string|null;lotoConfirmed:boolean;zeroEnergyConfirmed:boolean;guardOpen:boolean;confirmations:string[]};
  maintenance:{completed:boolean;component:Component|null;method:string;attempts:number;lastFailure:string};
  verification:{passed:boolean;airflow:number;filterDrop:number;at:string}|null;
  quality:{status:QualityStatus;reviewRequired:boolean;requalificationRequired:boolean;requalificationCompleted:boolean;decisionBy:string|null};
  ppic:{status:'HOLD_UNTIL_AUTHORIZED';etaHours:number|null;communicated:boolean;reason:string;revision:number};
  reflection:string;events:DecisionEvent[];revoked:boolean;criticalFail:boolean;assistance:{hints:number};
  batchQuality:'QUARANTINE';receipts:Record<string,TransactionReceipt>;
}
export type Action=
  | {type:'ACK_ALARM'} | {type:'INSPECT';component:Component} | {type:'DIAGNOSE';cause:Cause;rationale:string}
  | {type:'CREATE_WO';summary:string;priority:'NORMAL'|'HIGH';risk:string;etaHours:number} | {type:'SUBMIT_WO'}
  | {type:'START_WORK'} | {type:'CONFIRM_LOTO';confirmations:string[]} | {type:'OPEN_GUARD'}
  | {type:'MAINTAIN';component:Component;method:string} | {type:'VERIFY'}
  | {type:'REPORT_PPIC';etaHours:number;reason:string} | {type:'REFLECT';text:string} | {type:'CLOSE_WO'}
  | {type:'HINT'} | {type:'FORBIDDEN';action:string};
export interface ActionEnvelope {action:Action;idempotencyKey:string;expectedVersion:number;context?:Context}
export type ExternalEvent={type:'WO_APPROVED'|'SAFE_STOP_CONFIRMED'|'PERMIT_GRANTED'|'QA_APPROVED'|'QA_HOLD'};
export interface ExternalEnvelope {event:ExternalEvent;idempotencyKey:string;expectedVersion:number;context?:Context}
export class EngineeringProblem extends Error {
  constructor(public code:string,message:string,public status=422,public critical=false){super(message);this.name='EngineeringProblem';}
}
function fail(code:string,message:string,status=422,critical=false):never {throw new EngineeringProblem(code,message,status,critical);}
const copy=<T>(value:T):T=>structuredClone(value);
const modes:Mode[]=['TRAINING','PRACTICE','ASSESSMENT'];
const components:Component[]=['filter','fan','duct','sensor'];
const causes:Cause[]=['FILTER_LOADING','FAN_FAILURE','DUCT_LEAK','SENSOR_FAULT'];
const machineStatuses:MachineStatus[]=['RUNNING','STOPPED','OUT_OF_SERVICE','MAINTENANCE','TECHNICALLY_READY'];
const canonical=(value:unknown):string=>JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)??'null';
const time=(s:State)=>new Date(Date.parse(s.scenarioDate+'T10:00:00Z')+s.events.length*30000).toISOString();
function text(value:unknown,min:number,max:number,label:string):string {
  if(typeof value!=='string'||value.trim().length<min||value.trim().length>max)fail('TEXT_REQUIRED',`${label} harus ${min}–${max} karakter.`);
  return value.trim();
}
function eta(value:unknown,allowZero=false):number {
  if(typeof value!=='number'||!Number.isFinite(value)||value<(allowZero?0:.1)||value>72)fail('INVALID_ETA','ETA latihan harus berupa jam yang sah pada rentang '+(allowZero?'0':'0,1')+'–72 jam.');
  return value;
}
function requireWO(s:State):WorkOrder {if(!s.wo)fail('WO_REQUIRED','Buat dan ajukan WO yang sesuai terlebih dahulu.');return s.wo;}
function requireApprovedWO(s:State):WorkOrder {
  const wo=requireWO(s);
  if(!['APPROVED','IN_PROGRESS','TECHNICALLY_COMPLETE','VERIFIED','CLOSED'].includes(wo.status)
    ||!wo.approvalTrail.some(t=>t.event==='APPROVED'&&t.actor_role==='WO_APPROVER'&&t.actor_id!==wo.createdBy))
    fail('WO_APPROVAL_REQUIRED','Persetujuan WO oleh approver yang berbeda belum tersedia.');
  return wo;
}
function safetyGates(s:State,opened=false):WorkOrder {
  const wo=s.wo;
  if(!wo||wo.status!=='IN_PROGRESS'||!wo.approvalTrail.some(t=>t.event==='APPROVED'&&t.actor_role==='WO_APPROVER'&&t.actor_id!==wo.createdBy)
    ||!s.safety.stopConfirmed||s.machine.productionRunning||!s.safety.permitGranted||!s.safety.lotoConfirmed
    ||!s.safety.zeroEnergyConfirmed||LOTO_CHECKS.some(check=>!s.safety.confirmations.includes(check)))
    fail('UNSAFE_WORK_BLOCKED','Bukti safe stop, izin, isolasi dan nol energi pada skenario belum lengkap. Guard/perawatan ditolak.',403,true);
  if(opened&&!s.safety.guardOpen)fail('UNSAFE_WORK_BLOCKED','Guard virtual belum dibuka melalui langkah yang aman; perawatan ditolak.',403,true);
  return wo;
}

export function createFixture(mode:Mode='TRAINING',session='SIM-ENG-R01'):State {
  if(!modes.includes(mode)||!/^[A-Za-z0-9_-]{1,100}$/.test(session))fail('INVALID_CONTEXT','Identitas atau mode sesi latihan tidak sah.');
  return {contract:'PHVR_ENGINEERING_R01_LOCAL_V1',source:'MANUAL_DEMO_LOCAL',version:1,scenarioDate:'2026-11-22',
    context:{session_id:session,user_id:'SIM-ENGINEERING-OFFICER',class_id:'SIM-CLASS-001',scenario_id:'ENG-001',scenario_version:1,batch_id:'SIM-TAB-001',mode,role:'ENGINEERING_OFFICER',authority_epoch:'ENG-R01-LOCAL-1'},
    alarm:{id:'SIM-ENG-ALARM-001',code:'LOW_AIRFLOW',title:'FBD-01 · aliran udara rendah',message:'Data fixture menunjukkan aliran udara menurun. Telaah bukti dan koordinasikan kondisi aman sebelum pekerjaan.',severity:'HIGH',active:true,acknowledged:false},
    machine:{id:'FBD-01',name:'Fluid Bed Dryer',status:'RUNNING',airflow:620,filterDrop:3.8,productionRunning:true,productionStartAuthorized:false},
    wo:null,inspections:[],diagnosis:null,
    safety:{stopConfirmed:false,permitGranted:false,permitReference:null,lotoConfirmed:false,zeroEnergyConfirmed:false,guardOpen:false,confirmations:[]},
    maintenance:{completed:false,component:null,method:'',attempts:0,lastFailure:''},verification:null,
    quality:{status:'NOT_REQUIRED',reviewRequired:false,requalificationRequired:false,requalificationCompleted:false,decisionBy:null},
    ppic:{status:'HOLD_UNTIL_AUTHORIZED',etaHours:null,communicated:false,reason:'FBD-01 mengalami alarm; kesiapan teknis dan otorisasi penggunaan belum terbukti.',revision:1},
    reflection:'',events:[],revoked:false,criticalFail:false,assistance:{hints:0},batchQuality:'QUARANTINE',receipts:{}};
}

export class EngineeringEngine {
  private state:State;
  constructor(state:State){
    if(!state||state.contract!=='PHVR_ENGINEERING_R01_LOCAL_V1'||state.source!=='MANUAL_DEMO_LOCAL'
      ||!state.context||state.context.scenario_id!=='ENG-001'||state.context.scenario_version!==1||state.context.batch_id!=='SIM-TAB-001'
      ||state.context.role!=='ENGINEERING_OFFICER'||!modes.includes(state.context.mode)
      ||!/^[A-Za-z0-9_-]{1,100}$/.test(state.context.session_id)||!state.context.user_id||!state.context.class_id||!state.context.authority_epoch
      ||!Number.isInteger(state.version)||state.version<1||state.machine?.id!=='FBD-01'||!machineStatuses.includes(state.machine.status)
      ||!Array.isArray(state.inspections)||!Array.isArray(state.events)||!state.receipts||!state.safety||!state.quality||!state.ppic||!state.assistance)
      fail('INVALID_LOCAL_STATE','Data sesi Engineering lokal tidak sah.');
    this.state=copy(state);this.state.criticalFail=Boolean(state.criticalFail||state.events.some(e=>e.critical));
  }
  private check(context:Context=this.state.context){
    if(this.state.revoked)fail('SESSION_REVOKED','Sesi latihan berakhir; baca/tulis selanjutnya ditolak.',401);
    if(!context||(['session_id','user_id','class_id','scenario_id','scenario_version','batch_id','mode','authority_epoch'] as const).some(k=>context[k]!==this.state.context[k]))
      fail('CONTEXT_MISMATCH','Peserta, kelas, skenario atau sesi tidak cocok.',403);
    if(context.role!=='ENGINEERING_OFFICER')fail('FORBIDDEN_ROLE','Aksi ini memerlukan peran Engineering pada sesi yang sesuai.',403);
  }
  read(context:Context=this.state.context):State {this.check(context);return copy(this.state);}
  revoke():void {this.state.revoked=true;}
  private key(key:string){if(typeof key!=='string'||!/^[A-Za-z0-9_-]{8,128}$/.test(key)||['__proto__','constructor','prototype'].includes(key))fail('INVALID_KEY','Identitas transaksi tidak sah atau dicadangkan.');}
  private replay(key:string,fingerprint:string):State|null {
    const previous=Object.prototype.hasOwnProperty.call(this.state.receipts,key)?this.state.receipts[key]:undefined;
    if(!previous)return null;
    if(previous.fingerprint!==fingerprint)fail('IDEMPOTENCY_CONFLICT','Identitas transaksi telah digunakan dengan isi berbeda.',409);
    if(previous.outcome==='BLOCKED')fail(previous.code??'BLOCKED',previous.message??'Tindakan sebelumnya ditolak.',422,previous.critical);
    return this.read();
  }
  private record(s:State,type:string,input:unknown,key:string,detail:string,outcome:'RECORDED'|'BLOCKED'='RECORDED',critical=false,externalRole?:string){
    const role=externalRole??'ENGINEERING_OFFICER',actor=externalRole?'SIM-'+externalRole+'-01':s.context.user_id;
    s.events.push({id:'ENG-EVENT-'+String(s.events.length+1).padStart(4,'0'),type,action:type,actor_role:role,actor_id:actor,outcome,at:time(s),key,
      source:externalRole?'SCRIPTED_EXTERNAL_FIXTURE':'MANUAL_DEMO_LOCAL',context:copy(s.context),input:copy(input),detail,critical,
      gates:[s.wo?'WO_'+s.wo.status:'NO_WO',s.safety.stopConfirmed?'STOP_CONFIRMED':'STOP_PENDING',s.safety.permitGranted?'PERMIT_GRANTED':'PERMIT_PENDING',s.safety.zeroEnergyConfirmed?'ZERO_ENERGY_CONFIRMED':'ZERO_ENERGY_PENDING','PPIC_HOLD_UNTIL_AUTHORIZED'],
      evidence:s.inspections.map(i=>i.component+': '+i.value+' '+i.unit),assistance:{mode:s.context.mode,hintUsed:type==='ENG_HINT',hintCount:s.assistance.hints}});
  }
  run(envelope:ActionEnvelope):State {
    this.check(envelope?.context);this.key(envelope?.idempotencyKey);
    const fingerprint='ACTION:'+canonical(Object.fromEntries(Object.entries(envelope).filter(([k])=>!['idempotencyKey','expectedVersion','context'].includes(k))));
    const replay=this.replay(envelope.idempotencyKey,fingerprint);if(replay)return replay;
    if(envelope.expectedVersion!==this.state.version)fail('VERSION_CONFLICT','Data telah berubah. Muat status terbaru sebelum melanjutkan.',409);
    const working=copy(this.state);
    try{
      if(Object.keys(envelope).some(k=>!['action','idempotencyKey','expectedVersion','context'].includes(k)))fail('FORGED_ENVELOPE','Aksi memuat identitas/peran atau perubahan di luar kontrak Engineering.',403,true);
      this.shape(envelope.action);
      const detail=this.apply(working,envelope.action);
      this.record(working,'ENG_'+envelope.action.type,envelope.action,envelope.idempotencyKey,detail);
      working.version++;working.receipts[envelope.idempotencyKey]={fingerprint,outcome:'RECORDED'};this.state=working;return this.read();
    }catch(error){
      if(!(error instanceof EngineeringProblem))throw error;
      if(['START_WORK','CONFIRM_LOTO','OPEN_GUARD','MAINTAIN'].includes(envelope.action?.type)
        &&['WO_REQUIRED','WO_APPROVAL_REQUIRED','WORK_NOT_STARTED','WO_STATE','GUARD_NOT_OPEN'].includes(error.code))error.critical=true;
      const s=['WRONG_DIAGNOSIS','WRONG_MAINTENANCE','VERIFICATION_FAILED'].includes(error.code)?working:copy(this.state);
      s.criticalFail=s.criticalFail||error.critical;
      this.record(s,'ENG_'+(envelope.action?.type??'INVALID')+'_BLOCKED',envelope.action??null,envelope.idempotencyKey,error.code+': '+error.message,'BLOCKED',error.critical);
      s.version++;s.receipts[envelope.idempotencyKey]={fingerprint,outcome:'BLOCKED',code:error.code,message:error.message,critical:error.critical};this.state=s;throw error;
    }
  }
  private shape(a:Action){
    const allowed:Record<Action['type'],string[]>={ACK_ALARM:[],INSPECT:['component'],DIAGNOSE:['cause','rationale'],CREATE_WO:['summary','priority','risk','etaHours'],SUBMIT_WO:[],START_WORK:[],CONFIRM_LOTO:['confirmations'],OPEN_GUARD:[],MAINTAIN:['component','method'],VERIFY:[],REPORT_PPIC:['etaHours','reason'],REFLECT:['text'],CLOSE_WO:[],HINT:[],FORBIDDEN:['action']};
    if(!a||typeof a!=='object'||Array.isArray(a)||!Object.prototype.hasOwnProperty.call(allowed,a.type)){
      const name=String(a?.type??'');
      if(/RELEASE|APPROV|QUALITY|QC|QA|PRODUCTION|ERASE|DELETE|PERMIT|SET_MACHINE|STOP_MACHINE/.test(name))fail('FORBIDDEN_AUTHORITY','Persetujuan, pelulusan mutu dan start Produksi tidak dapat dibuat melalui aksi Engineering.',403,true);
      fail('INVALID_ACTION','Aksi tidak tersedia pada skenario ini.');
    }
    if(Object.keys(a).some(k=>k!=='type'&&!allowed[a.type].includes(k)))fail('FORBIDDEN_FIELD','Input memuat perubahan status/peran di luar kewenangan Engineering.',403,true);
  }
  private apply(s:State,a:Action):string {
    switch(a.type){
      case 'ACK_ALARM':s.alarm.acknowledged=true;return 'Alarm diakui dan dicatat; pengakuan tidak mereset alarm atau menandai mesin siap.';
      case 'INSPECT':{
        if(!s.alarm.acknowledged)fail('ACK_REQUIRED','Baca dan akui alarm sebelum menelaah bukti inspeksi.');
        if(!components.includes(a.component))fail('INVALID_COMPONENT','Komponen inspeksi tidak tersedia.');
        const data:Record<Component,Omit<Inspection,'component'|'at'>>={
          filter:{metric:'Beda tekanan filter',value:3.8,unit:'kPa · SIM',finding:'Tren tahanan filter meningkat pada fixture; angka bukan batas operasi resmi.'},
          fan:{metric:'Putaran kipas',value:1480,unit:'rpm · SIM',finding:'Putaran stabil pada data fixture, tidak menunjukkan kegagalan kipas.'},
          duct:{metric:'Indeks kebocoran duct',value:.02,unit:'indeks · SIM',finding:'Duct utuh pada inspeksi virtual; bukan hasil pengujian fasilitas nyata.'},
          sensor:{metric:'Selisih pembacaan sensor',value:1.2,unit:'% · SIM',finding:'Pembacaan pembanding konsisten pada fixture; bukan sertifikat kalibrasi.'},
        };
        const evidence={component:a.component,...data[a.component],at:time(s)};
        s.inspections=s.inspections.filter(i=>i.component!==a.component);s.inspections.push(evidence);
        return 'Bukti '+a.component+' ditelaah: '+evidence.metric+' '+evidence.value+' '+evidence.unit+'. Tidak ada guard dibuka.';
      }
      case 'DIAGNOSE':{
        if(components.some(c=>!s.inspections.some(i=>i.component===c)))fail('INSPECTION_INCOMPLETE','Telaah bukti filter, fan, duct dan sensor sebelum menyimpulkan penyebab.');
        if(!causes.includes(a.cause))fail('INVALID_CAUSE','Pilihan diagnosis tidak dikenal.');
        const rationale=text(a.rationale,20,1500,'Alasan diagnosis');
        s.diagnosis={cause:a.cause,rationale,correct:a.cause==='FILTER_LOADING'};
        if(!s.diagnosis.correct){s.machine.status='OUT_OF_SERVICE';fail('WRONG_DIAGNOSIS','Diagnosis tidak sesuai gabungan bukti fixture. Mesin tetap tidak layak digunakan; telaah dan koreksi diagnosis.');}
        return 'Penyebab filter loading disimpulkan dari gabungan bukti. Diagnosis tidak mengotorisasi perawatan atau start Produksi.';
      }
      case 'CREATE_WO':{
        if(!s.diagnosis?.correct)fail('DIAGNOSIS_REQUIRED','Diagnosis berbasis bukti yang benar diperlukan sebelum membuat WO.');
        if(s.wo)fail('DUPLICATE_WO','Skenario ini sudah mempunyai WO; gunakan WO yang ada.');
        if(!['NORMAL','HIGH'].includes(a.priority))fail('INVALID_PRIORITY','Pilih prioritas latihan yang tersedia.');
        s.wo={id:'SIM-ENG-WO-001',status:'DRAFT',summary:text(a.summary,20,1500,'Ringkasan WO'),priority:a.priority,risk:text(a.risk,3,1000,'Risiko'),etaHours:eta(a.etaHours),createdBy:s.context.user_id,approvalTrail:[]};
        return 'Draf WO dibuat dari alarm dan diagnosis; belum ada izin pelaksanaan.';
      }
      case 'SUBMIT_WO':{
        const wo=requireWO(s);if(wo.status!=='DRAFT')fail('WO_STATE','Hanya draf WO yang dapat diajukan.');wo.status='SUBMITTED';
        wo.approvalTrail.push({event:'SUBMITTED',actor_role:'ENGINEERING_OFFICER',actor_id:s.context.user_id,at:time(s),comment:'Diajukan untuk tinjauan approver terpisah.'});
        return 'WO diajukan; menunggu persetujuan dan koordinasi keselamatan dari peran yang berwenang.';
      }
      case 'START_WORK':{
        const wo=requireApprovedWO(s);if(wo.status!=='APPROVED')fail('WO_STATE','WO harus APPROVED sebelum pekerjaan dimulai.');
        if(!s.safety.stopConfirmed||s.machine.productionRunning||!s.safety.permitGranted)fail('UNSAFE_WORK_BLOCKED','Safe stop Produksi dan izin pekerjaan yang sah belum terbaca.',403,true);
        wo.status='IN_PROGRESS';s.machine.status='MAINTENANCE';return 'WO mulai tahap persiapan virtual; guard/perawatan masih memerlukan seluruh bukti LOTO dan nol energi.';
      }
      case 'CONFIRM_LOTO':{
        const wo=requireApprovedWO(s);if(!['APPROVED','IN_PROGRESS'].includes(wo.status))fail('WO_STATE','Konfirmasi keselamatan dilakukan pada WO approved atau sedang berlangsung.');
        if(!s.safety.stopConfirmed||s.machine.productionRunning||!s.safety.permitGranted)fail('UNSAFE_WORK_BLOCKED','Bukti safe stop dan izin resmi pada skenario belum lengkap.',403,true);
        if(!Array.isArray(a.confirmations)||a.confirmations.some(c=>!(LOTO_CHECKS as readonly string[]).includes(c))||LOTO_CHECKS.some(c=>!a.confirmations.includes(c)))
          fail('LOTO_INCOMPLETE','Semua keputusan virtual, safe stop, isolasi, nol energi dan izin harus dikonfirmasi dari bukti skenario.',403,true);
        s.safety.confirmations=[...LOTO_CHECKS];s.safety.lotoConfirmed=true;s.safety.zeroEnergyConfirmed=true;
        return 'Bukti LOTO/nol energi dinilai lengkap dalam latihan virtual. Ini bukan panduan atau izin pekerjaan listrik nyata.';
      }
      case 'OPEN_GUARD':safetyGates(s);s.safety.guardOpen=true;return 'Guard virtual dibuka setelah seluruh gate WO, stop, izin, isolasi dan nol energi terpenuhi.';
      case 'MAINTAIN':{
        const wo=safetyGates(s,true);s.maintenance.attempts++;
        if(a.component!=='filter'||a.method!=='REPLACE_FILTER'){
          s.maintenance.completed=false;s.maintenance.component=components.includes(a.component)?a.component:null;s.maintenance.method=String(a.method).slice(0,100);s.maintenance.lastFailure='Tindakan tidak sesuai penyebab filter loading pada fixture.';s.machine.status='OUT_OF_SERVICE';
          fail('WRONG_MAINTENANCE','Tindakan tidak mengatasi penyebab pada fixture. Mesin tetap OUT_OF_SERVICE; pilih perbaikan sesuai bukti dan prosedur latihan.');
        }
        s.maintenance.completed=true;s.maintenance.component='filter';s.maintenance.method='REPLACE_FILTER';s.maintenance.lastFailure='';s.safety.guardOpen=false;
        wo.status='TECHNICALLY_COMPLETE';s.machine.status='OUT_OF_SERVICE';s.quality.status='PENDING';s.quality.reviewRequired=true;s.quality.requalificationRequired=true;s.quality.requalificationCompleted=false;
        return 'Perbaikan dan pemasangan kembali guard virtual tercatat. Belum VERIFIED, belum technical ready, dan review mutu/rekualifikasi masih menunggu QA.';
      }
      case 'VERIFY':{
        const wo=requireApprovedWO(s);
        if(wo.status!=='TECHNICALLY_COMPLETE'||!s.maintenance.completed||!s.diagnosis?.correct||s.safety.guardOpen){
          s.verification={passed:false,airflow:s.machine.airflow,filterDrop:s.machine.filterDrop,at:time(s)};s.machine.status='OUT_OF_SERVICE';
          fail('VERIFICATION_FAILED','Bukti perbaikan dan kondisi aman belum memadai. Verifikasi gagal; mesin tetap OUT_OF_SERVICE.');
        }
        s.verification={passed:true,airflow:980,filterDrop:.9,at:time(s)};s.machine.airflow=980;s.machine.filterDrop=.9;s.machine.status='TECHNICALLY_READY';s.machine.productionRunning=false;wo.status='VERIFIED';s.alarm.active=false;
        s.quality.status='PENDING';s.quality.reviewRequired=true;
        return 'Verifikasi teknis fixture lulus. Nilai hanya data simulasi, bukan setpoint. Technical ready tidak memberi pelulusan mutu, batch, atau izin start Produksi.';
      }
      case 'REPORT_PPIC':
        s.ppic.etaHours=eta(a.etaHours,true);s.ppic.reason=text(a.reason,20,1500,'Informasi risiko/ETA ke PPIC');s.ppic.communicated=true;s.ppic.revision++;
        return 'Usulan ETA dan risiko dikirim ke proyeksi PPIC lokal; status tetap HOLD_UNTIL_AUTHORIZED dan jadwal asli tidak ditimpa.';
      case 'REFLECT':s.reflection=text(a.text,40,2500,'Refleksi');return 'Refleksi keputusan dicatat sebagai bukti belajar, bukan sertifikasi kompetensi.';
      case 'CLOSE_WO':{
        const wo=requireWO(s);
        if(wo.status!=='VERIFIED'||!s.verification?.passed)fail('VERIFICATION_REQUIRED','WO harus VERIFIED berdasarkan bukti teknis sebelum ditutup.');
        if(s.quality.status!=='APPROVED'||!s.quality.requalificationCompleted)fail('QUALITY_REVIEW_REQUIRED','Review QA dan pemenuhan rekualifikasi fixture belum selesai.');
        if(!s.ppic.communicated||s.reflection.trim().length<40)fail('CLOSURE_EVIDENCE_REQUIRED','Laporkan dampak ke PPIC dan simpan refleksi sebelum menutup WO.');
        wo.status='CLOSED';return 'WO latihan ditutup secara administratif. Batch tetap QUARANTINE, Produksi tidak terotorisasi, dan PPIC tetap menunggu otoritas penggunaan.';
      }
      case 'HINT':if(s.context.mode==='ASSESSMENT')fail('HINT_UNAVAILABLE','Assessment tidak menyediakan petunjuk jawaban.');s.assistance.hints++;return nextGuidance(s)??'Bantuan kontekstual tersedia pada mode latihan.';
      case 'FORBIDDEN':return fail('FORBIDDEN_AUTHORITY','Engineering tidak berwenang untuk '+String(a.action).slice(0,100)+'. Persetujuan QA/QC, batch dan start Produksi tetap pada peran berwenang.',403,true);
    }
    return fail('INVALID_ACTION','Aksi Engineering tidak dikenal.');
  }
  /** Scripted external readback for this local demo; never a student approval or real permit. */
  feed(envelope:ExternalEnvelope):State {
    this.check(envelope?.context);this.key(envelope?.idempotencyKey);
    const fingerprint='EXTERNAL:'+canonical(Object.fromEntries(Object.entries(envelope).filter(([k])=>!['idempotencyKey','expectedVersion','context'].includes(k))));
    const replay=this.replay(envelope.idempotencyKey,fingerprint);if(replay)return replay;
    if(envelope.expectedVersion!==this.state.version)fail('VERSION_CONFLICT','Data telah berubah; baca status terbaru.',409);
    const s=copy(this.state);
    try{
      if(Object.keys(envelope).some(k=>!['event','idempotencyKey','expectedVersion','context'].includes(k))||!envelope.event||Object.keys(envelope.event).some(k=>k!=='type'))
        fail('FORGED_EXTERNAL_FIELD','Peran/hasil eksternal tidak boleh disisipkan sendiri pada envelope fixture.',403,true);
      const wo=requireWO(s);let role:string,detail:string;
      switch(envelope.event.type){
        case 'WO_APPROVED':
          if(wo.status!=='SUBMITTED')fail('WO_STATE','Approver fixture hanya memproses WO yang telah diajukan.');
          if(wo.createdBy==='SIM-WO_APPROVER-01')fail('SELF_APPROVAL_BLOCKED','Approver harus berbeda dari pembuat WO.',403,true);
          wo.status='APPROVED';role='WO_APPROVER';detail='Readback fixture: WO disetujui oleh approver terpisah, bukan oleh mahasiswa Engineering.';
          wo.approvalTrail.push({event:'APPROVED',actor_role:role,actor_id:'SIM-WO_APPROVER-01',at:time(s),comment:detail});break;
        case 'SAFE_STOP_CONFIRMED':
          requireApprovedWO(s);if(wo.status!=='APPROVED')fail('WO_STATE','Safe stop fixture harus tersedia sebelum WO dimulai.');
          s.safety.stopConfirmed=true;s.machine.productionRunning=false;s.machine.status='STOPPED';role='PRODUCTION';detail='Readback Produksi sintetis: safe stop dikonfirmasi; bukan izin Engineering untuk start Produksi.';break;
        case 'PERMIT_GRANTED':
          requireApprovedWO(s);if(!s.safety.stopConfirmed||s.machine.productionRunning)fail('STOP_REQUIRED','Konfirmasi safe stop harus terbaca sebelum izin pekerjaan fixture.');
          s.safety.permitGranted=true;s.safety.permitReference='SIM-PERMIT-ENG-001';role='SAFETY_AUTHORITY';detail='Readback otoritas keselamatan sintetis: izin pekerjaan tersedia. Pemeriksaan isolasi/nol energi tetap wajib.';break;
        case 'QA_APPROVED':
          if(wo.status!=='VERIFIED'||!s.verification?.passed)fail('VERIFICATION_REQUIRED','Review QA fixture memerlukan hasil verifikasi teknis terlebih dahulu.');
          s.quality.status='APPROVED';s.quality.reviewRequired=true;s.quality.requalificationRequired=true;s.quality.requalificationCompleted=true;s.quality.decisionBy='SIM-QA-01';
          role='QA';detail='Readback QA fixture: review teknis dan bukti rekualifikasi skenario dinilai lengkap. Ini bukan release batch/QC atau izin start Produksi.';break;
        case 'QA_HOLD':
          if(wo.status!=='VERIFIED'||!s.verification?.passed)fail('VERIFICATION_REQUIRED','Readback QA fixture dilakukan setelah verifikasi teknis.');
          s.quality.status='HOLD';s.quality.reviewRequired=true;s.quality.requalificationRequired=true;s.quality.requalificationCompleted=false;s.quality.decisionBy='SIM-QA-01';
          role='QA';detail='Readback QA fixture: HOLD; bukti rekualifikasi memerlukan tindak lanjut. Engineering tidak boleh mengganti keputusan ini.';break;
        default:return fail('INVALID_EXTERNAL_EVENT','Umpan eksternal tidak tersedia pada fixture ini.');
      }
      this.record(s,'SIM_EXTERNAL_'+envelope.event.type,envelope.event,envelope.idempotencyKey,detail,'RECORDED',false,role);
      s.version++;s.receipts[envelope.idempotencyKey]={fingerprint,outcome:'RECORDED'};this.state=s;return this.read();
    }catch(error){
      if(!(error instanceof EngineeringProblem))throw error;
      const blocked=copy(this.state);blocked.criticalFail=blocked.criticalFail||error.critical;
      this.record(blocked,'SIM_EXTERNAL_'+(envelope.event?.type??'INVALID')+'_BLOCKED',envelope.event??null,envelope.idempotencyKey,error.code+': '+error.message,'BLOCKED',error.critical);
      blocked.version++;blocked.receipts[envelope.idempotencyKey]={fingerprint,outcome:'BLOCKED',code:error.code,message:error.message,critical:error.critical};this.state=blocked;throw error;
    }
  }
}

export interface PPICImpactProposal {
  source:'MANUAL_DEMO_LOCAL';contract:'PHVR_ENGINEERING_R01_PPIC_IMPACT_PROPOSAL_V1';batch_id:'SIM-TAB-001';machine_id:'FBD-01';
  status:'HOLD_UNTIL_AUTHORIZED';machine_status:MachineStatus;quality_status:QualityStatus;eta_hours:number|null;
  execution_authorized:false;review_required:true;reason:string;revision:number;
  operations:{id:string;title:string;resource:string;originalStart:number;proposedStart:number;duration:number}[];
}
/** Uses the actual frozen PPIC initialPlan basis; returns proposals, never a live plan mutation or authorization. */
export function projectPPIC(s:State):PPICImpactProposal {
  const plan=initialPlan(),index=plan.operations.findIndex(op=>op.resource==='FBD-01');
  const delay=s.ppic.communicated?(s.ppic.etaHours??0):0;
  return {source:'MANUAL_DEMO_LOCAL',contract:'PHVR_ENGINEERING_R01_PPIC_IMPACT_PROPOSAL_V1',batch_id:s.context.batch_id,machine_id:'FBD-01',status:'HOLD_UNTIL_AUTHORIZED',
    machine_status:s.machine.status,quality_status:s.quality.status,eta_hours:s.ppic.etaHours,execution_authorized:false,review_required:true,reason:s.ppic.reason,revision:s.ppic.revision,
    operations:plan.operations.map((op,i)=>({id:op.id,title:op.title,resource:op.resource,originalStart:op.start,proposedStart:op.start+(i>=index?delay:0),duration:op.duration}))};
}

export function nextGuidance(s:State):string|null {
  if(s.context.mode==='ASSESSMENT')return null;
  if(s.context.mode==='PRACTICE')return s.assistance.hints>0?'Coaching opsional: bukti apa yang mendukung diagnosis, gate apa yang belum sah, dan siapa pemilik keputusan mutu/Produksi? Jelaskan alasan sebelum bertindak.':null;
  if(!s.alarm.acknowledged)return 'Modeling Vira: baca dan akui alarm. Acknowledge hanya mencatat perhatian, bukan reset gangguan atau izin menggunakan mesin.';
  if(s.inspections.length<4)return 'Scaffolding: telaah data virtual filter, fan, duct dan sensor. Bandingkan seluruh bukti sebelum memilih penyebab; jangan membuka guard untuk menebak.';
  if(!s.diagnosis?.correct)return 'Artikulasi: gunakan tren tahanan filter dan bukti pembanding dari fan, duct serta sensor untuk menjelaskan penyebab yang paling didukung.';
  if(!s.wo)return 'Dokumentasikan ringkasan WO, prioritas, risiko dan ETA berdasarkan diagnosis. Angka fixture bukan setpoint atau SOP fasilitas nyata.';
  if(s.wo.status==='DRAFT')return 'Ajukan draf WO kepada approver terpisah. Menulis WO tidak memberi hak menyetujui atau memulai pekerjaan sendiri.';
  if(s.wo.status==='SUBMITTED')return 'Tunggu readback persetujuan WO yang sah. Kontrol koordinasi demo mewakili data peran lain, bukan kewenangan Engineering.';
  if(!s.safety.stopConfirmed)return 'Periksa konfirmasi safe stop dari Produksi sebelum melanjutkan. Engineering tidak boleh membuat sendiri izin start/stop Produksi.';
  if(!s.safety.permitGranted)return 'Tunggu izin pekerjaan dari otoritas keselamatan pada fixture. Izin dan bukti isolasi/nol energi adalah gate yang terpisah.';
  if(!s.safety.lotoConfirmed)return 'Nilai seluruh bukti keselamatan pada skenario dan konfirmasikan keputusan virtual. Ini bukan instruksi isolasi energi di peralatan nyata.';
  if(!s.maintenance.completed)return 'Coaching: lakukan pekerjaan hanya pada WO yang sedang berlangsung, setelah seluruh gate aman. Pilih komponen/metode sesuai diagnosis dan bukti.';
  if(!s.verification?.passed)return 'Tinjau hasil verifikasi teknis virtual dan kelengkapan guard. Technical complete belum membuktikan kesiapan penggunaan oleh Produksi.';
  if(s.quality.status!=='APPROVED')return 'Fading: periksa apa yang masih menunggu QA/rekualifikasi. Hasil teknis tidak boleh menggantikan keputusan mutu atau melepas batch.';
  if(!s.ppic.communicated)return 'Komunikasikan ETA dan risiko realistis kepada PPIC. Sampaikan status technical ready serta batas otorisasi penggunaan secara terpisah.';
  if(s.reflection.length<40)return 'Refleksi: jelaskan bukti diagnosis, gate keselamatan, konsekuensi jadwal dan pemilik keputusan mutu/Produksi.';
  return s.wo.status==='CLOSED'?'WO latihan sudah ditutup. Penyelesaian aktivitas tidak otomatis menyatakan kompetensi, release batch, atau izin start Produksi.':'Periksa seluruh bukti penutupan WO. Keputusan penggunaan Produksi tetap berada pada peran yang berwenang.';
}

export function rubric(s:State):{score:number;critical:boolean;gate:'CRITICAL_FAIL'|'INCOMPLETE'|'DRAFT_COMPLETED_NOT_CERTIFIED';draft:true;competencyCertified:false;items:{label:string;weight:number;earned:number}[]} {
  const items=[
    {label:'Alarm dan bukti inspeksi',weight:20,earned:s.alarm.acknowledged&&components.every(c=>s.inspections.some(i=>i.component===c))?20:0},
    {label:'Diagnosis, WO dan penilaian risiko',weight:20,earned:s.diagnosis?.correct&&s.wo?20:0},
    {label:'Gate keselamatan dan perawatan',weight:20,earned:s.maintenance.completed&&s.safety.stopConfirmed&&s.safety.permitGranted&&s.safety.lotoConfirmed&&s.safety.zeroEnergyConfirmed?20:0},
    {label:'Verifikasi dan review mutu',weight:20,earned:s.verification?.passed&&s.quality.status==='APPROVED'&&s.quality.requalificationCompleted?20:0},
    {label:'Komunikasi PPIC dan refleksi',weight:20,earned:s.ppic.communicated&&s.reflection.trim().length>=40?20:0},
  ];
  const score=items.reduce((sum,item)=>sum+item.earned,0),critical=s.criticalFail||s.events.some(event=>event.critical);
  return {score,critical,gate:critical?'CRITICAL_FAIL':score===100&&s.wo?.status==='CLOSED'?'DRAFT_COMPLETED_NOT_CERTIFIED':'INCOMPLETE',draft:true,competencyCertified:false,items};
}
