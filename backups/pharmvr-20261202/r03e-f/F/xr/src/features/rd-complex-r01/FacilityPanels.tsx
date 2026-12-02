import { reception, receiving, receivingDoor, samples, sampleStatus } from './facilityPlan';
import { rooms } from './layout';
import { analyticalBounds, analyticalLayout } from './analyticalPlan';
import { useRd } from './store';

const names = ['QbD / Design','Preformulation','Formulation','Pilot Plant','Prototype Testing','Stability / Archive','Tech Transfer'];

export function FacilityMap(){
  const {area,pose,study}=useRd();
  const active = '#176169';
  const lab=analyticalLayout.active ? analyticalBounds : undefined;
  return <>
    <svg viewBox={lab?'-32 -35 59 49':'-32 -35 45 49'} className="rd-map" role="img" aria-label="Denah R&D tujuh ruang, reception dan penerimaan sampel">
      <rect x="-2" y="-25" width="4" height="31" fill="#d3e5e5"/>
      <path d="M-31 -29H-11V-25H-2V-14H-31Z" fill={area==='pilot'?active:'#e6edec'} stroke="#496a73" strokeWidth=".13"/>
      <text x="-21" y="-19.2" textAnchor="middle" fontSize=".82" fill={area==='pilot'?'white':'#1d3b42'}>Pengembangan proses</text>
      {rooms.map((r,index)=><g key={r.id}>
        {r.id!=='pilot'&&<rect data-room-footprint={r.id} x={r.id==='review'?-11:r.id==='testing'&&lab?lab.minX:r.x-4.5} y={r.id==='review'?-34:r.z-5}
          width={r.id==='review'?22:r.id==='testing'&&lab?lab.maxX-lab.minX:9} height={r.id==='review'?9:10}
          fill={area===r.id?active:r.step.includes(study.step)?'#a9d8dc':'#e6edec'} stroke="#496a73" strokeWidth=".13"/>}
        <text x={r.x} y={r.z-.28} textAnchor="middle" fontSize=".77" fill={area===r.id?'white':'#1d3b42'}>{r.n}</text>
        <text x={r.x} y={r.z+.87} textAnchor="middle" fontSize=".64" fill={area===r.id?'white':'#1d3b42'}>{names[index]}</text>
      </g>)}
      <rect x={reception.minX} y="6" width="9.6" height="5" fill={area==='reception'?active:'#d0e7e4'} stroke="#496a73" strokeWidth=".13"/>
      <rect x={receiving.minX} y="6" width="6" height="5" fill={area==='receiving'?active:'#eee2ca'} stroke="#496a73" strokeWidth=".13"/>
      <text x="0" y="7.67" textAnchor="middle" fill={area==='reception'?'white':'#1d3b42'} fontSize=".78">00 Reception</text>
      <text x="7.8" y="7.87" textAnchor="middle" fill={area==='receiving'?'white':'#392b20'} fontSize=".71">00B Sampel</text>
      <path d="M0 12.25 V8.38 M0 6 V4.1" stroke="#258686" strokeWidth=".24" fill="none"/>
      <path d="M12 8.65 H9.45" stroke="#a5742e" strokeWidth=".24" fill="none"/>
      <line x1={receivingDoor.x} x2={receivingDoor.x} y1={receivingDoor.z-.65} y2={receivingDoor.z+.65} stroke="#f9fbf3" strokeWidth=".25"/>
      <circle cx={pose.x} cy={pose.z} r=".36" fill="#d85837" stroke="#fff6e9" strokeWidth=".1"/>
      <text x="-1" y="12.67" textAnchor="end" fill="#1d3b42" fontSize=".61">Factory Lobby</text>
      <text x="8.3" y="9.82" textAnchor="middle" fill={area==='receiving'?'white':'#392b20'} fontSize=".53">Port material</text>
    </svg>
    <p className="rd-map-key"><span>Personel dari Factory Lobby</span><span>Material melalui port 00B</span></p>
    <p>Dekati pintu dan tekan <b>E</b> atau pilih tombol tindakan. Titik pada peta menunjukkan posisi Anda.</p>
  </>;
}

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
