import {syntheticFixture} from '../purchasing-vendor/fixture.js';
import {readiness, units, validDate, type Snapshot as PPICSnapshot, type Uom, type Trail} from '../purchasing-vendor/domain.js';

/** Local educational state only. Real authorization and persistence remain Agent F's responsibility. */
export type Mode = 'TRAINING' | 'PRACTICE' | 'ASSESSMENT';
export type POStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'ISSUED' | 'ACKNOWLEDGED' | 'DELAYED' | 'PARTIALLY_DELIVERED';
export type MaterialQuality = 'NOT_RECEIVED' | 'QUARANTINE' | 'HOLD';
export interface Context {user_id:string; class_id:string; session_id:string; authority_epoch:string; role:string; mode:Mode}
export interface PR {
  id:string; reference:string; materialCode:string; name:string; kind:'RM'|'PM'; quantity:number; uom:Uom;
  needBy:string; spec:string; approval:'APPROVED'|'SUBMITTED'; reviewed:boolean; approvalTrail:Trail[];
  provenance:'PPIC_R02_SYNTHETIC_FIXTURE';
}
export interface Supplier {id:string; name:string; approvals:{materialCode:string;status:'APPROVED'|'NOT_APPROVED';validUntil:string}[]; onTime:number}
export interface Quote {id:string;prId:string;rfqReference:string;version:number;supplierId:string;unitPrice:number;shipping:number;moq:number;uom:Uom;eta:string;spec:string;validUntil:string}
export interface PO {
  id:string;reference:string;prId:string;quoteId:string;quantity:number;reason:string;status:POStatus;eta:string;
  confirmedQuantity:number;receivedQuantity:number;quality:MaterialQuality;approvalTrail:Trail[];
  createdBy:string;feedStage:number;receiptReference:string|null;issue:string;
}
export interface DecisionEvent {type:string;actor_role:string;actor_id:string;outcome:'RECORDED'|'BLOCKED';detail:string;at:string;key:string;critical:boolean}
interface Receipt {fingerprint:string;outcome:'RECORDED'|'BLOCKED';code?:string;message?:string}
export interface State {
  contract:'PHVR_PURCHASING_R01_LOCAL_V1';source:'LOCAL_SYNTHETIC_PREVIEW';scenarioId:'SIM-TAB-001';scenarioDate:string;
  context:Context;version:number;selectedPrId:string;selectedQuoteId:string|null;comparison:string[];evaluated:string[];
  prs:PR[];suppliers:Supplier[];quotes:Quote[];pos:PO[];events:DecisionEvent[];reflection:string;notification:string;
  claims:{poId:string;text:string;at:string;actor_id:string}[];receipts:Record<string,Receipt>;revoked:boolean;
}
export type Command =
  | {type:'SELECT_PR';id:string} | {type:'REVIEW_PR'} | {type:'EVALUATE_SUPPLIER';id:string}
  | {type:'COMPARE';ids:string[]} | {type:'SELECT_QUOTE';id:string}
  | {type:'DRAFT_PO';quantity:number;reason:string} | {type:'SUBMIT_PO';id:string} | {type:'ISSUE_PO';id:string}
  | {type:'NOTIFY_PPIC';text:string} | {type:'CLAIM';id:string;text:string} | {type:'REFLECT';text:string}
  | {type:'HINT'} | {type:'FORBIDDEN';action:string};

export class ProcurementProblem extends Error {
  constructor(public code:string,message:string,public status=422,public critical=false){super(message);this.name='ProcurementProblem';}
}
const copy=<T>(value:T):T=>structuredClone(value);
function fail(code:string,message:string,status=422,critical=false):never {throw new ProcurementProblem(code,message,status,critical);}
const modes:Mode[]=['TRAINING','PRACTICE','ASSESSMENT'];
const datePlus=(date:string,days:number)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);};
const eventTime=(state:State)=>new Date(Date.parse(state.scenarioDate+'T08:00:00Z')+state.events.length*45000).toISOString();
const examinedKey=(prId:string,supplierId:string)=>prId+':'+supplierId;
const canonical=(value:unknown):string=>JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)??'null';
const currentPR=(state:State)=>state.prs.find(pr=>pr.id===state.selectedPrId)??fail('PR_NOT_FOUND','PR terpilih tidak ditemukan.');
const findPO=(state:State,id:string)=>state.pos.find(po=>po.id===id)??fail('PO_NOT_FOUND','PO tidak ditemukan pada sesi ini.');
const requireText=(text:unknown,min:number,max:number,label:string)=>{
  if(typeof text!=='string'||text.trim().length<min||text.trim().length>max)fail('REASON_REQUIRED',`${label} harus ${min}–${max} karakter.`);
  return (text as string).trim();
};

export function createFixture(mode:Mode='TRAINING',session='SIM-PUR-R01'):State {
  if(!modes.includes(mode)||!/^[A-Za-z0-9_-]{1,100}$/.test(session))fail('INVALID_CONTEXT','Mode atau identitas sesi latihan tidak sah.');
  const original=syntheticFixture(mode,session,'SIM-PURCHASING-OFFICER');
  const prs:PR[]=['RM-BINDER','PM-CARTON'].map((code,i)=>{
    const r=readiness(original,code),id=i?'PUR-PR-PM-001':'PUR-PR-RM-001';
    return {id,reference:i?'SIM-PR-PM-0002':'SIM-PR-RM-0001',materialCode:code,name:r.material.material_name,kind:r.material.material_type,
      quantity:r.suggested_qty,uom:r.material.uom,needBy:r.material.need_by_date,spec:i?'KARTON-SIM-R01':'PENGIKAT-SIM-FARMA-R01',approval:'APPROVED',reviewed:false,
      provenance:'PPIC_R02_SYNTHETIC_FIXTURE',approvalTrail:[
        {event:'SUBMITTED',actor_role:'PPIC_OFFICER',actor_id:'SIM-PPIC-OFFICER',at:'2026-11-15T07:30:00Z',comment:'PR contoh dari BOM dan shortage PPIC R02.'},
        {event:'APPROVED',actor_role:'PR_APPROVER',actor_id:'SIM-PR-APPROVER-01',at:'2026-11-15T07:40:00Z',comment:'Persetujuan awal fixture oleh aktor terpisah; bukan transaksi backend.'},
      ]};
  });
  prs.push({...copy(prs[0]),id:'PUR-PR-PENDING',reference:'SIM-PR-RM-PENDING',approval:'SUBMITTED',approvalTrail:[copy(prs[0].approvalTrail[0])]});
  const suppliers:Supplier[]=[
    {id:'SUP-A',name:'Pemasok Aurora · SIM',onTime:91,approvals:[{materialCode:'RM-BINDER',status:'NOT_APPROVED',validUntil:'2027-12-31'},{materialCode:'PM-CARTON',status:'APPROVED',validUntil:'2027-12-31'}]},
    {id:'SUP-B',name:'Pemasok Bintang · SIM',onTime:96,approvals:[{materialCode:'RM-BINDER',status:'APPROVED',validUntil:'2027-12-31'},{materialCode:'PM-CARTON',status:'APPROVED',validUntil:'2027-12-31'}]},
    {id:'SUP-C',name:'Pemasok Cakra · SIM',onTime:82,approvals:[{materialCode:'RM-BINDER',status:'APPROVED',validUntil:'2027-12-31'},{materialCode:'PM-CARTON',status:'NOT_APPROVED',validUntil:'2027-12-31'}]},
  ];
  const quotes:Quote[]=prs.slice(0,2).flatMap((pr,i)=>['A','B','C'].map((letter,j)=>({
    id:`Q-${pr.kind}-${letter}`,prId:pr.id,rfqReference:`SIM-RFQ-${pr.kind}-001`,version:1,supplierId:'SUP-'+letter,unitPrice:i?[950,1200,1050][j]:[85000,125000,110000][j],
    shipping:i?45000:60000,moq:i?100:5,uom:pr.uom,eta:datePlus(pr.needBy,j===2?3:-1),spec:pr.spec,validUntil:'2026-11-20',
  })));
  quotes.push({...copy(quotes[2]),id:'Q-RM-ALT',spec:'PENGIKAT-SIM-INDUSTRIAL',unitPrice:75000});
  return {contract:'PHVR_PURCHASING_R01_LOCAL_V1',source:'LOCAL_SYNTHETIC_PREVIEW',scenarioId:'SIM-TAB-001',scenarioDate:'2026-11-15',
    context:{user_id:'SIM-PURCHASING-OFFICER',class_id:'SIM-CLASS-001',session_id:session,authority_epoch:'PUR-R01-LOCAL-1',role:'PURCHASING',mode},
    version:1,selectedPrId:prs[0].id,selectedQuoteId:null,comparison:[],evaluated:[],prs,suppliers,quotes,pos:[],events:[],reflection:'',notification:'',claims:[],receipts:{},revoked:false};
}

/** Eligibility is material-specific. Cost is illustrative IDR fixture cost, not an actual quotation. */
export function eligibility(state:State,quoteId:string):{allowed:boolean;reasons:string[];total:number} {
  const reasons:string[]=[],q=state.quotes.find(item=>item.id===quoteId);
  if(!q)return {allowed:false,reasons:['Penawaran tidak ditemukan.'],total:0};
  const pr=state.prs.find(item=>item.id===q.prId),supplier=state.suppliers.find(item=>item.id===q.supplierId);
  if(!pr||!supplier)return {allowed:false,reasons:['PR atau pemasok tidak ditemukan.'],total:0};
  if(pr.id!==state.selectedPrId)reasons.push('Penawaran bukan milik PR terpilih.');
  if(pr.approval!=='APPROVED')reasons.push('PR belum disetujui oleh approver PR.');
  const approval=supplier.approvals.find(item=>item.materialCode===pr.materialCode);
  if(!approval||approval.status!=='APPROVED')reasons.push('Pemasok belum disetujui untuk material ini.');
  else if(!validDate(approval.validUntil)||approval.validUntil<state.scenarioDate||approval.validUntil<q.eta)reasons.push('Masa kualifikasi pemasok tidak mencakup pengadaan ini.');
  if(q.spec!==pr.spec)reasons.push('Spesifikasi/grade penawaran berbeda dari kebutuhan PR.');
  if(q.uom!==pr.uom)reasons.push('Satuan penawaran berbeda dari satuan PR.');
  if(!validDate(q.validUntil)||q.validUntil<state.scenarioDate)reasons.push('Penawaran telah kedaluwarsa atau masa berlakunya tidak sah.');
  if(!validDate(q.eta)||q.eta<state.scenarioDate)reasons.push('ETA penawaran tidak sah.');
  if(!Number.isFinite(q.moq)||q.moq<=0||pr.quantity<q.moq)reasons.push('Jumlah PR belum memenuhi MOQ penawaran.');
  if(!Number.isInteger(q.unitPrice)||q.unitPrice<=0||!Number.isInteger(q.shipping)||q.shipping<0)reasons.push('Biaya penawaran tidak sah.');
  const total=Number.isFinite(q.unitPrice)&&Number.isFinite(q.shipping)?q.unitPrice*pr.quantity+q.shipping:0;
  return {allowed:reasons.length===0,reasons,total};
}

export class ProcurementEngine {
  private state:State;
  constructor(state:State){
    if(!state||state.contract!=='PHVR_PURCHASING_R01_LOCAL_V1'||state.source!=='LOCAL_SYNTHETIC_PREVIEW'
      ||!state.context||!modes.includes(state.context.mode)||state.context.role!=='PURCHASING'
      ||!/^[A-Za-z0-9_-]{1,100}$/.test(state.context.session_id)||!state.context.user_id||!state.context.class_id||!state.context.authority_epoch
      ||!Number.isInteger(state.version)||state.version<1||!validDate(state.scenarioDate)
      ||!Array.isArray(state.prs)||!Array.isArray(state.suppliers)||!Array.isArray(state.quotes)||!Array.isArray(state.pos)||!Array.isArray(state.events)
      ||!Array.isArray(state.claims)||!state.receipts)fail('INVALID_LOCAL_STATE','Data sesi lokal tidak sah; gunakan fixture latihan yang sesuai.');
    this.state=copy(state);
  }
  private check(context:Context=this.state.context){
    if(this.state.revoked)fail('SESSION_REVOKED','Sesi latihan telah berakhir; tindakan selanjutnya ditolak.',401);
    if(!context||['user_id','class_id','session_id','authority_epoch','mode'].some(k=>context[k as keyof Context]!==this.state.context[k as keyof Context]))
      fail('CONTEXT_MISMATCH','Data peserta, kelas atau sesi tidak cocok.',403);
    if(context.role!=='PURCHASING')fail('FORBIDDEN_ROLE','Tindakan memerlukan kewenangan Purchasing pada sesi ini.',403);
  }
  read(context:Context=this.state.context):State{this.check(context);return copy(this.state);}
  revoke(){this.state.revoked=true;}
  private checkKey(key:string){if(typeof key!=='string'||!/^[A-Za-z0-9_-]{8,128}$/.test(key)||['__proto__','constructor','prototype'].includes(key))fail('INVALID_KEY','Identitas transaksi harus 8–128 karakter dan bukan nama yang dicadangkan.');}
  private replay(key:string,fingerprint:string):State|null {
    const old=Object.prototype.hasOwnProperty.call(this.state.receipts,key)?this.state.receipts[key]:undefined;
    if(!old)return null;
    if(old.fingerprint!==fingerprint)fail('IDEMPOTENCY_CONFLICT','Identitas transaksi sudah dipakai untuk isi yang berbeda.',409);
    if(old.outcome==='BLOCKED')fail(old.code??'BLOCKED',old.message??'Tindakan sebelumnya ditolak.');
    return this.read();
  }
  private record(s:State,type:string,detail:string,key:string,role='PURCHASING',actor=s.context.user_id,outcome:'RECORDED'|'BLOCKED'='RECORDED',critical=false){
    s.events.push({type,detail,key,actor_role:role,actor_id:actor,outcome,critical,at:eventTime(s)});
  }
  run(command:Command,key:string,expectedVersion:number,context:Context=this.state.context):State {
    this.check(context);this.checkKey(key);
    const fingerprint=canonical(command),replayed=this.replay(key,fingerprint);if(replayed)return replayed;
    if(expectedVersion!==this.state.version)fail('VERSION_CONFLICT','Data telah berubah. Baca status terbaru sebelum mengirim ulang.',409);
    const s=copy(this.state);
    try{
      this.validateShape(command);
      const detail=this.apply(s,command);
      this.record(s,'PUR_'+command.type,detail,key);s.version++;
      s.receipts[key]={fingerprint,outcome:'RECORDED'};this.state=s;return this.read();
    }catch(error){
      if(!(error instanceof ProcurementProblem))throw error;
      const blocked=copy(this.state);
      this.record(blocked,'PUR_'+(command?.type??'INVALID')+'_BLOCKED',error.code+': '+error.message,key,'PURCHASING',blocked.context.user_id,'BLOCKED',error.critical);
      blocked.version++;blocked.receipts[key]={fingerprint,outcome:'BLOCKED',code:error.code,message:error.message};this.state=blocked;throw error;
    }
  }
  private validateShape(command:Command){
    const allowed:Record<Command['type'],string[]>={SELECT_PR:['id'],REVIEW_PR:[],EVALUATE_SUPPLIER:['id'],COMPARE:['ids'],SELECT_QUOTE:['id'],DRAFT_PO:['quantity','reason'],SUBMIT_PO:['id'],ISSUE_PO:['id'],NOTIFY_PPIC:['text'],CLAIM:['id','text'],REFLECT:['text'],HINT:[],FORBIDDEN:['action']};
    if(!command||typeof command!=='object'||Array.isArray(command)||!Object.prototype.hasOwnProperty.call(allowed,command.type))fail('INVALID_ACTION','Tindakan tidak tersedia pada modul Purchasing.');
    if(Object.keys(command).some(k=>k!=='type'&&!allowed[command.type].includes(k)))fail('FORBIDDEN_FIELD','Form memuat perubahan di luar kewenangan Purchasing.',403,true);
  }
  private apply(s:State,c:Command):string {
    const pr=currentPR(s);
    switch(c.type){
      case 'SELECT_PR':{
        const found=s.prs.find(p=>p.id===c.id);if(!found)fail('PR_NOT_FOUND','PR tidak ditemukan pada sesi ini.');
        s.selectedPrId=found!.id;s.selectedQuoteId=null;s.comparison=[];return 'Membuka '+found!.reference+'.';
      }
      case 'REVIEW_PR':
        if(pr.approval!=='APPROVED')fail('PR_NOT_APPROVED','PR masih SUBMITTED; Purchasing harus menunggu persetujuan PR yang sah.');
        if(!pr.approvalTrail.some(t=>t.event==='APPROVED'&&t.actor_role==='PR_APPROVER'&&t.actor_id!==s.context.user_id))fail('INVALID_PR_APPROVAL','Bukti persetujuan PR oleh aktor terpisah tidak tersedia.');
        pr.reviewed=true;return 'PR, satuan, spesifikasi, kebutuhan dan approval '+pr.reference+' telah ditelaah.';
      case 'EVALUATE_SUPPLIER':{
        if(!pr.reviewed)fail('REVIEW_PR_FIRST','Telaah PR yang sudah approved terlebih dahulu.');
        const supplier=s.suppliers.find(item=>item.id===c.id);if(!supplier)fail('SUPPLIER_NOT_FOUND','Pemasok tidak tersedia pada fixture ini.');
        const k=examinedKey(pr.id,supplier!.id);if(!s.evaluated.includes(k))s.evaluated.push(k);
        const approval=supplier!.approvals.find(a=>a.materialCode===pr.materialCode);
        return `Evaluasi ${supplier!.name} untuk ${pr.materialCode}: ${approval?.status??'NOT_APPROVED'}. Status kualifikasi hanya dibaca.`;
      }
      case 'COMPARE':{
        if(!pr.reviewed)fail('REVIEW_PR_FIRST','Telaah PR terlebih dahulu.');
        if(!Array.isArray(c.ids)||new Set(c.ids).size<2||new Set(c.ids).size>3||c.ids.some(id=>!s.quotes.some(q=>q.id===id&&q.prId===pr.id)))fail('COMPARE_QUOTES','Pilih dua atau tiga penawaran untuk PR yang sama.');
        s.comparison=[...new Set(c.ids)];return 'Membandingkan spesifikasi, MOQ, biaya dan ETA: '+s.comparison.join(', ')+'.';
      }
      case 'SELECT_QUOTE':{
        if(!pr.reviewed)fail('REVIEW_PR_FIRST','Telaah PR terlebih dahulu.');
        const gate=eligibility(s,c.id);if(!gate.allowed)fail('QUOTE_NOT_ELIGIBLE',gate.reasons.join(' '));
        const q=s.quotes.find(item=>item.id===c.id)!;
        if(!s.evaluated.includes(examinedKey(pr.id,q.supplierId)))fail('EVALUATE_FIRST','Evaluasi pemasok untuk material ini terlebih dahulu.');
        if(s.comparison.length<2||!s.comparison.includes(q.id))fail('COMPARE_FIRST','Bandingkan penawaran yang dipilih dengan penawaran lain terlebih dahulu.');
        s.selectedQuoteId=q.id;return 'Penawaran '+q.id+' dipilih; ETA '+q.eta+(q.eta>pr.needBy?' melewati tanggal kebutuhan dan perlu eskalasi.':'.');
      }
      case 'DRAFT_PO':{
        if(!pr.reviewed||pr.approval!=='APPROVED')fail('PR_NOT_APPROVED','PO memerlukan PR approved yang sudah ditelaah.');
        if(!s.selectedQuoteId)fail('SELECT_QUOTE_FIRST','Pilih pemasok dan penawaran yang telah dievaluasi.');
        const gate=eligibility(s,s.selectedQuoteId);if(!gate.allowed)fail('QUOTE_NOT_ELIGIBLE',gate.reasons.join(' '));
        const q=s.quotes.find(item=>item.id===s.selectedQuoteId)!;
        if(!s.evaluated.includes(examinedKey(pr.id,q.supplierId))||!s.comparison.includes(q.id))fail('DECISION_EVIDENCE_REQUIRED','Evaluasi dan perbandingan untuk keputusan ini belum lengkap.');
        if(s.pos.some(po=>po.prId===pr.id))fail('DUPLICATE_PO','PR ini sudah mempunyai PO aktif; buka PO yang ada.');
        try{units(c.quantity,pr.uom);}catch{fail('INVALID_QUANTITY','Jumlah PO harus positif, satuan pcs bulat dan kg maksimal tiga desimal.');}
        const material=syntheticFixture().materials.find(m=>m.material_code===pr.materialCode)!;
        if(c.quantity<=0||c.quantity>pr.quantity)fail('QUANTITY_EXCEEDS_PR','Jumlah PO harus positif dan tidak melebihi sisa jumlah PR.');
        if(c.quantity<q.moq||Math.abs(c.quantity/material.purchase_multiple-Math.round(c.quantity/material.purchase_multiple))>1e-8)fail('MOQ_OR_MULTIPLE','Jumlah PO belum memenuhi MOQ atau kelipatan pembelian.');
        const reason=requireText(c.reason,20,1000,'Alasan keputusan');
        const index=s.pos.length+1;
        s.pos.push({id:'PUR-PO-'+String(index).padStart(3,'0'),reference:'SIM-PUR-PO-'+String(index).padStart(3,'0'),prId:pr.id,quoteId:q.id,quantity:c.quantity,reason,status:'DRAFT',eta:q.eta,
          confirmedQuantity:0,receivedQuantity:0,quality:'NOT_RECEIVED',approvalTrail:[],createdBy:s.context.user_id,feedStage:0,receiptReference:null,issue:''});
        return 'Draf PO dibuat dari '+pr.reference+'; belum diterbitkan dan bukan penerimaan barang.';
      }
      case 'SUBMIT_PO':{
        const po=findPO(s,c.id);if(po.status!=='DRAFT')fail('PO_STATE','Hanya draf PO yang dapat diajukan untuk persetujuan.');
        this.validatePOGate(s,po);po.status='PENDING_APPROVAL';
        po.approvalTrail.push({event:'SUBMITTED',actor_role:'PURCHASING',actor_id:s.context.user_id,at:eventTime(s),comment:'Diajukan kepada approver PO yang berbeda.'});
        return po.reference+' menunggu persetujuan; Purchasing tidak menyetujui PO sendiri.';
      }
      case 'ISSUE_PO':{
        const po=findPO(s,c.id);if(po.status!=='APPROVED'||!po.approvalTrail.some(t=>t.event==='APPROVED'&&t.actor_role==='PO_APPROVER'&&t.actor_id!==po.createdBy))fail('PO_APPROVAL_REQUIRED','PO belum mempunyai persetujuan sah oleh approver terpisah.');
        this.validatePOGate(s,po);po.status='ISSUED';
        po.approvalTrail.push({event:'ISSUED',actor_role:'PURCHASING',actor_id:s.context.user_id,at:eventTime(s),comment:'PO latihan diterbitkan setelah approval; tidak dikirim ke pemasok nyata.'});
        return po.reference+' diterbitkan dalam simulasi. ETA menjadi masukan risiko PPIC; stok belum bertambah.';
      }
      case 'NOTIFY_PPIC':
        if(!s.pos.some(po=>['ISSUED','ACKNOWLEDGED','DELAYED','PARTIALLY_DELIVERED'].includes(po.status)))fail('PO_NOT_ISSUED','Terbitkan PO sesuai approval sebelum mengirim pembaruan pengadaan.');
        s.notification=requireText(c.text,20,1000,'Informasi risiko ke PPIC');return 'PPIC menerima informasi: '+s.notification;
      case 'CLAIM':{
        const po=findPO(s,c.id);if(!po.issue)fail('NO_RECEIPT_ISSUE','Belum ada laporan ketidaksesuaian Gudang untuk PO ini.');
        const text=requireText(c.text,20,1000,'Tindak lanjut klaim');
        if(s.claims.some(claim=>claim.poId===po.id&&claim.text===text))fail('DUPLICATE_CLAIM','Tindak lanjut yang sama sudah tercatat.');
        s.claims.push({poId:po.id,text,at:eventTime(s),actor_id:s.context.user_id});return 'Klaim pemasok tercatat; catatan ketidaksesuaian dan status mutu tidak diubah.';
      }
      case 'REFLECT':s.reflection=requireText(c.text,40,2000,'Refleksi keputusan');return 'Refleksi tersimpan sebagai bukti latihan; bukan pernyataan mahasiswa kompeten.';
      case 'HINT':
        if(s.context.mode==='ASSESSMENT')fail('HINT_UNAVAILABLE','Assessment tidak menyediakan petunjuk jawaban.');
        return s.context.mode==='TRAINING'?'Modeling Vira: verifikasi PR, evaluasi kualifikasi per material, bandingkan spesifikasi/biaya/ETA, ajukan PO dan tunggu approver.':'Coaching opsional: jelaskan bukti kualifikasi, alasan pilihan dan risiko material ke PPIC.';
      case 'FORBIDDEN':return fail('FORBIDDEN_AUTHORITY','Purchasing tidak berwenang untuk '+String(c.action).slice(0,100)+'. Status supplier, penerimaan Gudang dan pelulusan QC/QA tetap mengikuti peran berwenang.',403,true);
    }
    return fail('INVALID_ACTION','Tindakan Purchasing tidak dikenal.');
  }
  private validatePOGate(s:State,po:PO){
    const previous=s.selectedPrId;s.selectedPrId=po.prId;
    const gate=eligibility(s,po.quoteId);s.selectedPrId=previous;
    if(!gate.allowed)fail('QUOTE_NOT_ELIGIBLE',gate.reasons.join(' '));
    const pr=s.prs.find(item=>item.id===po.prId)!;
    if(!pr.reviewed||pr.approval!=='APPROVED'||po.quantity<=0||po.quantity>pr.quantity)fail('PO_GATE_FAILED','PR atau jumlah PO tidak lagi memenuhi aturan.');
  }
  /** Scripted external feed only. This is not Purchasing approval/receipt authority or a live API. */
  feed(key:string):State {
    this.check();this.checkKey(key);const fingerprint='SCRIPTED_EXTERNAL_FEED',replayed=this.replay(key,fingerprint);if(replayed)return replayed;
    const s=copy(this.state),po=s.pos.find(item=>item.status==='PENDING_APPROVAL')??s.pos.find(item=>['ISSUED','ACKNOWLEDGED','DELAYED','PARTIALLY_DELIVERED'].includes(item.status)&&item.feedStage<5);
    if(!po)fail('NO_EXTERNAL_UPDATE','Belum ada pembaruan bagian lain. Ajukan PO atau lanjutkan tindakan Purchasing yang diperlukan.');
    let role:string,type:string,detail:string;
    if(po.status==='PENDING_APPROVAL'){
      const actor='SIM-PO-APPROVER-01';if(actor===po.createdBy)fail('SELF_APPROVAL_BLOCKED','Approver harus berbeda dari pembuat PO.',403,true);
      this.validatePOGate(s,po);po.status='APPROVED';po.feedStage=1;role='PO_APPROVER';type='PO_APPROVAL_READBACK';detail='Umpan fixture: persetujuan PO oleh aktor terpisah, bukan aksi approval Purchasing.';
      po.approvalTrail.push({event:'APPROVED',actor_role:role,actor_id:actor,at:eventTime(s),comment:detail});
    }else if(po.status==='ISSUED'){
      po.status='ACKNOWLEDGED';po.confirmedQuantity=po.quantity;po.feedStage=2;role='SUPPLIER_FIXTURE';type='DELIVERY_ACKNOWLEDGED';detail='Pemasok sintetis mengonfirmasi order dan ETA; belum ada penerimaan fisik.';
    }else if(po.feedStage===2){
      po.status='DELAYED';po.eta=datePlus(po.eta,3);po.confirmedQuantity=Math.round(po.quantity*.6*1000)/1000;po.feedStage=3;role='SUPPLIER_FIXTURE';type='ETA_DELAY_READBACK';detail='Pemasok mengundur ETA tiga hari dan baru memastikan 60% jumlah. PPIC perlu meninjau jadwal.';
    }else if(po.feedStage===3){
      po.status='PARTIALLY_DELIVERED';po.receivedQuantity=po.confirmedQuantity;po.quality='QUARANTINE';po.receiptReference='SIM-GR-'+po.id;po.issue='Gudang melaporkan kemasan rusak; material disegregasi/karantina dan memerlukan tindak lanjut mutu.';po.feedStage=4;role='WAREHOUSE';type='WAREHOUSE_RECEIPT_READBACK';detail='Dokumen penerimaan Gudang terbaca: 60% fisik diterima, tetap QUARANTINE; belum boleh dipakai.';
    }else{
      po.quality='HOLD';po.feedStage=5;role='QA';type='QUALITY_HOLD_READBACK';detail='Fungsi mutu mencatat HOLD untuk ketidaksesuaian kemasan. Purchasing tidak meluluskan material.';
    }
    const actor=role==='PO_APPROVER'?'SIM-PO-APPROVER-01':'SIM-'+role+'-01';
    this.record(s,'SIM_EXTERNAL_'+type,detail,key,role,actor);s.version++;s.receipts[key]={fingerprint,outcome:'RECORDED'};this.state=s;return this.read();
  }
}

/** Same PPIC R02 readiness/impact contract. Incoming or quarantined goods never become usable stock. */
export function projectPPIC(state:State):PPICSnapshot {
  const s=syntheticFixture(state.context.mode,state.context.session_id,state.context.user_id);
  s.context.role='PURCHASING';s.context.authority_epoch=state.context.authority_epoch;s.capabilities=['VIEW_PR'];s.reflection=state.reflection;
  // The unapproved negative-case inbox card is not an additional approved demand in the PPIC projection.
  for(const pr of state.prs.filter(item=>item.approval==='APPROVED')){
    const r=readiness(s,pr.materialCode),po=state.pos.find(item=>item.prId===pr.id),issued=po&&['ISSUED','ACKNOWLEDGED','DELAYED','PARTIALLY_DELIVERED'].includes(po.status);
    const received=Boolean(po?.receivedQuantity),lotId=received?'SIM-PUR-LOT-'+po!.id:null;
    s.requisitions.push({pr_id:pr.id,pr_number:pr.reference,scenario_id:s.context.scenario_id,batch_id:s.order.batch_id,requester_id:'SIM-PPIC-OFFICER',session_id:s.context.session_id,class_id:s.context.class_id,
      version:state.version,mode:s.context.mode,approval_state:pr.approval,procurement_state:received?'PARTIAL_DELIVERY':issued?'PO_LINKED':pr.reviewed?'SENT_TO_PURCHASING':'NOT_STARTED',
      need_by_date:pr.needBy,priority:'NORMAL',reason:'PR sintetis ditelaah Purchasing; berasal dari kebutuhan BOM PPIC R02.',created_at:'2026-11-15T07:30:00Z',updated_at:state.events[state.events.length-1]?.at??'2026-11-15T07:40:00Z',
      lines:[{material_code:pr.materialCode,material_type:pr.kind,uom:pr.uom,requested_qty:pr.quantity,required_qty:r.material.required_qty,usable_released_unallocated_qty:r.usable_qty,shortage_qty:r.shortage_qty}],
      po:issued?{reference:po!.reference,eta:po!.eta,created_by_role:'PURCHASING'}:null,
      // A QA HOLD feed is not evidence of QC testing. Legacy PPIC has no HOLD enum;
      // project it conservatively as QUARANTINE while the Purchasing PO/audit retains HOLD.
      receipt:{status:received?'PARTIAL':'NOT_RECEIVED',received_qty:po?.receivedQuantity??0,usable_received_qty:0,lot_id:lotId},qc_state:'NOT_STARTED',quality_status:received?'QUARANTINE':'NOT_RECEIVED',
      approval_trail:[...copy(pr.approvalTrail),...(po?copy(po.approvalTrail):[])],
    });
    if(received)s.lots.push({lot_id:lotId!,material_code:pr.materialCode,quantity:po!.receivedQuantity,allocated:0,uom:pr.uom,quality_status:'QUARANTINE',expiry_date:'2027-12-31',warehouse_received:true});
  }
  s.events=state.events.map((event,i)=>({client_event_id:'PUR-'+String(i+1),event_type:event.type,event_time:event.at,user_id:event.actor_id,role:event.actor_role,class_id:s.context.class_id,
    scenario_id:s.context.scenario_id,batch_id:s.order.batch_id,session_id:s.context.session_id,plan_version:s.plan.version,mode:s.context.mode,outcome:event.outcome,outcome_ids:['PUR-LO1','PUR-LO2','PUR-LO3'],
    hint_used:event.type==='PUR_HINT',authorization_result:event.outcome==='BLOCKED'?'DENIED':'ALLOWED',resource_id:null,detail:event.detail,evidence_source:'LOCAL_SYNTHETIC_PREVIEW'}));
  if(state.notification)s.plan.reason='Informasi Purchasing untuk tinjauan PPIC: '+state.notification;
  return s;
}

/** Draft training rubric; neither completion nor this score certifies competence. */
export function rubric(state:State):{score:number;critical:boolean;items:{label:string;weight:number;earned:number}[]} {
  const has=(type:string)=>state.events.some(e=>e.type===type&&e.outcome==='RECORDED');
  const items=[
    {label:'Verifikasi PR, satuan dan kebutuhan',weight:15,earned:state.prs.some(pr=>pr.reviewed)?15:0},
    {label:'Evaluasi dan pemilihan pemasok sesuai material',weight:25,earned:has('PUR_SELECT_QUOTE')?25:0},
    {label:'Perbandingan quotation dan alasan',weight:15,earned:has('PUR_COMPARE')&&state.pos.some(po=>po.reason.length>=20)?15:0},
    {label:'PO dan persetujuan sesuai kewenangan',weight:20,earned:has('PUR_ISSUE_PO')?20:0},
    {label:'Risiko pengiriman dan ketidaksesuaian',weight:15,earned:has('PUR_CLAIM')&&has('PUR_NOTIFY_PPIC')?15:0},
    {label:'Refleksi dan komunikasi dengan PPIC',weight:10,earned:has('PUR_REFLECT')&&has('PUR_NOTIFY_PPIC')?10:0},
  ];
  return {score:items.reduce((n,item)=>n+item.earned,0),critical:state.events.some(event=>event.critical),items};
}
