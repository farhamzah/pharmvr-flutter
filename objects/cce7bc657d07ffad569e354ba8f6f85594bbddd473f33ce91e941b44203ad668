import { useState } from 'react';
import { HSG_PARTS, HSG_SYNTHETIC_PROFILE, hsgResponse, isHsgPartId, type HsgAction, type HsgPartId,
  type HsgSetpoint, type HsgState, type HsgView } from './hsgModel';
import { titles, modes, type LearningMode, type TeachingPacket } from './catalog';
import type { HsgAssessment, HsgAssessmentAction } from './assessment';
import type { PilotState, PilotAction, PilotInput } from '../rd-p1-local/api';
import { ProcessTrend, useLocalObservations } from './ProcessTrend';
import type {MachineEducation} from '../rd-wave7-machines/useMachineEducation';
import type {WetSource} from '../rd-wet-bay/WetBayContext';
import './explorer.css';

export const viewTitles: Record<HsgView, string> = {
  exterior: 'Eksterior', cutaway: 'Irisan', transparent: 'Transparan', exploded: 'Terurai', flow: 'Aliran bahan',
};
export const hmiLabels = {
  batch_load_kg: 'Muatan', impeller_rpm: 'Impeler', chopper_rpm: 'Pencacah', binder_flow_ml_min: 'Laju pengikat',
  wet_mass_time_s: 'Waktu pembentukan massa', binder_added_ml: 'Pengikat ditambahkan', drive_load_nm: 'Torsi penggerak',
};
const doors = { idle: 'Siap', blending: 'Campur', dosing: 'Dosis pengikat', wet_massing: 'Pembentukan massa', ready: 'Siap transfer', discharged: 'Transfer selesai' };
const alarms = {
  lid_open: 'Pelindung terbuka', locked: 'Interlock aktif selama proses', out_of_range: 'Di luar rentang model latihan',
  sequence: 'Tahap proses belum sesuai', no_binder_flow: 'Laju aktual pengikat nol',
};
const nativeNumber = (raw: string) => raw.trim() ? Number(raw.replace(',', '.')) : Number.NaN;

function ReferenceCards({ packet, part }: { packet: TeachingPacket; part: HsgPartId | null }) {
  const selected = packet.parts?.find(item => item.id === part);
  const ids = selected?.sources ?? (packet.model_reference ? [packet.model_reference.primary] : []);
  return <details className="ph4-details">
    <summary>Referensi dan status model</summary>
    <p>Bentuk granulator merujuk pada Glatt VG.Lab. Muatan, setpoint dan respons proses mengikuti skenario simulasi PharmVR.
      {' '}<a href="https://processtechnologypharma.glatt.com/products/high-shear-granulator/high-shear-granulator-vg-lab/" target="_blank" rel="noreferrer">Lihat granulator VG.Lab dari Glatt</a>.</p>
    {packet.model_reference && <p>{packet.model_reference.context} Kelas pilot. Dimensi dan material akhir perlu verifikasi OEM.</p>}
    {ids.map(id => {
      const ref = packet.references?.[id];
      return ref && ref.url.startsWith('https://') ? <p key={id}>
        <a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a>{ref.locator && <small>{ref.locator}</small>}
      </p> : null;
    })}
  </details>;
}

function LocalHmi({ state, command, allow }: { state: HsgState; command: (action: HsgAction) => void; allow: boolean }) {
  const response = hsgResponse(state);
  const fields = Object.entries(HSG_SYNTHETIC_PROFILE) as [HsgSetpoint, (typeof HSG_SYNTHETIC_PROFILE)[HsgSetpoint]][];
  return <fieldset className="ph4-hmi" disabled={!allow}>
    <legend>Panel pengoperasian</legend>
    <p className="ph4-status" role="status">
      <strong>{state.paused ? 'Dijeda' : doors[state.phase]}</strong>
      <span>{state.alarm ? alarms[state.alarm] : response.guardLocked ? 'Guard terkunci' : 'Data latihan sintetis'}</span>
    </p>
    <div className="ph4-readings">
      {fields.map(([channel, profile]) => <label key={channel}>{hmiLabels[channel]} <small>{profile.unit}</small>
        <input key={response.setpoints[channel]} aria-label={'Setpoint ' + hmiLabels[channel]} type="number" step="any"
          defaultValue={response.setpoints[channel]} min={profile.min} max={profile.max}
          onKeyDown={event=>{if(event.key==='Enter')event.currentTarget.blur();}}
          onBlur={event=>{
            const value=nativeNumber(event.target.value);
            if(!Number.isFinite(value)||value<profile.min||value>profile.max)event.target.value=String(response.setpoints[channel]);
            if(value!==response.setpoints[channel])command({type:'configure',channel,value});
          }}/>
        <span className="ph4-actual">Aktual {response.actual[channel]} {profile.unit}</span>
      </label>)}
    </div>
    <div className="ph4-readouts">
      <p><strong>{response.actual.binder_added_ml} mL</strong>Pengikat kumulatif</p><p><strong>{response.actual.drive_load_nm} N·m</strong>Torsi simulasi</p>
    </div>
    <div className="ph4-controls">
      <button onClick={() => command({ type: 'guard', closed: !state.guardClosed })}>{state.guardClosed ? 'Buka pelindung' : 'Tutup pelindung'}</button>
      <button className="ph4-primary" onClick={() => command({ type: 'start' })}>START</button>
      <button onClick={() => command({ type: 'dose' })}>Dosis pengikat</button>
      <button onClick={() => command({ type: state.paused ? 'resume' : 'pause' })}>{state.paused ? 'Lanjut' : 'Jeda'}</button>
      <button onClick={() => command({ type: 'stop' })}>STOP</button>
      <button onClick={() => command({ type: 'discharge' })}>Keluarkan massa</button>
    </div>
    {(state.alarm || state.phase === 'discharged') && <div className="ph4-controls">
      {state.alarm && <button onClick={() => command({ type: 'clear_alarm' })}>Akui alarm</button>}
      {state.phase === 'discharged' && <button onClick={() => command({ type: 'reset' })}>Ulangi percobaan</button>}
    </div>}
  </fieldset>;
}

function AssessmentHmi({ data, send, busy, reload }: {
  data: HsgAssessment; send: (action: HsgAssessmentAction, input: object) => void; busy: boolean; reload: () => void;
}) {
  const [input, setInput] = useState<Record<string, string>>({});
  const [rejected, setRejected] = useState(false);
  const [seconds,setSeconds]=useState('5');
  const [decision,setDecision]=useState('');
  const allowed = data.hmi.allowed_actions;
  const process=data.hmi.process;
  const editable=(row:{id:string;editable:boolean})=>row.editable&&(!process||process.phase==='idle'||(process.phase==='blending'&&row.id==='binder_flow_ml_min'));
  function save() {
    const values = Object.fromEntries(data.hmi.parameters.filter(row => editable(row) && input[row.id]?.trim())
      .map(row => [row.id, nativeNumber(input[row.id])]));
    if (!Object.keys(values).length || Object.values(values).some(value => !Number.isFinite(value))) {
      setRejected(true);
      return;
    }
    setRejected(false);
    send('set_parameters', { values });
  }
  return <>
    <fieldset className="ph4-hmi" disabled={busy}>
      <legend>HMI · sesi Assessment</legend>
      <p className="ph4-status" role="status"><strong>{data.assessment_phase} · {process?.phase??data.hmi.run_state}</strong><span>{data.hmi.guard_closed ? 'Guard tertutup' : 'Guard terbuka'} · {data.hmi.run_state}</span></p>
      {process?.alarm&&<p role="alert">Laju cairan pengikat nol.</p>}
      <div className="ph4-readings">
        {data.hmi.parameters.map(row => <label key={row.id}>{row.label} <small>{row.unit}</small>
          {row.editable && <input aria-label={row.label} inputMode="decimal" disabled={!allowed.includes('set_parameters')||!editable(row)}
            value={input[row.id] ?? ''} onChange={event => setInput(prev => ({ ...prev, [row.id]: event.target.value }))}/>}
          {typeof data.hmi.operator_setpoints[row.id] === 'number' && <span className="ph4-actual">Operator {data.hmi.operator_setpoints[row.id]} {row.unit}</span>}
          {typeof process?.actual[row.id]==='number'&&<span data-actual={row.id} className="ph4-actual">Aktual {process.actual[row.id]} {row.unit}</span>}
        </label>)}
      </div>
      {rejected && <p role="alert">Masukkan angka pada pengaturan yang tersedia.</p>}
      <div className="ph4-controls">
        <button disabled={!allowed.includes('set_parameters')} onClick={save}>Kirim setpoint</button>
        <button disabled={!allowed.includes('set_guard')} onClick={() => send('set_guard', { closed: !data.hmi.guard_closed })}>{data.hmi.guard_closed ? 'Buka pelindung' : 'Tutup pelindung'}</button>
        <button className="ph4-primary" disabled={!allowed.includes('start')} onClick={() => send('start', {})}>START</button>
        {process&&<button disabled={!allowed.includes('dose_binder')} onClick={()=>send('dose_binder',{})}>Dosis pengikat</button>}
        {process&&<button disabled={!allowed.includes('acknowledge_alarm')} onClick={()=>send('acknowledge_alarm',{})}>Akui alarm</button>}
        {process&&<button disabled={!allowed.includes('discharge')} onClick={()=>send('discharge',{})}>Keluarkan granul</button>}
        <button disabled={!allowed.includes('stop')} onClick={() => send('stop', {})}>STOP</button>
        <button onClick={reload}>Muat ulang status</button>
      </div>
      {process&&<div className="ph4-readings">
        <label>Interval observasi (s)<input aria-label="Interval observasi (s)" type="number" min="1" max="10" value={seconds} onChange={e=>setSeconds(e.target.value)}/>
          <button disabled={!allowed.includes('observe')||!Number.isInteger(Number(seconds))||Number(seconds)<1||Number(seconds)>10}
            onClick={()=>send('observe',{seconds:Number(seconds)})}>Rekam observasi</button></label>
        <label>Keputusan proses<select aria-label="Keputusan proses" value={decision} onChange={event=>setDecision(event.target.value)}>
          <option value="">Pilih keputusan</option><option value="continue">Lanjutkan</option><option value="hold">Tahan</option><option value="end_batch">Akhiri batch</option>
        </select><button disabled={!allowed.includes('record_decision')||!decision} onClick={()=>send('record_decision',{decision})}>Catat keputusan</button></label>
      </div>}
    </fieldset>
    {process&&<ProcessTrend observations={process.observations}/>}
    {data.safety.length>0 && <div className="ph4-section">
      <h3>Status keselamatan</h3>
      <ul>{data.safety.map(item => <li key={item.code}>{item.label}</li>)}</ul>
    </div>}
    {data.documents.map(doc => <details key={doc.id} className="ph4-details"><summary>{doc.title}</summary><p>{doc.text}</p></details>)}
  </>;
}

function Readiness({ trial, send, busy }: { trial: PilotState; send: (action:PilotAction,input:PilotInput)=>void; busy:boolean }) {
  const [route,setRoute]=useState('');
  const [material,setMaterial]=useState(false);
  const [equipment,setEquipment]=useState(false);
  if(trial.stage==='route')return <fieldset className="ph4-hmi" disabled={busy}>
    <legend>Catatan rute batch</legend>
    <label>Rute<select aria-label="Rute" value={route} onChange={event=>setRoute(event.target.value)}>
      <option value="">Pilih rute</option><option value="wet">Granulasi basah</option>
      <option value="dry">Granulasi kering</option><option value="direct">Kempa langsung</option>
    </select></label>
    <button disabled={!route} onClick={()=>send('choose_route',{route})}>Catat rute</button>
  </fieldset>;
  if(trial.stage==='readiness')return <fieldset className="ph4-hmi" disabled={busy}>
    <legend>Verifikasi kesiapan batch</legend>
    <label className="ph5-check"><input type="checkbox" checked={material} onChange={event=>setMaterial(event.target.checked)}/> Identitas bahan diperiksa</label>
    <label className="ph5-check"><input type="checkbox" checked={equipment} onChange={event=>setEquipment(event.target.checked)}/> Kebersihan dan kesiapan alat diperiksa</label>
    <button disabled={!material||!equipment} onClick={()=>send('verify_readiness',{material,equipment})}>Kunci pemeriksaan</button>
  </fieldset>;
  return (trial.lot_id||trial.sample_id)?<section className="ph4-section">
    <h3>Dokumen batch</h3>
    {trial.lot_id&&<p>Lot {trial.lot_id}</p>}{trial.sample_id&&<p>Sampel {trial.sample_id}</p>}
    {trial.stage==='sample'&&<button disabled={busy} onClick={()=>send('collect_sample',{})}>Kumpulkan alikuot</button>}
  </section>:null;
}

function PracticeRecord({ state }: { state: HsgState }) {
  const [note,setNote]=useState('');
  const [entries,setEntries]=useState<{ phase:string; setpoints:HsgState['settings']; binder:number; torque:number; note:string }[]>([]);
  function capture() {
    const response=hsgResponse(state);
    if(!note.trim()||entries.length>=6)return;
    setEntries(current=>[...current,{phase:doors[state.phase],setpoints:{...response.setpoints},
      binder:response.actual.binder_added_ml,torque:response.actual.drive_load_nm,note:note.trim()}]);
    setNote('');
  }
  function download() {
    const evidence={contract_version:'PHVR_HSG_PRACTICE_LOCAL_1',machine_id:'hsg',mode:'practice',data_origin:'SYNTHETIC',
      authority:'LOCAL_OBSERVATION',official_grade_available:false,entries};
    const url=URL.createObjectURL(new Blob([JSON.stringify(evidence,null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='PharmVR-HSG-catatan-Practice.json';link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <details className="ph4-details ph4-record">
    <summary>Bandingkan pengamatan</summary>
    <label>Catatan pengamatan<textarea value={note} maxLength={320} onChange={event=>setNote(event.target.value)}/></label>
    <button onClick={capture} disabled={!note.trim()||entries.length>=6}>Rekam kondisi ini</button>
    {entries.map((entry,index)=><p key={index}><strong>{index+1} · {entry.phase}</strong>
      <small>{entry.setpoints.impeller_rpm} rpm impeler · {entry.setpoints.binder_flow_ml_min} mL/min setpoint · {entry.binder} mL kumulatif · {entry.torque} N·m</small>
      <small>{entry.note}</small></p>)}
    {entries.length>0&&<button onClick={download}>Unduh catatan latihan</button>}
  </details>;
}

type Props = {
  mode: LearningMode; assessmentOnly: boolean; onMode: (mode: LearningMode) => void; canAssess: boolean;
  part: HsgPartId|null; onPart: (part: HsgPartId|null) => void; view: HsgView; onView: (view: HsgView) => void;
  moveOrbit: (azimuth: number, zoom?: number) => void; onClose: () => void; onReset: () => void;
  packet: TeachingPacket|null; labels: TeachingPacket|null; state: HsgState; command: (action: HsgAction) => void;
  demoIndex: number; onDemo: (index: number) => void; variant: string; onVariant: (id: string) => void;
  coaching: boolean; requestHelp: () => void; subtitle: string; speaking: boolean; onSpeak: (message?: string) => void;
  assessment: HsgAssessment|null; send: (action: HsgAssessmentAction, input: object) => void; reload: () => void;
  trial: PilotState|null; sendPilot: (action:PilotAction,input:PilotInput)=>void;
  busy: boolean; error: string; spatial: boolean;
  education?:MachineEducation;
  charge?:WetSource|null; onCharge?:()=>void;
};

export function ExplorerPanel(props: Props) {
  const { mode, assessmentOnly, part, view, packet, labels, assessment } = props;
  const isAssessment = mode === 'assessment';
  const learnedPart = labels?.parts?.find(item => item.id === part);
  const sourcePart = assessment?.parts.find(item => item.id === part);
  const guided = packet?.demonstration?.[props.demoIndex];
  const practice = packet?.trials?.find(item => item.id === props.variant);
  const params = labels?.parameters ?? [];
  const operating = mode === 'training'||mode === 'practice';
  const observations=useLocalObservations(props.state,operating);
  return <section className="ph4-panel" data-testid="hsg-explorer" data-mode={mode} role="dialog" aria-label="Granulator geser tinggi">
    <header>
      <div><span className="ph4-location">Pilot Plant 04</span><h2>Granulator geser tinggi</h2><small>High-shear granulator · HSG</small></div>
      <button aria-label="Tutup Machine Explorer" onClick={props.onClose}>Tutup</button>
    </header>
    {!assessmentOnly && <nav aria-label="Mode pembelajaran" className="ph4-modes">
      {modes.map(item => <button key={item} disabled={item==='assessment'&&!props.canAssess} aria-pressed={mode===item} onClick={() => props.onMode(item)}>{titles[item]}</button>)}
    </nav>}
    <div className="ph4-tools">
      {isAssessment ? <strong>Assessment</strong> : <label>Tampilan<select aria-label="Tampilan mesin" value={view}
        onChange={event => props.onView(event.target.value as HsgView)}>
        {Object.entries(viewTitles).map(([id,title]) => <option key={id} value={id}>{title}</option>)}
      </select></label>}
      {!props.spatial&&<div className="ph4-camera">
        <button aria-label="Putar ke kiri" onClick={()=>props.moveOrbit(-.30)}>↶</button>
        <button aria-label="Putar ke kanan" onClick={()=>props.moveOrbit(.30)}>↷</button>
        <button aria-label="Perkecil" onClick={()=>props.moveOrbit(0,.80)}>−</button>
        <button aria-label="Perbesar" onClick={()=>props.moveOrbit(0,1.25)}>+</button>
      </div>}
      <button onClick={props.onReset}>Seluruh alat</button>
    </div>
    <div className="ph4-scroll">
      {view!=='exterior'&&!isAssessment&&<p className="ph4-note">Visualisasi edukatif internal</p>}
      {!isAssessment&&props.education&&<details className="ph4-details" data-w9-education="hsg">
        <summary>Pembacaan proses HSG</summary>
        {mode==='explorer'?Object.entries(props.education.componentPurpose).map(([label,value])=><p key={label}><strong>{label}</strong> {value}</p>):
          (mode==='training'?[...props.education.observe,...props.education.hmi.map(item=>item.readout+' · '+item.unitPolicy)]:props.education.practice)
            .map(line=><p key={line}>{line}</p>)}
      </details>}
      {(isAssessment?Boolean(assessment):Boolean(labels))&&<label className="ph4-parts">Bagian mesin<select aria-label="Bagian mesin" value={part??''}
        onChange={event=>props.onPart(isHsgPartId(event.target.value)?event.target.value:null)}>
        <option value="">Pilih pada model atau menu</option>
        {isAssessment?assessment?.parts.map(item=><option key={item.id} value={item.id}>{item.label_id}</option>)
          :HSG_PARTS.map(id=><option key={id} value={id}>{labels?.parts?.find(item=>item.id===id)?.name_id??id}</option>)}
      </select></label>}
      {isAssessment&&sourcePart&&<h3>{sourcePart.label_id} <small>{sourcePart.label_en}</small></h3>}
      {!isAssessment&&learnedPart&&<div className="ph4-section" data-testid="hsg-part-detail">
        <h3>{learnedPart.name_id} <small>{learnedPart.name_en}</small></h3>
        <p>{learnedPart.function}</p><p>{learnedPart.principle}</p>
        {learnedPart.relationships?.length ? <ul>{learnedPart.relationships.map(relation => <li key={relation.part_id}>
          {isHsgPartId(relation.part_id)?<button className="ph4-link" onClick={() => props.onPart(relation.part_id as HsgPartId)}>
            {labels?.parts?.find(item => item.id === relation.part_id)?.name_id ?? relation.part_id}
          </button>:relation.part_id} · {relation.relation}
        </li>)}</ul>:null}
      </div>}
      {mode==='explorer'&&labels&&<>
        {!part&&<p>{labels.industry_context??labels.vira?.opening}</p>}
        {labels.learning_groups?.map(group=><details key={group.id} className="ph4-details">
          <summary>{group.title}</summary><p>{group.content}</p><p>{group.visual}</p>
        </details>)}
        <details className="ph4-details"><summary>Parameter dan mutu produk</summary>
          {params.map(item=><p key={item.id}><strong>{item.label} · {item.unit}</strong><small>{item.relation}</small>
            {item.quality_considerations?.length?<small>Atribut terkait {item.quality_considerations.join(', ')}.</small>:null}</p>)}
        </details>
        {labels.parameter_study&&<details className="ph4-details"><summary>Perbandingan pengaturan rendah dan tinggi</summary>
          <p>{labels.parameter_study.experiment_design}</p>
          {labels.parameter_study.low_high_review.map(item=><p key={item.parameter_id}>
            <strong>{params.find(param=>param.id===item.parameter_id)?.label??item.parameter_id}</strong>
            <small>Pengaturan relatif rendah. {item.relatively_low}</small>
            <small>Pengaturan relatif tinggi. {item.relatively_high}</small>
            <small>{item.verify}</small>
          </p>)}
        </details>}
        <ReferenceCards packet={labels} part={part}/>
      </>}
      {mode==='training'&&guided&&<div className="ph4-section ph4-demo">
        <h3>Peragaan {props.demoIndex+1} dari {packet?.demonstration?.length}</h3>
        <p>{guided.speech}</p><p>{guided.learner_action}</p>
        <div className="ph4-controls"><button onClick={()=>props.onDemo(props.demoIndex)}>Peragakan ulang</button>
          <button className="ph4-primary" onClick={()=>props.onDemo((props.demoIndex+1)%(packet?.demonstration?.length??1))}>Langkah berikutnya</button></div>
      </div>}
      {mode==='practice'&&practice&&<div className="ph4-section">
        <label>Kasus<select aria-label="Kasus Practice" value={props.variant} onChange={event=>props.onVariant(event.target.value)}>
          <option value="normal">Operasi normal</option><option value="deviation">Penyimpangan</option>
        </select></label><p>{practice.task}</p>
        <button onClick={props.requestHelp}>{props.coaching?'Tutup bantuan':'Minta bantuan Vira'}</button>
        {props.coaching&&<p>{packet?.hint_on_request?.[props.variant==='deviation'?0:1]?.prompt}</p>}
      </div>}
      {operating&&<LocalHmi state={props.state} command={props.command} allow={!props.busy}/>}
      {operating&&props.onCharge&&<section className="ph4-section" aria-label="Wadah transfer HSG–FBD">
        <h3>Wadah transfer HSG–FBD</h3>
        <button onClick={props.onCharge} disabled={props.busy||Boolean(props.charge)||props.state.guardClosed||props.state.phase!=='idle'}>Isi bahan dan beri identitas lot</button>
        {props.charge?<p data-b01-charge={props.charge.lot}>{props.charge.lot} · muatan nominal {props.charge.kg} kg
          {props.state.phase==='discharged'?' · Granul keluar. Wadah siap dibawa ke meja studi formulasi atau stasiun transfer HSG–FBD.':''}</p>:
          <p>Buka pelindung saat alat berhenti untuk mengisi bahan dan memberi identitas pada wadah percobaan ini.</p>}
      </section>}
      {operating&&<ProcessTrend observations={observations}/>}
      {mode==='practice'&&<PracticeRecord state={props.state}/>}
      {mode==='practice'&&props.state.phase==='discharged'&&packet?.reflection&&<p className="ph4-note">{packet.reflection}</p>}
      {isAssessment&&props.trial&&<Readiness trial={props.trial} send={props.sendPilot} busy={props.busy}/>}
      {isAssessment&&assessment&&<AssessmentHmi data={assessment} send={props.send} busy={props.busy} reload={props.reload}/>}
      {isAssessment&&!assessment&&!props.busy&&!props.error&&<p>Buka sesi Assessment yang sudah terotorisasi.</p>}
      {!isAssessment&&labels&&<button className="ph4-speech" onClick={()=>props.onSpeak(learnedPart?.vira??packet?.vira?.opening??labels.vira?.opening)}>
        {props.speaking?'Hentikan narasi':'Dengar penjelasan Vira'}
      </button>}
      {props.busy&&<p role="status">Memuat…</p>}
      {props.error&&<p role="alert">{props.error}</p>}
    </div>
    {!isAssessment&&props.subtitle&&<p className="ph4-subtitle" aria-live="polite">{props.subtitle}</p>}
  </section>;
}
