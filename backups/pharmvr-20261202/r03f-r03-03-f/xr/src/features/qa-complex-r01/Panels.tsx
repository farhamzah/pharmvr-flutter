import {useLayoutEffect,useRef,useState,type FormEvent,type MouseEvent} from 'react';
import {useQa,type CaseState} from './state';
import {rooms,type Area} from './layout';
import {evidenceReady,hasRoomScenario,learningReferences,reviewRequirements,roomScenarios,type ReviewRoom} from './roomScenarios';
import {equipment,equipmentButtons,equipmentIn,equipmentReading,type EquipmentId} from './reviewEquipment';
type Fields=Record<string,string>;
const prompts:Record<string,{name:string;label:string;type?:string;options?:[string,string][]}[]>={
 deviation:[{name:'classification',label:'Ruang lingkup deviasi',options:[['','Pilih berdasarkan bukti'],['process_and_packaging','Proses FBD dan ketertelusuran kemasan'],['qc_only','Hanya hasil pengujian QC']]},{name:'justification',label:'Fakta, waktu kejadian, batch terdampak dan alasan ruang lingkup'}],
 reconciliation:[{name:'leaflet_delta',label:'Selisih leaflet (unit)',type:'number'},{name:'carton_delta',label:'Selisih karton (unit)',type:'number'},{name:'justification',label:'Tindak lanjut terhadap selisih dan bukti yang perlu dikumpulkan'}],
 risk:[{name:'rating',label:'Klasifikasi risiko latihan',options:[['','Pilih klasifikasi'],['minor','Minor'],['major','Major'],['critical','Critical']]},{name:'justification',label:'Justifikasi risiko: mutu proses, ketertelusuran, keterbatasan bukti QC'}],
 capa:[{name:'containment',label:'Containment / pengamanan segera'},{name:'root_cause',label:'Hipotesis akar masalah dan cara mengujinya'},{name:'actions',label:'Tindakan korektif serta pencegahan yang terukur'},{name:'owner',label:'Penanggung jawab tindak lanjut',type:'text'},{name:'due_date',label:'Target tindak lanjut',type:'date'},{name:'effectiveness',label:'Pemeriksaan efektivitas: ukuran, bukti dan waktu peninjauan'}],
 change:[{name:'disposition',label:'Hasil kajian awal',options:[['','Pilih hasil kajian'],['assessment_required','Kajian dampak / eskalasi masih diperlukan'],['closed','Tutup tanpa tindak lanjut']]},{name:'justification',label:'Kapan change control diperlukan? Jelaskan dampak jika sensor / damper diubah.'}],
 validation:[{name:'disposition',label:'Status bukti kualifikasi',options:[['','Pilih status'],['assessment_required','Kajian gap / requalification diperlukan'],['closed','Seluruh bukti dianggap lengkap']]},{name:'justification',label:'Bukti kalibrasi dan kualifikasi apa yang belum tersedia?'}],
 audit:[{name:'disposition',label:'Status tindak lanjut temuan',options:[['','Pilih status'],['assessment_required','Bukti tambahan / eskalasi diperlukan'],['closed','Temuan ditutup']]},{name:'justification',label:'Jelaskan temuan ketertelusuran dan batas kesimpulan terhadap supplier.'}],
 batch:[{name:'decision',label:'Rekomendasi QA latihan',options:[['','Pilih rekomendasi'],['HOLD','HOLD / Further Investigation'],['REJECT','REJECT']]},{name:'justification',label:'Justifikasi keputusan: bukti yang tersedia, investigasi terbuka dan batas kewenangan'},{name:'reflection',label:'Refleksi: apa yang belum diketahui dan apa dampaknya bagi PPIC / Gudang?'}],
};
const eventTypes:Record<string,string>={deviation:'deviation_assessed',reconciliation:'packaging_reconciled',risk:'risk_assessment_recorded',capa:'capa_drafted',change:'change_assessed',validation:'validation_reviewed',audit:'audit_reviewed',batch:'qa_training_decision_recorded'};
const hints:Record<string,string>={command:'Vira: mulai dengan melihat keadaan batch pada lima departemen. Bedakan fakta, hipotesis, dan bukti yang belum ada.',documents:'Vira: bandingkan versi dokumen dengan waktu kejadian. Tinjau BMR, SOP aktif, laporan QC, log FBD dan rekonsiliasi.',deviation:'Vira: hubungkan gangguan FBD dengan kajian dampak proses. Rekonsiliasi kemasan merupakan masalah ketertelusuran tersendiri.',risk:'Vira: jelaskan dampak, ketidakpastian, bukti pendukung dan alasan rating. QC sesuai spesifikasi tidak menjawab semua risiko.',capa:'Vira: mulai dari containment. Akar masalah masih hipotesis; tindakan memerlukan pemilik, target dan bukti efektivitas.',change:'Vira: perubahan sensor / damper dapat memerlukan kajian dampak. Kebutuhannya ditetapkan setelah investigasi, bukan selalu otomatis.',validation:'Vira: telusuri kalibrasi dan bukti OQ / PQ yang relevan terhadap fungsi FBD.',audit:'Vira: selisih hitung bukan bukti langsung kesalahan pemasok. Cari bukti sebelum menyimpulkan penyebab.',batch:'Vira: bedakan rekomendasi latihan dan pelulusan nyata. Nyatakan apa yang belum dapat disimpulkan dan dampaknya bagi departemen lain.'};
function Form({kind,onDone,locked=false}:{kind:string;onDone?:()=>void;locked?:boolean}){
 const s=useQa(),[values,setValues]=useState<Fields>({});
 const submit=async(e:FormEvent)=>{e.preventDefault();let data:any={...values};
  if(kind==='reconciliation')data={...data,leaflet_delta:Number(values.leaflet_delta),carton_delta:Number(values.carton_delta),investigate:true};
  if(kind==='capa')data={...data,root_cause_status:'hypothesis',status:'OPEN'};
  if(s.case&&await s.send(eventTypes[kind],data,s.case.local_case_id))onDone?.();
 };
 return <form onSubmit={submit} className="qa-form">
  {(prompts[kind]??[]).map(f=><label key={f.name}>{f.label}
   {f.options?<select name={f.name} aria-label={f.label} required value={values[f.name]??''} onChange={e=>setValues({...values,[f.name]:e.target.value})}>{f.options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:
    f.type?<input name={f.name} aria-label={f.label} type={f.type} required value={values[f.name]??''} onChange={e=>setValues({...values,[f.name]:e.target.value})}/>:
     <textarea name={f.name} aria-label={f.label} required maxLength={3000} rows={3} value={values[f.name]??''} onChange={e=>setValues({...values,[f.name]:e.target.value})}/>}
  </label>)}
  <button className="qa-primary" type="submit" disabled={locked||s.busy||s.case?.status==='HOLD'}>{s.busy?'Mencatat…':kind==='batch'?'Catat rekomendasi latihan':'Catat telaah'}</button>
 </form>;
}
function Documents({state}:{state:CaseState}){
 const [selected,setSelected]=useState<string>('bmr'),doc=state.definition.documents.find((d:any)=>d.id===selected);
 return <div className="qa-docs"><nav aria-label="Daftar bukti">{state.definition.documents.map((d:any)=><button key={d.id} aria-pressed={selected===d.id} onClick={()=>setSelected(d.id)}>{state.reviewed_documents[d.id]?'✓ ':''}{d.title}<small>Versi {d.version} • {d.valid?'aktif pada kasus':'historis'}</small></button>)}</nav>
  <article><span className="qa-eyebrow">CONTROLLED COPY • DATA SINTETIS</span><h3>{doc.title}</h3><span className={'qa-tag '+(!doc.valid?'qa-warn':'')}>VERSI {doc.version} / {doc.valid?'BERLAKU':'HISTORIS'}</span><p>{doc.text}</p>
   <button className="qa-primary" disabled={useQa(s=>s.busy)||state.status==='HOLD'} onClick={()=>void useQa.getState().send('document_reviewed',{evidence_id:doc.id,version:doc.version,disposition:doc.valid?'reviewed':'historical_rejected'},state.local_case_id)}>{doc.valid?'Catat review dokumen':'Tolak versi historis sebagai dasar aktif'}</button>
  </article></div>;
}
export function CommandPanel({state}:{state:CaseState}){return <>
 <div className="qa-batch-title"><div><span className="qa-eyebrow">QUALITY DIGITAL TWIN</span><h3>{state.definition.batch}</h3></div><span className="qa-tag qa-warn">{state.status}</span></div>
 <div className="qa-modules">{state.modules.map(m=><article key={m.id}><h4>{m.id}</h4><b>{m.status.split('_').join(' ')}</b><p>{m.detail}</p><small>Simulasi kasus yang sama • revision {state.revision}</small></article>)}</div>
 <p>Baca hasil QC bersama bukti proses dan bahan kemas. Status di panel ini mengikuti kasus QA-001.</p>
 <details><summary>Catatan latihan ({state.events.length})</summary><ol>{state.events.map(e=><li key={e.id}><b>{reviewRequirements.find(step=>step.step===e.type)?.label??'Rekomendasi QA'}</b> · {e.accepted?'Dicatat':'Perlu ditinjau'}<small>{new Date(e.timestamp).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</small></li>)}</ol></details>
 </>;}
function CaseWork({id,c}:{id:ReviewRoom;c:CaseState}){
 const s=useQa(),[tab,setTab]=useState('deviation');
 const scenario=roomScenarios[id],hint=hints[id==='deviation'?tab:id];
 const pending=reviewRequirements.filter(step=>!evidenceReady(c,step.step));
 return <>
   <div className="qa-task">
    <span className="qa-kicker">Situasi</span>
    <h3>{scenario.title}</h3>
    <p>{scenario.brief}</p>
    <span className="qa-kicker">Tujuan belajar</span>
    <p>{scenario.objective}</p>
   </div>
   {hint&&c.mode==='Training'&&<aside className="qa-vira"><b>Petunjuk Vira</b><p>{hint.slice(6)}</p></aside>}
   {hint&&c.mode==='Practice'&&<><button onClick={()=>useQa.setState({help:!s.help})}>{s.help?'Sembunyikan petunjuk':'Minta petunjuk Vira'}</button>{s.help&&<aside className="qa-vira"><p>{hint.slice(6)}</p></aside>}</>}
   {id==='foyer'&&<><details><summary>Kontrol untuk menjelajah QA</summary><p>Gunakan WASD atau joystick untuk berjalan, seret layar untuk melihat, dan tekan E atau ketuk tombol aksi saat dekat pintu atau meja. Di VR, arahkan pengendali ke objek. Mode Gaze memakai tatapan untuk memilih sasaran.</p></details><details><summary>Rujukan konsep</summary><ul>{learningReferences.map(ref=><li key={ref.url}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a></li>)}</ul></details></>}
   {id==='command'&&<CommandPanel state={c}/>}
   {id==='documents'&&<Documents state={c}/>}
   {id==='deviation'&&<><nav className="qa-tabs">{[['deviation','Triage'],['reconciliation','Rekonsiliasi'],['risk','QRM'],['capa','CAPA']].map(([v,l])=><button key={v} aria-pressed={tab===v} onClick={()=>setTab(v)}>{l}</button>)}</nav>
    {tab==='reconciliation'&&<div className="qa-table-wrap"><table><thead><tr><th>Bahan</th><th>Terbit</th><th>Terpakai</th><th>Ditolak</th><th>Kembali</th></tr></thead><tbody>{Object.entries(c.definition.packaging).map(([k,v]:any)=><tr key={k}><td>{k}</td><td>{v.issued}</td><td>{v.used}</td><td>{v.rejected}</td><td>{v.returned}</td></tr>)}</tbody></table></div>}
    <Form key={tab} kind={tab}/></>}
   {['change','validation','audit'].includes(id)&&<><p>{id==='validation'?c.definition.validation.gap:id==='audit'?c.definition.audit.finding:'Investigasi FBD dapat memunculkan kebutuhan perubahan pada sistem. Periksa dampak dan kewenangan sebelum perubahan.'}</p>{id==='validation'&&<div className="qa-flow">{c.definition.validation.stages.map((x:string)=><span key={x}>{x}</span>)}</div>}{id==='audit'&&<p>{c.definition.audit.supplier}</p>}<Form key={id} kind={id}/></>}
   {id==='batch'&&<>
    <div className="qa-review-list" aria-label="Kesiapan bukti">{reviewRequirements.map(step=><span key={step.step} className={evidenceReady(c,step.step)?'complete':''}>{evidenceReady(c,step.step)?'✓':'○'} {step.label}</span>)}</div>
    {pending.length>0&&<p className="qa-notice">{pending.length} kelompok bukti perlu dilengkapi di ruang terkait sebelum rekomendasi dicatat.</p>}
    {c.status==='HOLD'
     ?<article className="qa-success"><h3>Bets ditahan untuk investigasi</h3><p>Rekomendasi latihan tercatat. PPIC menahan rencana distribusi dan Gudang mempertahankan karantina pada kasus ini.</p></article>
     :<Form kind="batch" locked={pending.length>0}/>}
   </>}
   {s.notice&&<p className="qa-notice" role="status">{s.notice}</p>}{s.error&&<p className="qa-error" role="alert">{s.error}</p>}
   <p className="qa-next">{scenario.next}</p>
 </>;
}

function EquipmentPanel({id}:{id:EquipmentId}){
 const {equipment:state,operate}=useQa();
 const device=equipment[id],reading=equipmentReading(state,id);
 return <div className="qa-equipment-work" data-equipment-id={id}>
  <div><span className="qa-kicker">Demonstrasi alat</span><h3>{device.title}</h3><p>{device.instruction}</p></div>
  <div className="qa-instrument-screen" role="status">
   <span>{reading.title}</span><strong>{reading.value}</strong><p>{reading.details}</p>
  </div>
  <div className="qa-instrument-keys">{equipmentButtons(state,id).map(key=><button key={key.id} onClick={()=>operate(id,key.id)} disabled={key.disabled} aria-pressed={key.active} className={key.id==='scan'||key.id==='measure'||key.id==='play'?'qa-primary':''}>{key.label}</button>)}</div>
 </div>;
}

function ExercisePanel({id,assessment}:{id:ReviewRoom;assessment:boolean}){
 const selected=useQa(s=>s.answers[id]),answer=useQa(s=>s.answer),scenario=roomScenarios[id];
 return <div className="qa-exercise">
  <span className="qa-kicker">Keputusan Anda</span><h3>{scenario.question}</h3>
  <div className="qa-options" role="group" aria-label="Pilihan keputusan">{scenario.choices.map((choice,index)=><button key={choice.label} onClick={()=>answer(id,index)} aria-pressed={selected===index} disabled={assessment&&selected!==undefined}>{choice.label}</button>)}</div>
  {selected!==undefined&&<div role="status" className={'qa-feedback'+(!assessment&&selected===scenario.correct?' qa-correct':'')}>
   {assessment?<p>Respons latihan dicatat.</p>:<><strong>{selected===scenario.correct?'Tepat':'Tinjau kembali'}</strong><p>{scenario.choices[selected].feedback}</p></>}
  </div>}
 </div>;
}

export function Panel(){
 const s=useQa(),close=useRef<HTMLButtonElement>(null),id=s.activePanel;
 const pointer=useRef({armedUntil:0,startedHere:false});
 useLayoutEffect(()=>{
  if(!id||s.immersive)return;
  pointer.current={armedUntil:performance.now()+450,startedHere:false};
  close.current?.focus();
 },[id,s.immersive]);
 if(!id||!s.case||s.immersive||!hasRoomScenario(id))return null;
 const room=rooms.find(room=>room.id===id);
 const tool=equipmentIn(id),c=s.case;
 const count=reviewRequirements.filter(step=>evidenceReady(c,step.step)).length;
 const keepOpeningTapFromControls=(event:MouseEvent)=>{
  // Some touch browsers deliver a compatibility click after releasing the 3D target.
  if(event.detail!==0&&!pointer.current.startedHere&&performance.now()<pointer.current.armedUntil){
   event.preventDefault();event.stopPropagation();
  }
 };
 return <div className="qa-panel-shade" data-lobby-ui data-shell-region="qa-document" data-workbench-view={s.panelView}
  onPointerDownCapture={()=>{pointer.current.startedHere=true;}} onClickCapture={keepOpeningTapFromControls}>
 <section className="qa-panel qa-workbench" role="dialog" aria-modal="true" aria-label={room?.name??'Orientasi QA'}>
  <header><div><span className="qa-kicker">{c.case_id} · {c.definition.batch}</span><h2>{room?.name??'Orientasi QA'}</h2></div><button ref={close} aria-label="Tutup panel" onClick={s.close}>×</button></header>
  <nav className="qa-workbench-tabs" aria-label="Bagian meja kerja">
   <button aria-pressed={s.panelView==='case'} onClick={()=>s.show('case')}>Kasus</button>
   {tool&&<button aria-pressed={s.panelView==='equipment'} onClick={()=>s.show('equipment')}>Operasikan alat</button>}
   <button aria-pressed={s.panelView==='exercise'} onClick={()=>s.show('exercise')}>Cek pemahaman</button>
  </nav>
  <div className="qa-panel-body" key={id}>
   <div hidden={s.panelView!=='case'}><CaseWork id={id} c={c}/></div>
   {s.panelView==='equipment'&&tool&&<EquipmentPanel id={tool}/>}
   {s.panelView==='exercise'&&<ExercisePanel id={id} assessment={c.mode==='Assessment'}/>}
  </div>
  <footer><span>{count}/{reviewRequirements.length} kelompok bukti ditelaah · Latihan lokal</span><button onClick={s.close}>Kembali ke ruangan</button></footer>
 </section></div>;
}
