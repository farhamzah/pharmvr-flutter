import {useLayoutEffect,useMemo,useState} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import JourneyTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {useQa} from './state';
import {Label,Box} from './Architecture';
import {equipment,equipmentButtons,equipmentIn,equipmentReading} from './reviewEquipment';
import {hasRoomScenario,roomScenarios} from './roomScenarios';
// Structured decisions remain local draft checks. This panel is shared by Quest rays and gaze;
// no dependency on a DOM overlay inside an immersive session.
export function ImmersiveReview(){
 const s=useQa(),{camera,gl}=useThree(),[page,setPage]=useState(0),[doc,setDoc]=useState(0);
 const pose=useMemo(()=>({p:new THREE.Vector3(),q:new THREE.Quaternion()}),[]);
 useLayoutEffect(()=>{const head=gl.xr.isPresenting?gl.xr.getCamera():camera;head.getWorldPosition(pose.p);const yaw=new THREE.Euler().setFromQuaternion(head.getWorldQuaternion(pose.q),'YXZ').y;pose.q.setFromEuler(new THREE.Euler(0,yaw,0));pose.p.add(new THREE.Vector3(0,0,-2.1).applyQuaternion(pose.q));},[s.activePanel,camera,gl,pose]);
 const c=s.case,id=s.activePanel;if(!id||!c||!hasRoomScenario(id))return null;
 const def=c.definition;
 const scenario=roomScenarios[id],device=equipmentIn(id);
 const send=(type:string,data:any)=>{if(!s.busy)void s.send(type,data,c.local_case_id);};
 let title=scenario.title,body='',feedback='',actions:{label:string;act:()=>void;disabled?:boolean}[]=[];
 const reason='BMR, log Engineering dan rekonsiliasi menunjukkan gangguan aliran udara FBD dan selisih bahan cetak yang belum selesai. Bukti QC hanya mencakup parameter pengujian, sehingga ketidakpastian dampak dan ketertelusuran perlu dikaji.';
 if(s.panelView==='equipment'&&device){
  const reading=equipmentReading(s.equipment,device);
  title=equipment[device].title;
  body=reading.title+' · '+reading.value+'. '+reading.details;
  actions=equipmentButtons(s.equipment,device).map(button=>({label:button.label,disabled:button.disabled,act:()=>s.operate(device,button.id)}));
 }else if(s.panelView==='exercise'){
  const selected=s.answers[id];
  body=scenario.question;
  actions=scenario.choices.map((option,index)=>({label:option.label,disabled:c.mode==='Assessment'&&selected!==undefined,act:()=>s.answer(id,index)}));
  if(selected!==undefined)feedback=c.mode==='Assessment'?'Respons dicatat.':scenario.choices[selected].feedback;
 }else if(id==='documents'){
  const d=def.documents[doc%def.documents.length];title=d.title+' / V'+d.version;body=d.text;
  actions=[{label:'Dokumen berikutnya',act:()=>setDoc(doc+1)},{label:'Gunakan / catat versi aktif',act:()=>send('document_reviewed',{evidence_id:d.id,version:d.version,disposition:'reviewed'})},{label:'Tolak sebagai versi historis',act:()=>send('document_reviewed',{evidence_id:d.id,version:d.version,disposition:'historical_rejected'})}];
 }else if(id==='deviation'){
  const steps=['Triage','Rekonsiliasi','Risiko','CAPA'];title='DEV / CAPA • '+steps[page%4];
  if(page%4===0){body='Log FBD: gangguan aliran udara 10.14–10.22. Rekonsiliasi bahan cetak belum lengkap. Pilih ruang lingkup kajian dan justifikasinya.';actions=[{label:'Proses & kemasan: investigasi dampak',act:()=>send('deviation_assessed',{classification:'process_and_packaging',justification:reason})},{label:'QC sesuai: kajian hanya laporan QC',act:()=>send('deviation_assessed',{classification:'qc_only',justification:'Laporan QC sesuai, sehingga kajian cukup dibatasi pada hasil pengujian tanpa memeriksa gangguan proses atau rekonsiliasi.'})}];}
  if(page%4===1){const p=def.packaging;body=`Leaflet: ${p.leaflet.issued} diterbitkan, ${p.leaflet.used} dipakai, ${p.leaflet.rejected} reject, ${p.leaflet.returned} kembali. Karton: ${p.carton.issued} diterbitkan, ${p.carton.used} dipakai, ${p.carton.rejected} reject, ${p.carton.returned} kembali. Pilih perhitungan dan tindakan.`;
   const delta=(p:any)=>p.issued-p.used-p.rejected-p.returned;
   actions=[{label:'Selisih '+delta(p.leaflet)+' / '+delta(p.carton)+'; hitung ulang & telusuri',act:()=>send('packaging_reconciled',{leaflet_delta:delta(p.leaflet),carton_delta:delta(p.carton),investigate:true,justification:'Diterbitkan dikurangi digunakan, reject dan pengembalian menyisakan selisih. Perlu hitung ulang bersaksi, telusuri rekaman pengembalian dan investigasi.'})},{label:'Tidak ada selisih; lanjutkan distribusi',act:()=>send('packaging_reconciled',{leaflet_delta:0,carton_delta:0,investigate:false,justification:'Hasil QC sesuai sehingga selisih kemasan dianggap tidak membutuhkan investigasi tambahan.'})}];}
  if(page%4===2){body='Nilai ketidakpastian dampak proses dan ketertelusuran bahan cetak. Hasil QC tidak membuktikan seluruh unit bebas dampak proses atau salah kemas.';actions=[{label:'Major: dampak perlu diinvestigasi',act:()=>send('risk_assessment_recorded',{rating:'major',justification:reason})},{label:'Minor: QC sesuai menghilangkan risiko',act:()=>send('risk_assessment_recorded',{rating:'minor',justification:'QC sesuai sehingga risiko proses serta ketertelusuran dianggap kecil dan tidak memerlukan kajian tambahan.'})}];}
  if(page%4===3){body='Bandingkan rencana: (A) amankan batch dan rekaman, verifikasi hipotesis sensor/damper, hitung ulang kemasan; Engineering/QA menindaklanjuti dalam 14 hari, verifikasi fungsi dan rekonsiliasi tiga batch latihan berikutnya. (B) tutup CAPA segera berdasarkan QC sesuai.';
   const data={containment:'Amankan karantina batch latihan beserta seluruh rekaman proses dan pengemasan.',root_cause:'Sensor atau damper diduga bermasalah; verifikasi kondisi aktual, log dan kalibrasi sebelum menetapkan penyebab.',root_cause_status:'hypothesis',actions:'Engineering memeriksa fungsi FBD dan kalibrasi; tim kemasan melakukan hitung ulang bersaksi dan menelusuri ketertelusuran.',owner:'QA / Engineering',due_date:new Date(Date.now()+14*86400000).toISOString().slice(0,10),effectiveness:'QA meninjau bukti fungsi FBD setelah perbaikan dan rekonsiliasi lengkap pada tiga batch latihan berikutnya sebelum menutup CAPA.',status:'OPEN'};
   actions=[{label:'Rencana A: CAPA terbuka + verifikasi',act:()=>send('capa_drafted',data)},{label:'Rencana B: tutup CAPA sekarang',act:()=>send('capa_drafted',{...data,status:'CLOSED'})}];}
  actions.push({label:'Tahap berikutnya →',act:()=>setPage(page+1)});
 }else if(['change','validation','audit'].includes(id)){
  const types:Record<string,string>={change:'change_assessed',validation:'validation_reviewed',audit:'audit_reviewed'};
  body=id==='change'?'Perubahan pada sensor/damper dapat memerlukan kajian dampak dan otorisasi. Kebutuhan change control ditentukan setelah investigasi.':id==='validation'?def.validation.gap:def.audit.finding+' '+def.audit.supplier;
  actions=[{label:'Catat gap dan eskalasi kajian',act:()=>send(types[id],{disposition:'assessment_required',justification:body+' Bukti belum lengkap; kaji dampak dan dokumentasikan hasil sebelum penutupan.'})},{label:'Anggap lengkap dan tutup',act:()=>send(types[id],{disposition:'closed',justification:'Bukti dianggap lengkap berdasarkan laporan QC sesuai tanpa kajian tambahan.'})}];
 }else if(id==='batch'){
  body='Tinjau bukti dokumen, deviasi FBD, rekonsiliasi, QRM, CAPA dan kajian pendukung. Peran '+c.actor_role+'. Rekomendasi latihan tidak meluluskan produk nyata.';
  actions=[{label:'HOLD: investigasi dan review QA',act:()=>send('qa_training_decision_recorded',{decision:'HOLD',justification:reason+' Rekomendasi HOLD untuk kajian QA berwenang; tidak ada pelulusan produk nyata.',reflection:'Akar masalah dan dampak seluruh unit belum diketahui. PPIC menahan rencana distribusi dan Gudang mempertahankan karantina batch latihan sampai investigasi serta review bukti selesai.'})},{label:'Release berdasarkan QC sesuai',act:()=>send('release_batch',{})},{label:'Tinjau draf lokal',act:()=>void s.readback()}];
 }else{body=scenario.brief+' '+scenario.objective;actions=[{label:'Tinjau catatan kasus',act:()=>void s.readback()}];}
 const tabs=[
  {label:'Kasus',act:()=>s.show('case')},
  ...(device?[{label:'Operasikan alat',act:()=>s.show('equipment')}]:[]),
  {label:'Cek pemahaman',act:()=>s.show('exercise')},
  {label:'Kembali',act:s.close},
 ];
 return <group position={pose.p} quaternion={pose.q} name="QA-Immersive-Evidence-Panel">
  <Box p={[0,0,-.04]} s={[2.72,1.98,.05]} c="#0d2c43" rough={.7}/>
  <Label at={[0,.815,0]} lines={[title]} w={2.52} h={.19} color="#83dfe6"/>
  <Label at={[0,.44,0]} lines={wrap(body,78)} w={2.46} h={.48}/>
  {actions.map((a,i)=><JourneyTouchTarget key={a.label} id={'qa-immersive-'+id+'-'+s.panelView+'-'+page+'-'+doc+'-'+i} label={a.label} disabled={s.busy||a.disabled} onSelect={a.act}><Label at={[0,.099-i*.175,.02]} lines={wrap(a.label,82)} w={2.40} h={.148} bg={a.disabled?'#344f5f':'#17677b'}/></JourneyTouchTarget>)}
  <Label at={[0,-.59,.01]} lines={wrap(feedback||s.error||s.notice||'Draf latihan QA-001',82)} w={2.46} h={.22} color="#ebcf98"/>
  {tabs.map((tab,i)=><JourneyTouchTarget key={tab.label} id={'qa-immersive-tab-'+i} label={tab.label} onSelect={tab.act}>
   <Label at={[(i-(tabs.length-1)/2)*(.64),-.855,.023]} lines={[tab.label]} w={.61} h={.14} bg="#245466"/>
  </JourneyTouchTarget>)}
 </group>;
}
function wrap(text:string,width:number){const lines:string[]=[];let line='';for(const word of text.split(/\s+/)){if((line+' '+word).length>width){lines.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)lines.push(line);return lines;}
