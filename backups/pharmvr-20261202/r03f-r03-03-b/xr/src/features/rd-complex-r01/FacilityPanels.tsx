import {samples,sampleStatus} from './facilityPlan';
import {useRd} from './store';
export {GuideMap as FacilityMap} from '../rd-tablet-entry/GuideMap';

export function ReceivingPanel(){
  const {receiving:state,receivingAction}=useRd();
  const selected=state.selected;
  const record=selected===null?null:samples[selected];
  const status=selected===null?null:state.status[selected];
  return <div className="rd-receiving-panel">
    <p>Dari port material, pindai wadah latihan lalu bandingkan lot pada label dengan lot pada sertifikat analisis (COA).</p>
    <div className="rd-actions" aria-label="Wadah latihan">
      <button type="button" aria-pressed={selected===0} onClick={()=>receivingAction('scan',0)}>Pindai {samples[0].id}</button>
      <button type="button" aria-pressed={selected===1} onClick={()=>receivingAction('scan',1)}>Pindai {samples[1].id}</button>
    </div>
    {record&&status&&<>
      <dl className="rd-receiving-record"><div><dt>Sampel</dt><dd>{record.id} · {record.material}</dd></div>
        <div><dt>Lot di label</dt><dd>{record.lot}</dd></div>
        <div><dt>Lot di COA</dt><dd>{record.coaLot} · {record.ref}</dd></div>
      </dl>
      <p role="status" className={status==='hold'?'rd-error':'rd-note'}>{sampleStatus[status]}</p>
      <div className="rd-actions">
        <button type="button" disabled={status!=='awaiting'} onClick={()=>receivingAction('verify')}>Cocokkan label dan COA</button>
        <button type="button" disabled={status!=='matched'} onClick={()=>receivingAction('distribute')}>Tempatkan di rak distribusi</button>
      </div>
    </>}
    <p className="rd-note">Latihan orientasi dengan data sintetis. Status wadah berlaku selama sesi di ruang ini.</p>
  </div>;
}
