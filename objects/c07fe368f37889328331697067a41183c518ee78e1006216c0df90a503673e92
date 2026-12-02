import {useCallback,useEffect,useMemo,useRef,useState,type Dispatch,type MutableRefObject,type SetStateAction} from 'react';
import {advanceHandling,bayNames,checkLabels,createHandling,equipmentIds,equipmentTitles,handleEquipment,scenarioProgress,secureHandling,type Check,type EquipmentId,type HandlingAction,type HandlingState} from './handling';
import type {WmsState} from './wms';
import type {Pose,Room} from './layout';
import type {RoomAction} from '../../components/scene-ui/useRoomUIAdapter';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import './WarehouseOperations.css';

export interface WarehouseOperationsAdapter {
 state:HandlingState;room:Room;wms:WmsState;barcode:string;setBarcode:(value:string)=>void;documents:boolean;setDocuments:(value:boolean)=>void;receiver:string;setReceiver:(value:string)=>void;
 select:(id:EquipmentId)=>void;open:(id?:EquipmentId)=>void;command:(action:HandlingAction,check?:Check)=>void;advance:(dt:number)=>void;
 read:()=>HandlingState;leave:(room:Room)=>void;actions:RoomAction[];xrActions:RoomAction[];task:string;xrBody:string[];
}
export function useWarehouseOperations({wms,setWms,room,pose,paused,covered,live,showPanel,freePractice}:{wms:WmsState;setWms:Dispatch<SetStateAction<WmsState>>;room:Room;pose:MutableRefObject<Pose>;paused:boolean;covered:boolean;live:()=>boolean;showPanel:()=>void;freePractice:boolean}):WarehouseOperationsAdapter {
 const [state,setState]=useState(createHandling),[barcode,setBarcode]=useState(''),[documents,setDocuments]=useState(false),[receiver,setReceiver]=useState('');
 const physical=useRef(state);
 const current=useRef({wms,room,paused,covered,live,barcode,documents,receiver});current.current={wms,room,paused,covered,live,barcode,documents,receiver};
 const read=useCallback(()=>physical.current,[]);
 const commit=useCallback((next:HandlingState)=>{physical.current=next;setState(next);},[]);
 const select=useCallback((id:EquipmentId)=>{
  if(!current.current.live()||current.current.paused||isPresentationPaused()||physical.current.selected===id)return;
  commit({...physical.current,selected:id});setBarcode('');setDocuments(false);setReceiver('');
 },[commit]);
 const open=useCallback((id?:EquipmentId)=>{
  const c=current.current,selected=physical.current.equipment[physical.current.selected];
  if(!c.live()||c.paused||isPresentationPaused())return;
  const choice=id||(selected.room===c.room?selected.id:equipmentIds.find(key=>physical.current.equipment[key].room===c.room));
  if(choice)select(choice);
  showPanel();
 },[select,showPanel]);
 const command=useCallback((action:HandlingAction,check?:Check)=>{
  const c=current.current;if(!c.live()||c.paused||isPresentationPaused()||document.hidden)return;
  const currentState=physical.current;
  const result=handleEquipment(currentState,c.wms,currentState.selected,action,{room:c.room,operator:pose.current,live:true,paused:false,freePractice,barcode:c.barcode,documents:c.documents,receiver:c.receiver,check});
  commit(result.state);if(result.wms!==c.wms){current.current.wms=result.wms;setWms(result.wms);}
 },[commit,freePractice,pose,setWms]);
 const leave=useCallback((from:Room)=>{
  const before=physical.current,next=secureHandling(before,from);
  if(next!==before)commit(next);
 },[commit]);
 const advance=useCallback((dt:number)=>{
  const c=current.current,before=physical.current;
  const next=advanceHandling(before,dt,pose.current,c.live(),c.paused||c.covered||isPresentationPaused()||document.hidden,c.room);
  if(next===before)return;
  physical.current=next;
  // The scene reads the active pose each frame. Refresh the controls when movement ends.
  if(equipmentIds.some(id=>before.equipment[id].motion&&!next.equipment[id].motion))setState(next);
 },[pose]);
 const actions:RoomAction[]=useMemo(()=>[
  {id:'operations',label:'Skenario & alat gudang',run:()=>open()},
  ...equipmentIds.filter(id=>state.equipment[id].room===room).map(id=>({id:'equipment-'+id,label:equipmentTitles[id],run:()=>open(id)})),
 ],[open,room,state.equipment]);
 const selected=state.equipment[state.selected],pallet=state.pallets[state.selected],lot=wms.lots.find(l=>l.id===pallet.lot)!;
 const xrActions:RoomAction[]=freePractice?[
  ...practiceActions(selected,command),
  {id:'reset-practice',label:'Ulangi latihan alat',disabled:!!selected.motion||!selected.brake,run:()=>command('reset-practice')},
 ]:[
  ...(!selected.power?(Object.keys(checkLabels) as Check[]).map(check=>({id:'check-'+check,label:(selected.checks.includes(check)?'OK / ':'')+checkLabels[check],run:()=>command('inspect',check)})):[]),
  {id:'scan-pallet',label:'Pindai label pallet '+lot.id,run:()=>{current.current.barcode=lot.barcode;setBarcode(lot.barcode);command('verify');}},
  {id:'documents',label:documents?'Dokumen sudah diperiksa':'Konfirmasi pemeriksaan dokumen',pressed:documents,run:()=>{current.current.documents=!current.current.documents;setDocuments(current.current.documents);}},
  {id:'receipt-pick',label:selected.id==='FL-RM-01'?'Catat penerimaan':'Reservasi picking',run:()=>command(selected.id==='FL-RM-01'?'receive':'pick')},
  ...groupActions.flatMap(([,items])=>items).filter(([action])=>action!=='belt'||selected.kind==='forklift').map(([action,label])=>({id:'handling-'+action,label:action==='power'&&selected.kind==='handpallet'?'Pegang / lepas handle':label,disabled:!!selected.motion&&action!=='stop',run:()=>command(action)})),
  ...(selected.id==='FL-RM-01'?[]:[{id:'receiver',label:'Konfirmasi penerima sintetis',run:()=>{current.current.receiver='SIM-'+selected.id+'-RECEIVER';setReceiver(current.current.receiver);}},{id:'handover',label:'Catat serah terima di bay',run:()=>command('handover')}]),
 ];
 const tasks=scenarioProgress(wms,state).filter(m=>room==='fg'?['WH-08','WH-09','WH-10'].includes(m.id):room==='rm'?!['WH-08','WH-09','WH-10'].includes(m.id):true);
 const task=room==='hub'?'Orientasi alur material dan pilih skenario Gudang':tasks.find(m=>!m.done)?.title||'Tinjau catatan dan parkirkan alat dengan aman';
 const xrBody=[state.message,lot.id+' / '+lot.status+' / EXP '+lot.expiry,'Tujuan: '+bayNames[selected.id],'Data sintetis. Periksa alat dan jalur; muatan rendah saat bergerak.'];
 return{state,room,wms,barcode,setBarcode,documents,setDocuments,receiver,setReceiver,select,open,command,advance,read,leave,actions,xrActions,task,xrBody};
}

const groupActions:[string,[HandlingAction,string][]][]=[
 ['Siapkan alat',[['belt','Sabuk pengaman'],['power','Aktif / nonaktif'],['brake','Rem parkir'],['horn','Beri peringatan']]],
 ['Gerak perlahan',[['forward','Maju 1 m'],['reverse','Mundur 1 m'],['left','Belok kiri 15°'],['right','Belok kanan 15°'],['stop','Hentikan alat']]],
 ['Tangani pallet',[['attach','Masukkan garpu'],['raise','Angkat / pompa'],['lower','Turunkan garpu'],['deposit','Letakkan di bay'],['park','Parkir aman']]],
];
function practiceActions(e:HandlingState['equipment'][EquipmentId],command:WarehouseOperationsAdapter['command']):RoomAction[]{
 const action=(name:HandlingAction,label:string,disabled=false):RoomAction=>({id:'handling-'+name,label,disabled,run:()=>command(name)});
 const moving=!!e.motion,driveBlocked=moving||!e.power||e.brake||!e.horn;
 return [
  e.power?action('power',e.kind==='forklift'?'Matikan daya':'Lepas handle',moving||!e.brake):action('prepare-practice',e.kind==='forklift'?'Siapkan forklift':'Siapkan hand pallet',!e.brake),
  action('horn',e.kind==='forklift'?'Bunyikan klakson':'Beri peringatan',moving||!e.power),
  action('brake',e.brake?'Lepas rem':'Aktifkan rem',moving||!e.power),
  action('forward','Maju 1 m',driveBlocked),action('reverse','Mundur 1 m',driveBlocked),
  action('left','Belok kiri 15°',driveBlocked),action('right','Belok kanan 15°',driveBlocked),
  action('stop','Hentikan alat',!moving&&e.brake),
  action('attach','Masukkan garpu',moving||!e.power||!e.brake||e.carrying||e.delivered),
  action('raise','Angkat garpu',moving||!e.power||!e.brake),action('lower','Turunkan garpu',moving||!e.power||!e.brake),
  action('deposit','Letakkan pallet',moving||!e.power||!e.brake||!e.carrying),
 ];
}

function EquipmentStatus({equipment:e}:{equipment:HandlingState['equipment'][EquipmentId]}){
 return <div className="ops-indicators">
  <span data-state={e.power?'on':undefined}>{e.power?'Siap':'Nonaktif'}</span>
  <span>{e.brake?'Rem aktif':'Rem lepas'}</span>
  <span>Garpu {Math.round(e.lift*100)} cm</span>
  <span data-state={e.motion?'moving':undefined}>{e.motion?'Sedang bergerak':e.delivered?'Pallet di bay':e.carrying?'Membawa pallet':'Berhenti'}</span>
 </div>;
}

export function WarehousePracticePanel({adapter:a}:{adapter:WarehouseOperationsAdapter}){
 const e=a.state.equipment[a.state.selected],actions=practiceActions(e,a.command);
 const instruction=e.motion?'Amati gerak alat dan muatan pada jalur bertanda.':!e.power?'Siapkan alat dan pastikan jalur bebas.':
  !e.horn?'Beri peringatan sebelum melepas rem.':e.delivered?'Pallet di bay. Anda bisa mematikan alat atau mengulangi latihan.':
  'Sejajarkan garpu dengan bukaan pallet. Aktifkan rem saat mengangkat dan menurunkan.';
 return <div className="warehouse-operations ops-practice">
  <EquipmentStatus equipment={e}/>
  <p className="ops-instruction">{instruction}</p>
  <p className="ops-feedback" role="status">{a.state.message}</p>
  <div className="ops-practice-controls">{actions.map(action=><button type="button" key={action.id} className={action.id==='handling-stop'?'ops-stop':action.id.includes('prepare')?'ops-primary':undefined} disabled={action.disabled} onClick={action.run}>{action.label}</button>)}</div>
  <details><summary>Tujuan dan petunjuk muatan</summary>
   <p>Bawa pallet latihan ke {bayNames[e.id]}. Maju satu langkah untuk menyelaraskan. Masukkan garpu, angkat rendah, lalu mundur ke bay bertanda. Turunkan sebelum melepas pallet.</p>
   <p>Gerakan ini memakai pallet latihan. Stok pada peta tetap sama.</p>
   <button type="button" disabled={!!e.motion||!e.brake} onClick={()=>a.command('reset-practice')}>Ulangi latihan alat</button>
  </details>
 </div>;
}

export function WarehouseOperationsPanel({adapter:a}:{adapter:WarehouseOperationsAdapter}){
 const [tab,setTab]=useState<'scenario'|'equipment'>('scenario');
 const e=a.state.equipment[a.state.selected],p=a.state.pallets[e.id],lot=a.wms.lots.find(l=>l.id===p.lot)!,missions=scenarioProgress(a.wms,a.state);
 useEffect(()=>{if(a.room!=='hub')setTab('equipment');},[a.state.selected,a.room]);
 return <div className="warehouse-operations">
  <p className="ops-scope">Latihan sintetis · transaksi lokal · bukan sertifikasi operator</p>
  <div className="ops-tabs"><button type="button" aria-pressed={tab==='scenario'} onClick={()=>setTab('scenario')}>Skenario latihan</button><button type="button" aria-pressed={tab==='equipment'} onClick={()=>setTab('equipment')}>Forklift / hand pallet</button></div>
  {tab==='scenario'?<>
   <p>Ikuti urutan kerja. Bahan baru masuk tetap karantina; operator gudang tidak melakukan pelulusan QC/QA. Kemajuan berikut mencatat latihan ini.</p>
   <ol className="ops-missions">{missions.map(m=><li key={m.id} className={m.done?'ops-done':''}><span>{m.id} · {m.done?'Tercatat':'Belum selesai'}</span><strong>{m.title}</strong><p>{m.description}</p></li>)}</ol>
   <p>Kasus koreksi: barcode salah, lot kedaluwarsa, artwork lama/HOLD, jalur salah, alat belum diperiksa, rem masih aktif, garpu terlalu tinggi dan orang masuk jalur.</p>
  </>:<>
   <label>Alat dan lokasi<select aria-label="Alat gudang" value={e.id} onChange={event=>a.select(event.target.value as EquipmentId)}>{equipmentIds.map(id=><option key={id} value={id}>{equipmentTitles[id]} · {a.state.equipment[id].room==='rm'?'RM/PM':'FG'}</option>)}</select></label>
   <div className="ops-machine-summary"><strong>{equipmentTitles[e.id]}</strong><span>{e.room===a.room?'Dekati alat, lalu gunakan kendali di bawah.':'Alat berada di ruang '+(e.room==='rm'?'RM & PM':'Finished Goods')+'. Masuk melalui pintu Hub.'}</span><span>Pelat kapasitas latihan: 1.000 kg · Bruto pallet: {p.mass} kg</span><span>Tujuan: {bayNames[e.id]}</span></div>
   <p className="ops-feedback" role="status">{a.state.message}</p>
   <h3>1. Pemeriksaan sebelum digunakan</h3>
   <p>Amati komponen alat 3D dan jalurnya. Catat setiap pemeriksaan; jangan lanjutkan bila alat tidak layak.</p>
   <div className="ops-checks">{(Object.keys(checkLabels) as Check[]).map(check=><button type="button" key={check} aria-pressed={e.checks.includes(check)} disabled={!!e.motion} onClick={()=>a.command('inspect',check)}>{e.checks.includes(check)?'✓ ':''}{checkLabels[check]}</button>)}</div>
   <h3>2. Identitas dan dokumen muatan</h3>
   <div className="ops-lot"><strong>{lot.name}</strong><span>{lot.id} · {lot.status} · {lot.qty} {lot.unit}</span><span>Batch {lot.batch} · EXP {lot.expiry}</span><span>Lokasi {lot.location}{lot.artwork?' · Artwork '+lot.artwork:''}</span><code>{lot.barcode}</code></div>
   <label>Barcode pada label<input aria-label="Barcode muatan" value={a.barcode} onChange={event=>a.setBarcode(event.target.value)} placeholder="Baca dan masukkan barcode pallet"/></label>
   <label className="wh-checkbox"><input type="checkbox" checked={a.documents} onChange={event=>a.setDocuments(event.target.checked)}/>PO / BPR, identitas, kondisi kemasan dan jumlah telah sesuai</label>
   <div className="ops-actions"><button type="button" onClick={()=>a.command('verify')}>Verifikasi label</button><button type="button" onClick={()=>a.command(e.id==='FL-RM-01'?'receive':'pick')}>{e.id==='FL-RM-01'?'Catat penerimaan 25 kg':'Reservasi picking sesuai permintaan'}</button></div>
   <h3>3. Operasikan alat</h3>
   <EquipmentStatus equipment={e}/>
   <p>Selaraskan garpu lurus pada bukaan pallet. Rem aktif saat angkat/turun; muatan rendah saat bergerak. Jeda menghentikan gerakan alat.</p>
   {groupActions.map(([name,actions])=><div key={name} className="ops-control-group"><h4>{name}</h4><div className="ops-actions">{actions.filter(([action])=>action!=='belt'||e.kind==='forklift').map(([action,label])=><button type="button" key={action} disabled={!!e.motion&&action!=='stop'} onClick={()=>a.command(action)}>{action==='power'&&e.kind==='handpallet'?'Pegang / lepas handle':label}</button>)}</div></div>)}
   {e.kind==='handpallet'&&<p>Model latihan ini memakai rem roda. Pegang handle sebelum menggerakkan. Hand pallet dipakai di lantai rata untuk angkut pendek; tidak untuk mengambil pallet di rak tinggi.</p>}
   {e.id!=='FL-RM-01'&&<><h3>4. Serah terima setelah pallet tiba</h3><label>Identitas penerima<input aria-label="Penerima muatan" value={a.receiver} onChange={event=>a.setReceiver(event.target.value)} placeholder="Akun / fungsi penerima sintetis"/></label><button type="button" onClick={()=>a.command('handover')}>{e.id==='HP-FG-01'?'Verifikasi dispatch FG Released':'Catat serah terima ke Secondary'}</button></>}
   <details><summary>Catatan latihan alat ({a.state.events.length})</summary><ol>{a.state.events.slice(-15).map(event=><li key={event.sequence}>{event.equipment} · {event.accepted?'Diterima':'Ditahan'} · {event.message}</li>)}</ol></details>
  </>}
 </div>;
}
