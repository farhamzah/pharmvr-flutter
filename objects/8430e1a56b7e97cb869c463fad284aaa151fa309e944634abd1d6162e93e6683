import {useRef,useState} from 'react';
import {pilotRequest,pilotRunDecisions,releasedTrialPhase,type PilotAction,type PilotInput,type PilotRunDecision,type PilotState} from '../rd-p1-local/api';
import {releasedReviewer} from './config';

export default function ReviewEvidenceDesk({trial,paused,onTrial,close}:{
  trial:PilotState;paused:boolean;onTrial:(trial:PilotState)=>void;close:()=>void;
}) {
  const [label,setLabel]=useState('');
  const [reason,setReason]=useState('');
  const [runDecision,setRunDecision]=useState<PilotRunDecision|''>('');
  const [runReason,setRunReason]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const running=useRef(false);
  const pending=useRef<{event_id:string;sequence:number;action:PilotAction;input:PilotInput}>();
  const phase=releasedTrialPhase(trial.stage);
  const canReviewRun=trial.assessment_engine_version==='P1-EVIDENCE-DRAFT-3';
  const decisionNames: Record<PilotRunDecision,string> = {
    HOLD:'Tahan lot',RECHECK:'Periksa kembali',CONTINUE:'Lanjutkan evaluasi',REJECT:'Tolak hasil',
    REPEAT:'Ulangi pemeriksaan',INSUFFICIENT_DATA:'Data belum cukup',REVIEW:'Ajukan tinjauan',
  };
  async function send(action:PilotAction,input:PilotInput={}) {
    if(paused||running.current)return;
    const payload=pending.current??{event_id:crypto.randomUUID(),sequence:trial.sequence+1,action,input};
    pending.current=payload;
    running.current=true;
    setBusy(true);setError('');
    try{
      const next=await pilotRequest(releasedReviewer,'/'+trial.id+'/events',payload);
      pending.current=undefined;
      onTrial(next);
      if(action==='transfer_sample')close();
    }catch(problem){
      setError(problem instanceof Error?problem.message:'Tindakan tidak dapat dikonfirmasi.');
    }finally{
      running.current=false;setBusy(false);
    }
  }
  async function refresh() {
    if(paused||running.current)return;
    running.current=true;setBusy(true);setError('');
    try{
      const next=await pilotRequest(releasedReviewer,'/'+trial.id);
      if(pending.current && next.sequence>=pending.current.sequence)pending.current=undefined;
      onTrial(next);
    }catch{setError('Status belum dapat dibaca. Coba lagi.');}
    finally{running.current=false;setBusy(false);}
  }
  return <section className="rd-wave6-evidence" role="dialog" aria-label="Serah terima dan pengujian alikuot" data-testid="rnd-review-desk">
    <header><h2>{phase==='pilot'?'Serah terima alikuot':'Pengujian alikuot'}</h2><button onClick={close} disabled={busy}>Tutup</button></header>
    <p>Assessment reviewer · keluaran sintetis · nilai resmi nonaktif</p>
    <dl>
      <dt>Lot</dt><dd>{trial.lot_id}</dd>
      <dt>Alikuot</dt><dd>{trial.sample_id}</dd>
      <dt>Label serah terima</dt><dd>{trial.label}</dd>
    </dl>
    {trial.hold&&<p role="status">HOLD · identitas alikuot perlu diperiksa.</p>}
    {pending.current ? <div>
      <button disabled={busy||paused} onClick={()=>{void refresh();}}>Periksa status</button>
      <button disabled={busy||paused} onClick={()=>{if(pending.current)void send(pending.current.action);}}>Kirim ulang tindakan</button>
    </div> : <fieldset disabled={busy||paused}>
      {trial.stage==='transfer'&&<button onClick={()=>{void send('transfer_sample');}}>Kirim alikuot ke ruang pengujian</button>}
      {trial.stage==='receive'&&<>
        <label>Label hasil pindai<input value={label} onChange={event=>setLabel(event.target.value)} maxLength={120}/></label>
        <button disabled={!label.trim()} onClick={()=>{void send(trial.hold?'correct_label':'receive_sample',{label:label.trim()});}}>
          {trial.hold?'Konfirmasi ulang label':'Catat penerimaan'}
        </button>
      </>}
      {trial.stage==='testing'&&<>
        <button disabled={Boolean(trial.measurements.granule)} onClick={()=>{void send('run_test',{sample:'granule'});}}>Ukur alikuot granul</button>
        <button disabled={Boolean(trial.measurements.comparison)} onClick={()=>{void send('run_test',{sample:'comparison'});}}>Ukur serbuk pembanding</button>
      </>}
      {trial.stage==='interpretation'&&<>
        <label>Interpretasi berdasarkan hasil<textarea value={reason} onChange={event=>setReason(event.target.value)} maxLength={1000}/></label>
        {canReviewRun&&<details>
          <summary>Usulan keputusan batch latihan</summary>
          <label>Usulan keputusan
            <select aria-label="Usulan keputusan" style={{minHeight:44,font:'inherit',width:'100%'}} value={runDecision}
              onChange={event=>setRunDecision(pilotRunDecisions.find(value=>value===event.target.value)??'')}>
              <option value="">Pilih keputusan bila tersedia</option>
              {pilotRunDecisions.map(value=><option key={value} value={value}>{decisionNames[value]}</option>)}
            </select>
          </label>
          <label>Alasan berdasarkan bukti batch<textarea value={runReason} onChange={event=>setRunReason(event.target.value)} maxLength={1000}/></label>
          <p>Usulan ini menjadi bukti draf S05-R05 untuk ditinjau dosen.</p>
        </details>}
        <button disabled={!reason.trim()||canReviewRun&&Boolean(runDecision)!==Boolean(runReason.trim())}
          onClick={()=>{void send('submit_interpretation',{
            reason:reason.trim(),
            ...(canReviewRun&&runDecision&&runReason.trim()?{run_review:{decision:runDecision,reason:runReason.trim()}}:{}),
          });}}>Simpan interpretasi</button>
      </>}
      {trial.stage==='complete'&&<p role="status">Percobaan tersimpan. Hasil tersedia di Student Web.</p>}
      {trial.stage==='complete'&&trial.criteria['S05-R05']?.draft_evaluation_path==='faculty_and_validated_combination_required'&&
        <p>Usulan keputusan S05-R05 tersimpan dan menunggu tinjauan dosen serta validasi aturan.</p>}
    </fieldset>}
    {Object.values(trial.measurements).length>0&&<ul>{Object.values(trial.measurements).map(row=>
      <li key={row.sample_id}>{row.sample_id} · {row.valid?row.value+' '+row.unit:'data tidak sah'}</li>)}</ul>}
    {error&&<p role="alert">{error}</p>}
  </section>;
}
