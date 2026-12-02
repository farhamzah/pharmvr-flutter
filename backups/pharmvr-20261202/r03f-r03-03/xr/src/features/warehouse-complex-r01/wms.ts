/** Local synthetic rehearsal only. No API, release authority, academic score or official evidence. */
export type Kind = 'RM' | 'PM_PRIMARY' | 'PM_SECONDARY' | 'FG';
export type Status = 'EXPECTED' | 'RECEIVED' | 'QUARANTINE' | 'UNDER_TEST' | 'RELEASED' | 'HOLD' | 'REJECTED' | 'FG_QUARANTINE' | 'FG_RELEASED';
export type Route = 'RM_TO_WEIGHING' | 'PM_TO_CORRIDOR_END' | 'PM_TO_SECONDARY' | 'FG_DISPATCH';
export type LearningMode = 'Training' | 'Practice' | 'Assessment';
export interface Lot {
  id:string; material:string; name:string; kind:Kind; status:Status; barcode:string; po:string;
  qty:number; reserved:number; expected:number; expiry:string; location:string; artwork?:string;
  batch:string; sampled:boolean; disposition?:string; unit:string; sourceDocument?:string;
}
export interface Location {id:string; kind:Kind; zone:'QUARANTINE'|'RELEASED'|'HOLD'; capacity:number;}
export interface PickRequest {id:string; kind:Kind; material:string; qty:number; batch:string; route:Route; artwork?:string; requiredLot?:string; fulfilled:boolean;}
export interface Transfer {id:string; request:string; lot:string; qty:number; route:Route; state:'PICKED'|'TRANSFERRED'|'DISPATCHED'; receiver?:string;}
export interface Evidence {id:string; actor:string; at:string; action:string; lot?:string; accepted:boolean; code:string; before:string; after:string; reason:string;}
export interface WmsState {revision:number; scope:'LOCAL_SYNTHETIC'; lots:Lot[]; locations:Location[]; requests:PickRequest[]; transfers:Transfer[]; evidence:Evidence[]; handled:Record<string,{payload:string;accepted:boolean;code:string;message:string}>;}
export interface Command {id:string; action:'scan'|'receive'|'quarantine'|'sample_request'|'putaway'|'pick'|'transfer'|'dispatch'; actor:'warehouse_operator'|'student'|'ppic'|'purchasing'|'qa'; lot:string; barcode?:string; qty?:number; po?:string; sourceDocument?:string; location?:string; request?:string; route?:Route; receiver?:string; documents?:boolean; reason?:string;}
export interface Result {state:WmsState;accepted:boolean;code:string;message:string;duplicate?:boolean;}
const BATCH='SIM-TAB-001';
export function createWms():WmsState {
  const lot=(id:string,material:string,name:string,kind:Kind,status:Status,qty:number,expiry:string,location:string,artwork?:string):Lot=>({id,material,name,kind,status,qty,reserved:0,expected:qty,expiry,location,artwork,batch:BATCH,barcode:'SIM:'+id,po:'SIM-PO-001',sampled:false,unit:kind==='RM'?'kg':kind==='FG'?'karton':'unit',...(kind==='FG'?{sourceDocument:'SIM-BPR-001'}:{}),...(status==='RELEASED'||status==='FG_RELEASED'?{disposition:'FIXTURE-APPROVED-'+id}:{})});
  return {revision:0,scope:'LOCAL_SYNTHETIC',lots:[
    lot('RM-IN-01','RM-001','Metformin HCl · penerimaan','RM','EXPECTED',25,'2028-03-01','INBOUND'),
    lot('RM-Q-01','RM-001','Metformin HCl · karantina','RM','QUARANTINE',25,'2028-01-01','Q-RM-01'),
    lot('RM-A-01','RM-001','Metformin HCl · lot awal','RM','RELEASED',25,'2027-10-01','RM-A-01'),
    lot('RM-A-02','RM-001','Metformin HCl · lot berikut','RM','RELEASED',25,'2028-01-01','RM-A-02'),
    lot('RM-EXP-01','RM-001','Metformin HCl · kedaluwarsa','RM','RELEASED',25,'2026-01-01','RM-A-03'),
    lot('PM-P-01','PM-001','Blister forming film','PM_PRIMARY','RELEASED',100,'2028-01-01','PM-P-01'),
    lot('PM-S-01','PM-002','Karton · artwork R01','PM_SECONDARY','RELEASED',100,'2028-01-01','PM-S-01','R01'),
    lot('PM-S-OLD','PM-002','Karton · artwork lama','PM_SECONDARY','HOLD',100,'2028-01-01','H-PM-01','R00'),
    lot('FG-IN-01','FG-001','Tablet latihan · dari Secondary','FG','EXPECTED',20,'2028-01-01','SECONDARY_TRANSFER'),
    lot('FG-H-01','FG-001','Tablet latihan · HOLD QA','FG','HOLD',20,'2028-01-01','H-FG-01'),
    lot('FG-R-01','FG-001','Tablet latihan · fixture released','FG','FG_RELEASED',20,'2027-12-01','FG-R-01'),
  ],locations:[
    {id:'Q-RM-01',kind:'RM',zone:'QUARANTINE',capacity:100},
    {id:'RM-A-01',kind:'RM',zone:'RELEASED',capacity:50},{id:'RM-A-02',kind:'RM',zone:'RELEASED',capacity:50},
    {id:'PM-P-01',kind:'PM_PRIMARY',zone:'RELEASED',capacity:500},
    {id:'PM-S-01',kind:'PM_SECONDARY',zone:'RELEASED',capacity:500},
    {id:'H-PM-01',kind:'PM_SECONDARY',zone:'HOLD',capacity:500},
    {id:'FG-Q-01',kind:'FG',zone:'QUARANTINE',capacity:100},
    {id:'FG-R-01',kind:'FG',zone:'RELEASED',capacity:100},{id:'H-FG-01',kind:'FG',zone:'HOLD',capacity:100},
  ],requests:[
    {id:'SIM-MR-RM',kind:'RM',material:'RM-001',qty:10,batch:BATCH,route:'RM_TO_WEIGHING',fulfilled:false},
    {id:'SIM-MR-PP',kind:'PM_PRIMARY',material:'PM-001',qty:50,batch:BATCH,route:'PM_TO_CORRIDOR_END',fulfilled:false},
    {id:'SIM-MR-PS',kind:'PM_SECONDARY',material:'PM-002',qty:50,batch:BATCH,route:'PM_TO_SECONDARY',artwork:'R01',fulfilled:false},
    {id:'SIM-DO-FG',kind:'FG',material:'FG-001',qty:10,batch:BATCH,route:'FG_DISPATCH',fulfilled:false},
  ],transfers:[],evidence:[],handled:{}};
}
export function eligible(lot:Lot,request:PickRequest,now:string):boolean {
  return lot.kind===request.kind&&lot.material===request.material&&lot.batch===request.batch&&
    (lot.status==='RELEASED'||lot.status==='FG_RELEASED')&&!!lot.disposition&&lot.expiry>now.slice(0,10)&&
    lot.qty-lot.reserved>=request.qty&&(!request.artwork||lot.artwork===request.artwork)&&(!request.requiredLot||lot.id===request.requiredLot);
}
export function applyCommand(input:WmsState,command:Command,now=new Date().toISOString()):Result {
  const payload=JSON.stringify(Object.fromEntries(Object.entries(command).sort(([a],[b])=>a.localeCompare(b))));
  const previous=input.handled[command.id];
  if(previous){
    if(previous.payload!==payload)return {state:input,accepted:false,code:'IDEMPOTENCY_CONFLICT',message:'ID tindakan telah dipakai untuk isi berbeda.'};
    return {state:input,accepted:previous.accepted,code:previous.code,message:previous.message,duplicate:true};
  }
  const state:WmsState=structuredClone(input);
  const lot=state.lots.find(x=>x.id===command.lot),before=lot?JSON.stringify(lot):'missing';
  const finish=(accepted:boolean,code:string,message:string):Result=>{
    // Rejected commands never mutate inventory, reservations, requests or transfer states.
    const result=accepted?state:structuredClone(input);
    result.revision++;
    result.evidence.push({id:command.id,actor:command.actor,at:now,action:command.action,lot:command.lot,accepted,code,before,after:accepted&&lot?JSON.stringify(lot):before,reason:command.reason||message});
    result.handled[command.id]={payload,accepted,code,message};
    return {state:result,accepted,code,message};
  };
  const deny=(code:string,message:string)=>finish(false,code,message);
  if(!command.id||!Number.isFinite(Date.parse(now)))return deny('INVALID_COMMAND','Identitas tindakan atau waktu tidak valid.');
  if(!['warehouse_operator','student'].includes(command.actor))return deny('ROLE_DENIED','Aktivitas ini hanya dijalankan operator gudang dalam latihan. Pelulusan mutu memerlukan keputusan server berwenang.');
  if(!lot)return deny('LOT_NOT_FOUND','Lot tidak ditemukan dalam master latihan.');
  if(command.barcode!==lot.barcode)return deny('BARCODE_MISMATCH','Barcode tidak cocok dengan identitas lot. Periksa label fisik.');
  const qty=command.qty;
  if(['receive','pick','transfer','dispatch'].includes(command.action)&&(!Number.isFinite(qty)||qty!<=0))return deny('QUANTITY_INVALID','Kuantitas harus berupa angka positif.');
  if(command.action==='scan')return finish(true,'SCANNED',`${lot.id} · ${lot.status} · ${lot.qty} ${lot.unit}.`);
  if(command.action==='receive'){
    if(lot.status!=='EXPECTED')return deny('ALREADY_RECEIVED','Penerimaan lot ini sudah tercatat.');
    const sourceMatches=lot.kind==='FG'?!!lot.sourceDocument&&command.sourceDocument===lot.sourceDocument:command.po===lot.po;
    if(!sourceMatches||qty!==lot.expected||!command.documents)return deny('RECEIPT_MISMATCH','PO/dokumen transfer BPR, jumlah, kondisi kemasan dan identitas harus sesuai; tahan dan laporkan ketidaksesuaian.');
    lot.status=lot.kind==='FG'?'FG_QUARANTINE':'RECEIVED';lot.location=lot.kind==='FG'?'FG-Q-01':'RECEIVING';
    return finish(true,'RECEIVED',lot.kind==='FG'?'FG diterima ke karantina. Menunggu keputusan QA.':'Barang diterima. Lanjutkan penempatan di karantina.');
  }
  if(command.action==='quarantine'||command.action==='putaway'){
    const location=state.locations.find(x=>x.id===command.location);
    const isQuarantine=command.action==='quarantine';
    if(isQuarantine&&!['RECEIVED','QUARANTINE','FG_QUARANTINE'].includes(lot.status))return deny('STATUS_DENIED','Karantina hanya untuk barang yang telah diterima.');
    if(!isQuarantine&&!['RELEASED','FG_RELEASED'].includes(lot.status))return deny('NOT_RELEASED','Barang belum Released. Lokasi fisik tidak memberikan izin mutu.');
    if(!location||location.kind!==lot.kind||location.zone!==(isQuarantine?'QUARANTINE':'RELEASED'))return deny('LOCATION_MISMATCH','Zona rak tidak sesuai jenis barang dan status mutu.');
    const used=state.lots.filter(x=>x.id!==lot.id&&x.location===location.id).reduce((n,x)=>n+x.qty,0);
    if(used+lot.qty>location.capacity)return deny('CAPACITY_EXCEEDED','Kapasitas lokasi tidak mencukupi. Pilih lokasi yang disetujui.');
    lot.location=location.id;if(isQuarantine)lot.status=lot.kind==='FG'?'FG_QUARANTINE':'QUARANTINE';
    return finish(true,'PUTAWAY',`${lot.id} ditempatkan di ${location.id}. Status: ${lot.status}.`);
  }
  if(command.action==='sample_request'){
    if(lot.kind==='FG'||lot.status!=='QUARANTINE')return deny('SAMPLE_STATUS_DENIED','Permintaan sampling memerlukan bahan dalam karantina.');
    if(lot.sampled)return deny('SAMPLE_ALREADY_REQUESTED','Permintaan sampling lot ini sudah tercatat.');
    lot.sampled=true;return finish(true,'SAMPLE_REQUESTED','Permintaan sampling tercatat. Pelaksanaan QC dan keputusan mutu menunggu kontrak Agent F; status tetap karantina.');
  }
  const request=state.requests.find(x=>x.id===command.request);
  if(!request||request.kind!==lot.kind||request.material!==lot.material||request.batch!==lot.batch)return deny('REQUEST_MISMATCH','Material, lot atau batch tidak cocok dengan permintaan SIM-TAB-001.');
  if(command.route!==request.route)return deny('ROUTE_DENIED','Jalur salah. Gunakan transfer RM, PM primer, PM sekunder atau dispatch yang sesuai.');
  if(command.action==='pick'){
    if(request.fulfilled||state.transfers.some(x=>x.request===request.id))return deny('REQUEST_ALLOCATED','Permintaan sudah dipenuhi atau sudah memiliki reservasi.');
    if(!['RELEASED','FG_RELEASED'].includes(lot.status)||!lot.disposition)return deny('NOT_RELEASED','Lot Karantina, HOLD atau Reject tidak boleh dipilih.');
    if(lot.expiry<=now.slice(0,10))return deny('EXPIRED','Lot telah kedaluwarsa. Tahan pengeluaran.');
    if(request.artwork&&lot.artwork!==request.artwork)return deny('ARTWORK_MISMATCH','Versi artwork tidak sesuai permintaan. Isolasi dan laporkan.');
    if(request.requiredLot&&request.requiredLot!==lot.id)return deny('LOT_MISMATCH','Instruksi batch mensyaratkan lot tertentu.');
    if(qty!==request.qty||lot.qty-lot.reserved<qty!)return deny('INSUFFICIENT_STOCK','Jumlah tidak sesuai permintaan atau stok tersedia tidak mencukupi.');
    const candidate=state.lots.filter(x=>eligible(x,request,now)).sort((a,b)=>a.expiry.localeCompare(b.expiry)||a.id.localeCompare(b.id))[0];
    if(candidate&&candidate.id!==lot.id)return deny('FEFO_REQUIRED','Ada lot eligible yang lebih dahulu kedaluwarsa. Ikuti FEFO dan instruksi batch.');
    lot.reserved+=qty!;
    state.transfers.push({id:'SIM-TR-'+command.id,request:request.id,lot:lot.id,qty:qty!,route:request.route,state:'PICKED'});
    return finish(true,'PICKED','Lot dipindai dan jumlah direservasi. Lanjutkan serah terima pada titik material yang benar.');
  }
  if(command.action==='transfer'||command.action==='dispatch'){
    const transfer=state.transfers.find(x=>x.request===request.id&&x.lot===lot.id&&x.state==='PICKED');
    if(!transfer||transfer.qty!==qty)return deny('PICK_REQUIRED','Belum ada picking dan reservasi yang cocok.');
    if(!['RELEASED','FG_RELEASED'].includes(lot.status)||!lot.disposition)return deny('NOT_RELEASED','Status mutu tidak mengizinkan pengeluaran.');
    if(lot.expiry<=now.slice(0,10))return deny('EXPIRED','Lot kedaluwarsa sebelum serah terima.');
    if(command.action==='dispatch'&&lot.kind!=='FG'||command.action==='transfer'&&lot.kind==='FG')return deny('ROUTE_DENIED','Jenis transfer tidak sesuai.');
    if(!command.documents||!command.receiver?.trim())return deny('HANDOVER_INCOMPLETE','Dokumen dan identitas penerima wajib lengkap.');
    if(lot.qty<qty!||lot.reserved<qty!)return deny('STOCK_CONFLICT','Stok atau reservasi telah berubah. Baca ulang data.');
    lot.qty-=qty!;lot.reserved-=qty!;request.fulfilled=true;
    transfer.state=command.action==='dispatch'?'DISPATCHED':'TRANSFERRED';transfer.receiver=command.receiver;
    return finish(true,transfer.state,`Serah terima lokal ${lot.id} tercatat untuk ${request.route}. Koneksi scene tujuan menunggu integrasi host.`);
  }
  return deny('ACTION_DENIED','Tindakan tidak didukung. Operator gudang tidak dapat menerbitkan keputusan release.');
}

/** Agent F supplies a verified port using the existing authenticated client. No guessed endpoints. */
export interface WarehouseServerPort {
  snapshot():Promise<{scope:'SYNTHETIC_STAGING';revision:number;data:WmsState}>;
  command(command:Command,expectedRevision:number):Promise<{id:string;accepted:boolean;revision:number;receipt:string}>;
}
export async function submitAndReadback(port:WarehouseServerPort|undefined,command:Command,revision:number){
  if(!port)throw new Error('WAREHOUSE_SERVER_CONTRACT_PENDING');
  const receipt=await port.command(command,revision);
  if(receipt.id!==command.id||!receipt.receipt||!receipt.accepted)throw new Error('WAREHOUSE_SERVER_REJECTED');
  const readback=await port.snapshot();
  if(readback.scope!=='SYNTHETIC_STAGING'||readback.revision<receipt.revision||!readback.data.evidence.some(x=>x.id===command.id&&x.accepted))throw new Error('WAREHOUSE_READBACK_NOT_VERIFIED');
  return {receipt,readback};
}
