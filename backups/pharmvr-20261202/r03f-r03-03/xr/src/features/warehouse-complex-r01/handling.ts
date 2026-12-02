import {applyCommand,type WmsState} from './wms';
import {obstacles,shellBounds,type Room,type Point} from './layout';

export type EquipmentId='FL-RM-01'|'HP-PM-01'|'HP-FG-01';
export type Check='forks'|'wheels'|'hydraulics'|'controls'|'capacity'|'route';
export const checkLabels:Record<Check,string>={forks:'Garpu, rantai / rangka utuh',wheels:'Ban / roda dan lantai layak',hydraulics:'Hidraulik / katup tidak bocor',controls:'Rem, kemudi dan kontrol berfungsi',capacity:'Beban sesuai pelat kapasitas',route:'Jalur dan ruang kerja bebas orang'};
export type HandlingAction='inspect'|'verify'|'receive'|'pick'|'power'|'belt'|'brake'|'horn'|'forward'|'reverse'|'left'|'right'|'raise'|'lower'|'attach'|'deposit'|'park'|'handover'|'prepare-practice'|'reset-practice'|'stop';
export interface Equipment extends Point {id:EquipmentId;kind:'forklift'|'handpallet';room:'rm'|'fg';yaw:number;lift:number;power:boolean;brake:boolean;belt:boolean;checks:Check[];verified:boolean;horn:boolean;carrying:boolean;delivered:boolean;handover:boolean;travel:number;motion?:{start:Point;target:Point;elapsed:number;duration:number;startYaw:number;targetYaw:number};}
export interface TrainingPallet extends Point {id:string;lot:string;mass:number;room:'rm'|'fg';destination:Point;location:string;}
export interface HandlingState {equipment:Record<EquipmentId,Equipment>;pallets:Record<EquipmentId,TrainingPallet>;selected:EquipmentId;message:string;events:{sequence:number;equipment:EquipmentId;action:string;accepted:boolean;message:string}[];revision:number;}
export interface HandlingContext {room:Room;operator:Point;live:boolean;paused:boolean;freePractice?:boolean;barcode?:string;documents?:boolean;receiver?:string;check?:Check;}
export interface HandlingResult {state:HandlingState;wms:WmsState;accepted:boolean;message:string;}
export const equipmentIds:EquipmentId[]=['FL-RM-01','HP-PM-01','HP-FG-01'];
export const equipmentTitles:Record<EquipmentId,string>={'FL-RM-01':'Forklift listrik · Receiving RM','HP-PM-01':'Hand pallet · PM sekunder','HP-FG-01':'Hand pallet · Finished Goods'};
export const bayNames:Record<EquipmentId,string>={'FL-RM-01':'Q-RM-01 · Karantina bahan awal','HP-PM-01':'Transfer PM sekunder → Secondary','HP-FG-01':'Staging FG Released → Dispatch'};
export const handlingLanes:Record<EquipmentId,{minX:number;maxX:number;minZ:number;maxZ:number}>={'FL-RM-01':{minX:-13,maxX:-7,minZ:-14,maxZ:12.5},'HP-PM-01':{minX:20.75,maxX:23.5,minZ:4.7,maxZ:16.3},'HP-FG-01':{minX:4.8,maxX:8,minZ:0,maxZ:8.5}};
export function createHandling():HandlingState {
 const make=(id:EquipmentId,kind:Equipment['kind'],room:Equipment['room'],x:number,z:number):Equipment=>({id,kind,room,x,z,yaw:0,lift:.06,power:false,brake:true,belt:false,checks:[],verified:false,horn:false,carrying:false,delivered:false,handover:false,travel:0});
 return{equipment:{'FL-RM-01':make('FL-RM-01','forklift','rm',-10,-8),'HP-PM-01':make('HP-PM-01','handpallet','rm',21.5,9.2),'HP-FG-01':make('HP-FG-01','handpallet','fg',6,5)},
  pallets:{'FL-RM-01':{id:'SIM-PAL-RM-01',lot:'RM-IN-01',mass:45,room:'rm',x:-10,z:-10.75,destination:{x:-10,z:-3.75},location:'Q-RM-01'},'HP-PM-01':{id:'SIM-PAL-PM-01',lot:'PM-S-01',mass:140,room:'rm',x:21.5,z:6.95,destination:{x:21.5,z:13.95},location:'PM_TRANSFER'},'HP-FG-01':{id:'SIM-PAL-FG-01',lot:'FG-R-01',mass:160,room:'fg',x:6,z:2.75,destination:{x:6,z:5.75},location:'FG_DISPATCH'}},selected:'FL-RM-01',message:'Latihan sintetis. Pilih alat, baca label dan ikuti urutan kerja. Tidak menerbitkan pelulusan mutu.',events:[],revision:0};
}
export function forkPoint(e:Equipment):Point {const reach=e.kind==='forklift'?1.75:1.25;return{x:e.x-Math.sin(e.yaw)*reach,z:e.z-Math.cos(e.yaw)*reach};}
export function equipmentFootprints(s:HandlingState,room:Room){
 return equipmentIds.flatMap(id=>{
  const e=s.equipment[id],p=s.pallets[id];if(e.room!==room)return[];
  const w=e.kind==='forklift'?1.3:.76,d=e.kind==='forklift'?3.65:2.0,center=e.kind==='forklift'?.65:.6;
  const body={x:e.x-Math.sin(e.yaw)*center,z:e.z-Math.cos(e.yaw)*center,width:Math.abs(Math.cos(e.yaw))*w+Math.abs(Math.sin(e.yaw))*d,depth:Math.abs(Math.sin(e.yaw))*w+Math.abs(Math.cos(e.yaw))*d};
  return e.carrying?[body]:[body,{x:p.x,z:p.z,width:1.2,depth:1.05}];
 });
}
export function equipmentClear(s:HandlingState,e:Equipment,next:Point,yaw:number,operator?:Point):boolean {
 const b=shellBounds[e.room],lane=handlingLanes[e.id],width=e.kind==='forklift'?1.3:.76,rear=e.kind==='forklift'?.98:.38,front=e.kind==='forklift'?2.4:1.7;
 const staticBoxes=obstacles[e.room],ownPallet=s.pallets[e.id],chassisFront=e.kind==='forklift'?.92:.27;
 for(const u of [-width/2,0,width/2])for(let v=-front;v<=rear+.01;v+=.24){
  const x=next.x+u*Math.cos(yaw)+v*Math.sin(yaw),z=next.z-u*Math.sin(yaw)+v*Math.cos(yaw);
  if(x<b.minX+.18||x>b.maxX-.18||z<b.minZ+.18||z>b.maxZ-.18)return false;
  if(x<lane.minX||x>lane.maxX||z<lane.minZ||z>lane.maxZ)return false;
  if(staticBoxes.some(o=>Math.abs(x-o.x)<o.width/2+.10&&Math.abs(z-o.z)<o.depth/2+.10))return false;
  if(!e.carrying&&v>=-chassisFront&&Math.abs(x-ownPallet.x)<.57&&Math.abs(z-ownPallet.z)<.48)return false;
  if(operator&&Math.hypot(x-operator.x,z-operator.z)<.65)return false;
  for(const id of equipmentIds){
   const other=s.equipment[id];if(other.id===e.id||other.room!==e.room)continue;
   if(Math.hypot(x-other.x,z-other.z)<(other.kind==='forklift'?1.5:1.1))return false;
   const p=s.pallets[id];if(!other.carrying&&Math.abs(x-p.x)<.7&&Math.abs(z-p.z)<.65)return false;
  }
 }
 return true;
}
function record(s:HandlingState,id:EquipmentId,action:string,accepted:boolean,message:string):HandlingState {return{...s,revision:s.revision+1,message,events:[...s.events,{sequence:s.events.length+1,equipment:id,action,accepted,message}]};}
/** All mechanics are local teaching state. WMS operations reuse its existing validations atomically. */
export function handleEquipment(input:HandlingState,wms:WmsState,id:EquipmentId,action:HandlingAction,c:HandlingContext):HandlingResult {
 const fail=(message:string):HandlingResult=>({state:record(input,id,action,false,message),wms,accepted:false,message});
 if(!c.live||c.paused)return fail('Aksi dihentikan: akses tidak aktif atau simulasi dijeda.');
 const current=input.equipment[id],p=input.pallets[id];
 if(current.room!==c.room||Math.hypot(current.x-c.operator.x,current.z-c.operator.z)>7)return fail('Dekati alat pada jalur aman untuk mengoperasikan, maksimal 7 m.');
 if(current.motion&&action!=='stop')return fail('Hentikan alat sebelum memilih tindakan berikutnya.');
 let s=structuredClone(input),e=s.equipment[id],lot=wms.lots.find(l=>l.id===p.lot)!,nextWms=wms;
 const done=(text:string):HandlingResult=>({state:record(s,id,action,true,text),wms:nextWms,accepted:true,message:text});
 if(action==='stop'){
  delete e.motion;e.brake=true;
  return done('Alat berhenti dan rem parkir aktif.');
 }
 if(action==='prepare-practice'||action==='reset-practice'){
  if(!c.freePractice||!e.brake)return fail('Aktifkan rem. Kendali ini tersedia dalam Jelajah bebas.');
  if(action==='reset-practice'){
   const initial=createHandling();
   s.equipment[id]=initial.equipment[id];
   s.pallets[id]=initial.pallets[id];
   return done('Alat dan pallet kembali ke posisi awal latihan.');
  }
  e.checks=Object.keys(checkLabels) as Check[];
  e.belt=e.kind==='forklift';e.power=true;e.horn=false;
  return done(e.kind==='forklift'?'Forklift siap dan rem aktif. Periksa jalur, bunyikan klakson, lalu lepas rem untuk bergerak.':'Handle siap dipegang dan rem aktif. Periksa jalur, beri peringatan, lalu lepas rem untuk bergerak.');
 }
 if(action==='inspect'){if(!c.check)return fail('Pilih komponen yang diperiksa.');if(!e.brake)return fail('Aktifkan rem sebelum pemeriksaan.');e.checks=[...new Set([...e.checks,c.check])];return done(checkLabels[c.check]+' · pemeriksaan latihan dicatat.');}
 if(action==='verify'){if(c.barcode!==lot.barcode)return fail('Barcode tidak cocok. Baca label pallet; jangan menebak identitas.');e.verified=true;return done('Identitas cocok: '+lot.id+' / '+lot.status+'. Periksa dokumen dan tujuan.');}
 if(action==='receive'||action==='pick'||action==='handover'){
  if(c.freePractice)return fail('Dokumen dan stok latihan tersedia untuk dibaca dalam Jelajah bebas.');
  if(!e.verified||c.barcode!==lot.barcode)return fail('Verifikasi label yang benar terlebih dahulu.');
  if(action==='handover'&&!e.delivered)return fail('Pallet harus telah diletakkan di bay tujuan.');
  const request=wms.requests.find(r=>r.kind===lot.kind);
  const command={id:'HANDLING-'+id+'-'+(input.events.length+1),actor:'student' as const,action:action==='receive'?'receive' as const:action==='pick'?'pick' as const:lot.kind==='FG'?'dispatch' as const:'transfer' as const,lot:lot.id,barcode:c.barcode,qty:action==='receive'?lot.expected:request?.qty,po:lot.po,sourceDocument:lot.sourceDocument,request:request?.id,route:request?.route,documents:!!c.documents,receiver:c.receiver,reason:'Latihan penanganan pallet '+id};
  const result=applyCommand(wms,command);if(!result.accepted)return fail(result.message);nextWms=result.state;
  if(action==='handover')e.handover=true;
  return done(result.message);
 }
 if(action==='belt'){e.belt=!e.belt;return done(e.belt?'Sabuk pengaman terpasang dalam latihan.':'Sabuk pengaman dilepas.');}
 if(action==='power'){
  if(e.checks.length<6)return fail('Selesaikan enam pemeriksaan alat sebelum mulai.');
  if(e.kind==='forklift'&&!e.belt)return fail('Pasang sabuk pengaman sebelum menyalakan forklift.');
  if(!e.brake)return fail('Aktifkan rem saat menyalakan atau mematikan alat.');e.power=!e.power;
  return done(e.kind==='handpallet'?(e.power?'Handle dipegang. Lepas rem roda hanya setelah jalur aman.':'Handle dilepas setelah alat aman.'):(e.power?'Alat siap. Lepas rem hanya setelah jalur aman.':'Daya dimatikan.'));
 }
 if(action==='brake'){e.brake=!e.brake;return done(e.brake?'Rem parkir aktif.':'Rem dilepas. Pastikan jalur bebas.');}
 if(action==='horn'){e.horn=true;return done(e.kind==='forklift'?'Klakson latihan dibunyikan. Periksa arah gerak.':'Peringatan lisan latihan diberikan. Periksa jalur pejalan kaki.');}
 if(action==='park'){
  if(e.carrying||e.lift>.075)return fail('Letakkan muatan di bay dan turunkan garpu sebelum parkir.');
  e.brake=true;e.power=false;e.belt=false;return done('Alat diparkir: garpu turun, rem aktif, daya mati.');
 }
 if(!e.power||e.checks.length<6)return fail('Alat belum siap. Periksa alat dan aktifkan dahulu.');
 if(action==='raise'||action==='lower'){
  if(!e.brake)return fail('Aktifkan rem sebelum menaikkan atau menurunkan muatan.');
  const max=e.kind==='forklift'?1.5:.19;e.lift=Math.max(.06,Math.min(max,e.lift+(action==='raise'?.12:-.12)));return done('Tinggi garpu '+Math.round(e.lift*100)+' cm'+(e.kind==='handpallet'?' · pompa / katup hidraulik.':'.'));
 }
 if(action==='attach'){
  if(!e.brake||e.lift>.075)return fail('Berhenti dengan rem aktif dan garpu rendah sebelum masuk pallet.');
  if(e.carrying||e.delivered)return fail('Pallet ini sudah diambil atau telah diselesaikan.');
  if(!c.freePractice&&!e.verified)return fail('Verifikasi barcode dan status muatan sebelum mengambil.');
  if(p.mass>1000)return fail('Beban melebihi pelat kapasitas latihan 1.000 kg.');
  if(!c.freePractice&&id==='FL-RM-01'&&!['RECEIVED','QUARANTINE'].includes(lot.status))return fail('Selesaikan penerimaan; pallet ini hanya menuju karantina.');
  if(!c.freePractice&&id!=='FL-RM-01'&&(!['RELEASED','FG_RELEASED'].includes(lot.status)||!wms.transfers.some(t=>t.lot===lot.id&&t.state==='PICKED')))return fail('Diperlukan lot Released, belum kedaluwarsa, dengan reservasi picking yang benar.');
  const point=forkPoint(e);if(Math.hypot(point.x-p.x,point.z-p.z)>.42)return fail('Selaraskan garpu dengan pallet. Dekati perlahan; jangan menembus sisi pallet.');
  if(Math.abs(Math.sin(e.yaw))>.20||Math.cos(e.yaw)<.97)return fail('Masuk lurus dari sisi bukaan pallet.');
  e.carrying=true;return done('Pallet terhubung pada garpu. Angkat rendah sebelum bergerak.');
 }
 if(action==='deposit'){
  if(!e.carrying||!e.brake||e.lift>.075)return fail('Berhenti, aktifkan rem dan turunkan garpu sebelum melepas pallet.');
  const point=forkPoint(e);if(Math.hypot(point.x-p.destination.x,point.z-p.destination.z)>.48)return fail('Lokasi salah. Letakkan hanya di bay '+bayNames[id]+'.');
  if(id==='FL-RM-01'&&!c.freePractice){
   const result=applyCommand(wms,{id:'HANDLING-Q-'+(input.events.length+1),actor:'student',action:'quarantine',lot:lot.id,barcode:lot.barcode,location:'Q-RM-01',reason:'Pallet tiba di bay karantina dalam latihan'});
   if(!result.accepted)return fail(result.message);nextWms=result.state;
  }
  s.pallets[id]={...p,x:point.x,z:point.z};e.carrying=false;e.delivered=true;
  if(c.freePractice)return done('Pallet latihan diletakkan di bay. Parkirkan alat atau ulangi latihan.');
  return done(id==='FL-RM-01'?'Pallet masuk Q-RM-01. Status tetap KARANTINA; mintakan sampling QC.':'Pallet tiba di staging yang benar. Lengkapi dokumen dan penerima untuk serah terima.');
 }
 if(e.brake)return fail('Rem aktif. Lepas rem untuk bergerak.');
 if(e.lift>.27)return fail('Gerak ditahan: garpu terlalu tinggi. Turunkan ke posisi angkut rendah.');
 if(e.carrying&&e.lift<.10)return fail('Angkat pallet secukupnya agar tidak menyeret lantai.');
 if(!e.horn)return fail('Berikan peringatan dan periksa jalur sebelum bergerak.');
 const turning=action==='left'||action==='right';if(!turning&&!['forward','reverse'].includes(action))return fail('Aksi tidak tersedia.');
 const angle=turning?e.yaw+(action==='left'?1:-1)*Math.PI/12:e.yaw,sign=action==='reverse'?-1:1;
 const target=turning?{x:e.x,z:e.z}:{x:e.x-Math.sin(e.yaw)*sign,z:e.z-Math.cos(e.yaw)*sign};
 for(let i=0;i<=25;i++){const t=i/25;if(!equipmentClear(s,e,{x:e.x+(target.x-e.x)*t,z:e.z+(target.z-e.z)*t},e.yaw+(angle-e.yaw)*t,c.operator))return fail('Gerak ditahan: ruang putar, pejalan kaki, dinding atau objek menghalangi.');}
 e.motion={start:{x:e.x,z:e.z},target,elapsed:0,duration:turning?.8:1.7,startYaw:e.yaw,targetYaw:angle};
 return done(turning?'Kemudi bergerak perlahan.':'Alat bergerak 1 m dengan muatan rendah.');
}

export function secureHandling(state:HandlingState,room:Room):HandlingState {
 const active=equipmentIds.filter(id=>state.equipment[id].room===room&&(state.equipment[id].motion||!state.equipment[id].brake));
 if(!active.length)return state;
 const equipment={...state.equipment};
 for(const id of active)equipment[id]={...equipment[id],motion:undefined,brake:true};
 return {...state,equipment,message:'Alat berhenti dan rem aktif saat Anda meninggalkan ruangan.'};
}

export function advanceHandling(input:HandlingState,dt:number,operator:Point,live:boolean,paused:boolean,room:Room):HandlingState {
 if(!live||paused||!Number.isFinite(dt)||dt<=0)return input;
 let next:HandlingState|undefined;
 for(const id of equipmentIds){
  const original=input.equipment[id];if(!original.motion||original.room!==room)continue;
  next??={...input,equipment:{...input.equipment}};
  const m={...original.motion};
  const e:Equipment={...original,motion:m};
  next.equipment[id]=e;
  const elapsed=Math.min(m.duration,m.elapsed+Math.min(dt,.05)),t=elapsed/m.duration;
  const point={x:m.start.x+(m.target.x-m.start.x)*t,z:m.start.z+(m.target.z-m.start.z)*t},yaw=m.startYaw+(m.targetYaw-m.startYaw)*t;
  if(!equipmentClear(next,e,point,yaw,operator)){
   delete e.motion;e.brake=true;next=record(next,id,'emergency-stop',false,'Alat berhenti: objek atau pejalan kaki memasuki jalur.');continue;
  }
  const distance=(e.x-point.x)*Math.sin(e.yaw)+(e.z-point.z)*Math.cos(e.yaw);
  e.travel+=distance;Object.assign(e,point,{yaw});m.elapsed=elapsed;
  if(elapsed>=m.duration)Object.assign(e,{motion:undefined});
 }
 return next||input;
}

export function scenarioProgress(wms:WmsState,h:HandlingState){
 const accepted=(lot:string,action:string)=>wms.evidence.some(e=>e.lot===lot&&e.action===action&&e.accepted);
 return[
  {id:'WH-01',title:'Penerimaan bahan awal',description:'Cocokkan PO, label, kondisi kemasan dan jumlah 25 kg.',done:accepted('RM-IN-01','receive')},
  {id:'WH-02',title:'Forklift → karantina',description:'Periksa alat; angkat rendah, bawa, turunkan dan letakkan di Q-RM-01.',done:h.equipment['FL-RM-01'].delivered},
  {id:'WH-03',title:'Permintaan sampling QC',description:'Mintakan sampling pada stasiun karantina; tidak meluluskan bahan.',done:accepted('RM-IN-01','sample_request')},
  {id:'WH-04',title:'Putaway material Released',description:'Latihan terpisah memakai fixture RM-A-01 atau PM yang telah diluluskan. Scan lokasi yang benar; ini bukan pelulusan lot baru.',done:accepted('RM-A-01','putaway')||accepted('PM-P-01','putaway')||accepted('PM-S-01','putaway')},
  {id:'WH-05',title:'Picking RM sesuai FEFO',description:'Baca permintaan SIM-TAB-001. Pilih RM-A-01 yang eligible; tolak lot kedaluwarsa.',done:accepted('RM-A-01','pick')},
  {id:'WH-06',title:'Transfer RM ke Penimbangan',description:'Serah terima pada titik barang dengan jumlah, dokumen dan penerima sesuai. Bukan pintu personel.',done:accepted('RM-A-01','transfer')},
  {id:'WH-07',title:'Picking dan transfer PM',description:'Pisahkan PM primer dan sekunder; periksa artwork R01. Hand pallet PM sekunder menuju bay Secondary.',done:accepted('PM-P-01','pick')&&accepted('PM-S-01','pick')&&h.equipment['HP-PM-01'].handover},
  {id:'WH-08',title:'FG Receiving ke karantina',description:'Cocokkan dokumen BPR dan jumlah dari Secondary. FG-IN-01 belum boleh dikirim tanpa pelulusan QA.',done:accepted('FG-IN-01','receive')},
  {id:'WH-09',title:'Penanganan keputusan QA',description:'Gunakan fixture keputusan QA FG-R-01 untuk latihan putaway Released. FG-IN-01 tetap karantina; HOLD tetap terpisah.',done:accepted('FG-R-01','putaway')},
  {id:'WH-10',title:'Dispatch dan rekonsiliasi',description:'Hand pallet FG-R-01 Released menuju staging. Cocokkan order, jumlah, batch, dokumen dan penerima; parkirkan alat aman.',done:h.equipment['HP-FG-01'].handover&&accepted('FG-R-01','dispatch')}
 ];
}
