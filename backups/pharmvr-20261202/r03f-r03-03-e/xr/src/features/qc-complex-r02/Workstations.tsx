import RoomLayer from './RoomLayer';
import { useEffect, useState } from 'react';
import UnifiedInteractable from './QCInteractable';
import { useQCComplexStore } from './store';
import { LAB_IDS, LAB_PROTOCOLS, SYNTHETIC_SAMPLE, elapsedRun, requiredLabs, teachingValue, type LabId, type QCAction, type QCRecord, type RoomId } from './domain';
import { ROOMS, type Room } from './layout';
import { Label, Solid } from './Architecture';

export function useClock() { const [now, setNow] = useState(Date.now()); useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 300); return () => clearInterval(timer); }, []); return now; }
export const GUIDANCE: Partial<Record<RoomId, string>> = {
 reception: 'Vira: Saya mencocokkan label, segel, jumlah, dan serah terima dengan formulir. Setelah diterima, identitas sampel saya daftarkan di LIMS. Urutan ini menjaga ketertelusuran.',
 physics: 'Vira: Saya memeriksa kalibrasi dan kebersihan HT-01 sebelum menyiapkan tablet. Setelah run, saya membaca data mentah dan mencatat nilai beserta satuannya. Hasil dibandingkan dengan spesifikasi latihan.',
 chemistry: 'Vira: Saya memeriksa buffer, elektroda dan kesiapan area, lalu menyiapkan larutan berlabel. Limbah dan ekstraksi lokal ditangani sesuai risiko reagen.',
 instruments: 'Vira: Saya memeriksa kualifikasi alat dan system suitability, menyiapkan vial berlabel, lalu menjaga data mentah kromatografi beserta hasil perhitungan.',
 microbiology: 'Vira: Saya meninjau kontrol media dan kondisi inkubasi. Area mikrobiologi terpisah; seluruh citra dan hitungan dalam latihan ini sintetis.',
 stability: 'Vira: Saya mencocokkan ID sampel, titik waktu dan log kondisi chamber. Titik waktu T3 dipadatkan untuk latihan, bukan studi stabilitas nyata.',
 documentation: 'Vira: Saya membandingkan hasil dengan spesifikasi dan mempertahankan data awal. Untuk OOS, saya mencatat investigasi awal dan eskalasi. Laporan menunggu review peran berwenang.',
};
export function ReceptionPanel() {
  const r = useQCComplexStore(s => s.record), dispatch = useQCComplexStore(s => s.dispatch);
  const [sampleId, setSampleId] = useState(''), [batch, setBatch] = useState('');
  return <><div className="qc-sample-card"><span className="qc-eyebrow">QC-CASE-001 · LABEL SAMPEL SINTETIS</span><h3>{SYNTHETIC_SAMPLE.product}</h3><dl><dt>ID sampel</dt><dd>{SYNTHETIC_SAMPLE.id}</dd><dt>Batch</dt><dd>{SYNTHETIC_SAMPLE.batch}</dd><dt>Jumlah</dt><dd>{SYNTHETIC_SAMPLE.quantity}</dd><dt>Segel</dt><dd>Utuh; wadah tidak rusak</dd><dt>Custody</dt><dd>Petugas Sampling SIM → Analis QC SIM</dd></dl></div>
    <div className="qc-action-grid">{([
      ['check-label', r.labelChecked, 'Cocokkan label'], ['check-seal', r.sealChecked, 'Periksa segel'], ['check-quantity', r.quantityChecked, 'Verifikasi jumlah'], ['check-custody', r.custodyChecked, 'Catat serah terima'],
    ] as const).map(([type, checked, label]) => <button key={type} disabled={checked || !!r.report} onClick={() => dispatch({ type })}>{checked ? '✓ ' : ''}{label}</button>)}</div>
    <button className="qc-primary" disabled={r.sampleReceived} onClick={() => dispatch({ type: 'receive' })}>{r.sampleReceived ? 'Sampel diterima' : 'Terima sampel'}</button>
    <form onSubmit={e => { e.preventDefault(); dispatch({ type: 'register', sampleId, batch }); }}><h3>Registrasi LIMS latihan</h3><label>ID sampel<input value={sampleId} onChange={e => setSampleId(e.target.value)} placeholder="Ketik sesuai label" autoComplete="off" disabled={r.registered} /></label><label>Nomor batch<input value={batch} onChange={e => setBatch(e.target.value)} placeholder="Ketik sesuai label" autoComplete="off" disabled={r.registered} /></label><button className="qc-primary" type="submit" disabled={r.registered}>{r.registered ? 'Terdaftar · lanjut ke Uji Fisik Tablet' : 'Daftarkan sampel'}</button></form>
  </>;
}
const benchCommands: Record<LabId, [string,string,string]> = {
  physics: ['Posisikan tablet di antara rahang', 'Rapatkan rahang penguji', 'Baca lima gaya pecah'],
  chemistry: ['Turunkan elektroda ke sampel', 'Ukur pH larutan', 'Baca sinyal stabil'],
  instruments: ['Tempatkan vial pada autosampler', 'Mulai injeksi simulasi', 'Baca hasil kromatografi'],
  microbiology: ['Tampilkan citra cawan berlabel', 'Amati kisi penghitungan', 'Baca lembar hitung'],
  stability: ['Pilih sampel rak T3', 'Telusuri log dan lembar analisis', 'Baca hasil analisis T3'],
};
export function LabPanel({ lab, focused=false }: { lab: LabId; focused?: boolean }) {
  const r = useQCComplexStore(s => s.record), dispatch = useQCComplexStore(s => s.dispatch), l = r.labs[lab], p = LAB_PROTOCOLS[lab], now = useClock();
  const [value, setValue] = useState('');
  const elapsed = elapsedRun(l, now), done = elapsed >= p.seconds * 1000;
  const specification = <div className="qc-sample-card"><span className="qc-eyebrow">{p.equipment}</span><h3>{p.test}</h3><p>Spesifikasi latihan <strong>{p.min}–{p.max} {p.unit}</strong></p><small>{SYNTHETIC_SAMPLE.specification}</small></div>;
  return <>{!focused && specification}
    <div className="qc-action-grid"><button disabled={l.calibrated || !!l.result} onClick={() => dispatch({ type: 'check-equipment', lab })}>{l.calibrated ? '✓ ' : ''}Periksa status alat</button><button disabled={l.clean || !!l.result} onClick={() => dispatch({ type: 'check-clean', lab })}>{l.clean ? '✓ ' : ''}Periksa kebersihan & keselamatan</button></div>
    {l.calibrated && r.mode !== 'assessment' && <p className="qc-check-note">{p.check}</p>}
    <button disabled={l.prepared || !l.calibrated || !l.clean || !!l.result} onClick={() => dispatch({ type: 'prepare', lab })}>{l.prepared ? '✓ Sampel siap' : focused ? benchCommands[lab][0] : 'Siapkan sampel'}</button>
    {l.prepared && r.mode !== 'assessment' && <p className="qc-check-note">{p.preparation}</p>}
    <button className="qc-primary" disabled={!l.prepared || l.startedAt !== undefined || !!l.result} onClick={() => dispatch({ type: 'run', lab })}>{focused ? benchCommands[lab][1] : 'Jalankan pengujian sintetis'}</button>
    {l.startedAt !== undefined && !l.read && <div className="qc-run"><progress value={Math.min(1, elapsed / (p.seconds * 1000))} max={1} /><span>{done ? 'Pengujian selesai. Baca hasil.' : 'Pengujian berjalan…'}</span></div>}
    <button disabled={!done || l.read} onClick={() => dispatch({ type: 'read', lab })}>{focused ? benchCommands[lab][2] : 'Baca hasil alat'}</button>
    {l.read && <div className="qc-result" aria-label="Layar hasil alat"><span>DATA MENTAH · TIDAK DAPAT DITIMPA</span><p>{l.raw?.join(' · ')} {p.unit}</p><strong>{teachingValue(r, lab).toFixed(lab === 'chemistry' ? 2 : lab === 'microbiology' ? 0 : 1)} <small>{p.unit}</small></strong><small>{lab === 'physics' ? 'Rata-rata 5 pengukuran sintetis' : 'Hasil pengujian sintetis'}</small></div>}
    {focused && specification}
    <form onSubmit={e => { e.preventDefault(); dispatch({ type: 'record', lab, value }); }}><label>Catat nilai ({p.unit})<input value={value} inputMode="decimal" onChange={e => setValue(e.target.value)} disabled={!!l.result} placeholder="Baca dan ketik nilai dari alat" /></label><button type="submit" className="qc-primary" disabled={!!l.result}>{l.result ? '✓ Hasil dicatat di LIMS latihan' : 'Simpan hasil'}</button></form>
  </>;
}
export function DocumentationPanel() {
  const r = useQCComplexStore(s => s.record), dispatch = useQCComplexStore(s => s.dispatch);
  const [notes, setNotes] = useState(''), [interpretation, setInterpretation] = useState<QCRecord['interpretation']>(''), [rationale, setRationale] = useState('');
  const hasOos = LAB_IDS.some(id => r.labs[id].result?.oos);
  const exportRecord = () => { const blob = new Blob([JSON.stringify({ synthetic: true, persistedToBackend: false, caseId: 'QC-CASE-001', sample: SYNTHETIC_SAMPLE, record: r }, null, 2)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = r.sessionId + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); };
  return <><p className="qc-check-note">Lingkup: {r.scope === 'physical' ? 'Uji fisik tablet saja. Pengujian lain belum termasuk laporan ini.' : 'Lima pengujian laboratorium sintetis.'} Data hanya dalam sesi preview ini.</p>
    <table className="qc-results-table"><thead><tr><th>Pengujian</th><th>Hasil</th><th>Spesifikasi latihan</th></tr></thead><tbody>{requiredLabs(r).map(id => <tr key={id}><td>{LAB_PROTOCOLS[id].test}</td><td>{r.labs[id].result ? `${r.labs[id].result!.value} ${LAB_PROTOCOLS[id].unit}` : 'Belum dicatat'}</td><td>{LAB_PROTOCOLS[id].min}–{LAB_PROTOCOLS[id].max} {LAB_PROTOCOLS[id].unit}</td></tr>)}</tbody></table>
    {(hasOos || r.mode === 'assessment') && !r.report && <section className="qc-oos"><h3>Penanganan hasil tidak sesuai spesifikasi</h3><p>Jika ditemukan OOS, pertahankan data awal dan telusuri penyebabnya melalui prosedur berwenang.</p><button disabled={r.oos.preserved} onClick={() => dispatch({ type: 'preserve-oos' })}>{r.oos.preserved ? '✓ ' : ''}Pertahankan data & sampel</button><button disabled={r.oos.notified} onClick={() => dispatch({ type: 'notify-supervisor' })}>{r.oos.notified ? '✓ ' : ''}Catat eskalasi supervisor (simulasi)</button><label>Investigasi awal<textarea value={notes} onChange={e => setNotes(e.target.value)} maxLength={2000} placeholder="Catat temuan dan rencana penelusuran; akar penyebab belum ditetapkan." /></label><button disabled={!!r.oos.investigation} onClick={() => dispatch({ type: 'investigate', text: notes })}>{r.oos.investigation ? '✓ Investigasi tercatat' : 'Simpan investigasi awal'}</button></section>}
    {!r.report ? <form onSubmit={e => { e.preventDefault(); dispatch({ type: 'review', interpretation, rationale }); }}><h3>Review analis</h3><label>Interpretasi hasil<select value={interpretation} onChange={e => setInterpretation(e.target.value as QCRecord['interpretation'])}><option value="">Pilih setelah membandingkan hasil</option><option value="within-specification">Hasil dalam spesifikasi latihan; ajukan review</option><option value="hold-oos">HOLD: hasil OOS memerlukan investigasi</option></select></label><label>Alasan & refleksi<textarea value={rationale} onChange={e => setRationale(e.target.value)} maxLength={2000} placeholder="Hubungkan hasil, spesifikasi, penanganan data dan batas kewenangan QC." /></label><button className="qc-primary" type="submit">Simpan review analis</button><button type="button" className="qc-submit" onClick={() => dispatch({ type: 'submit' })}>Ajukan & kunci laporan QC</button></form> : <div className="qc-report" role="status"><span className="qc-eyebrow">LAPORAN QC TERKUNCI</span><h3>Menunggu review berwenang</h3><p>Rekomendasi: {r.report.recommendation === 'HOLD_OOS_INVESTIGATION' ? 'HOLD · investigasi OOS' : 'Hasil QC untuk ditinjau'}</p><p>Batch diluluskan: <strong>TIDAK</strong></p><p>Nilai rubrik draf: {r.report.score}/100 · kesalahan kritis: {r.report.criticalErrors}. {r.report.score >= 70 && !r.report.criticalErrors ? 'Indikator latihan tercapai.' : 'Perlu penguatan kompetensi.'}</p><small>Rubrik belum divalidasi ahli; bukan nilai resmi atau pelulusan batch.</small></div>}
    <button onClick={exportRecord}>Unduh catatan latihan JSON</button><details><summary>Rekam audit · {r.audit.length} kejadian</summary><ol className="qc-audit">{r.audit.map(e => <li key={e.sequence}><b>{e.sequence}. {e.action}</b> · {e.outcome}<br /><small>{e.at}</small><p>{e.detail}</p></li>)}</ol></details>
  </>;
}
function WorldButton({ id, text, at, action, width = 2.5 }: { id: string; text: string; at: [number, number, number]; action: () => void; width?: number }) {
  return <UnifiedInteractable id={id} label={text} onSelect={action} dwellMs={1800}>{({ hovered, gazeProgress }) => <group position={at}><Solid at={[0, 0, -.03]} size={[width, .26, .06]} color={hovered || gazeProgress > 0 ? '#0da48d' : '#245d72'} /><Label color="white" size={.075} width={width - .1}>{text}</Label></group>}</UnifiedInteractable>;
}
export function WorldPanel({ room }: { room: Room }) {
  const r = useQCComplexStore(s => s.record), dispatch = useQCComplexStore(s => s.dispatch), now = useClock();
  const [value, setValue] = useState(''), [conclusion, setConclusion] = useState<QCRecord['interpretation']>('');
  const actions: { title: string; action: () => void }[] = [];
  let heading = room.title, detail = 'Sampel sintetis · ' + SYNTHETIC_SAMPLE.id;
  if (room.id === 'reception') {
    if (!r.labelChecked) actions.push({ title: 'Cocokkan label: SIM-TAB-001', action: () => dispatch({ type: 'check-label' }) });
    if (!r.sealChecked) actions.push({ title: 'Periksa kondisi segel', action: () => dispatch({ type: 'check-seal' }) });
    if (!r.quantityChecked) actions.push({ title: 'Verifikasi jumlah: 50 tablet', action: () => dispatch({ type: 'check-quantity' }) });
    if (!r.custodyChecked) actions.push({ title: 'Catat serah terima sampel', action: () => dispatch({ type: 'check-custody' }) });
    if (r.labelChecked && r.sealChecked && r.quantityChecked && r.custodyChecked && !r.sampleReceived) actions.push({ title: 'Terima sampel sintetis', action: () => dispatch({ type: 'receive' }) });
    if (r.sampleReceived && !r.registered) { detail = 'Baca label sampel; pilih ID dan batch yang cocok.'; actions.push({ title: 'SYN-QC-001 / SIM-TAB-001', action: () => dispatch({ type: 'register', sampleId: 'SYN-QC-001', batch: 'SIM-TAB-001' }) }, { title: 'SYN-QC-009 / SIM-TAB-009', action: () => dispatch({ type: 'register', sampleId: 'SYN-QC-009', batch: 'SIM-TAB-009' }) }); }
    if (r.registered) detail = 'Terdaftar di LIMS latihan. Lanjut ke Uji Fisik Tablet.';
  } else if (LAB_IDS.includes(room.id as LabId)) {
    const id = room.id as LabId, l = r.labs[id], p = LAB_PROTOCOLS[id]; heading = p.test;
    detail = `Spesifikasi latihan ${p.min}–${p.max} ${p.unit}`;
    if (!l.calibrated) actions.push({ title: 'Periksa status alat / kalibrasi', action: () => dispatch({ type: 'check-equipment', lab: id }) });
    if (!l.clean) actions.push({ title: 'Periksa kebersihan / keselamatan', action: () => dispatch({ type: 'check-clean', lab: id }) });
    if (l.calibrated && l.clean && !l.prepared) actions.push({ title: 'Siapkan sampel berlabel', action: () => dispatch({ type: 'prepare', lab: id }) });
    if (l.prepared && l.startedAt === undefined) actions.push({ title: 'Jalankan pengujian sintetis', action: () => dispatch({ type: 'run', lab: id }) });
    if (l.startedAt !== undefined && !l.read) { detail += elapsedRun(l, now) < p.seconds * 1000 ? '\nRun berlangsung…' : '\nRun selesai'; if (elapsedRun(l, now) >= p.seconds * 1000) actions.push({ title: 'Baca hasil alat', action: () => dispatch({ type: 'read', lab: id }) }); }
    if (l.read && !l.result) {
      detail += `\nData mentah: ${l.raw?.join(', ')}\nLayar alat: ${teachingValue(r, id)} ${p.unit}\nCatatan analis: ${value || '___'}`;
      return <><Label at={[0, .87, .08]} color="white" size={.14}>{heading}</Label><Label at={[0, .43, .08]} color="#dbedf0" size={.09} width={2.6}>{detail}</Label>{['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '←'].map((key, i) => <WorldButton key={key} id={`qc-key-${key}`} text={key} at={[-.65 + (i % 3) * .65, -.05 - Math.floor(i / 3) * .3, .08]} width={.56} action={() => setValue(v => key === '←' ? v.slice(0, -1) : v.length < 9 ? v + key : v)} />)}<WorldButton id="qc-world-record" text="Simpan nilai" at={[0, -1.36, .08]} action={() => dispatch({ type: 'record', lab: id, value })} /></>;
    }
    if (l.result) detail += `\nHasil tersimpan: ${l.result.value} ${p.unit}\nLanjut ke Dokumentasi / Review LIMS.`;
  } else if (room.id === 'documentation') {
    heading = r.report ? 'Laporan QC terkunci' : 'Review LIMS latihan';
    const results = requiredLabs(r).map(id => `${LAB_PROTOCOLS[id].test}: ${r.labs[id].result ? r.labs[id].result!.value + ' ' + LAB_PROTOCOLS[id].unit : 'belum dicatat'}`);
    detail = results.join('\n'); const anyOos = LAB_IDS.some(id => r.labs[id].result?.oos);
    if (r.report) detail = `Menunggu review berwenang\nBatch diluluskan: TIDAK\nRubrik draf: ${r.report.score}/100`;
    else if (requiredLabs(r).every(id => r.labs[id].result)) {
      if (anyOos && !r.oos.preserved) actions.push({ title: 'Pertahankan data awal & sampel', action: () => dispatch({ type: 'preserve-oos' }) });
      else if (anyOos && !r.oos.notified) actions.push({ title: 'Catat eskalasi supervisor (SIM)', action: () => dispatch({ type: 'notify-supervisor' }) });
      else if (anyOos && !r.oos.investigation) actions.push({ title: 'Catat rencana penelusuran awal', action: () => dispatch({ type: 'investigate', text: 'Data awal dipertahankan. Telusuri alat, metode, perhitungan dan persiapan sampel bersama supervisor; akar penyebab belum ditetapkan.' }) });
      else if (!conclusion) actions.push({ title: 'Hasil dalam spesifikasi; ajukan review', action: () => setConclusion('within-specification') }, { title: 'HOLD: investigasi OOS diperlukan', action: () => setConclusion('hold-oos') });
      else if (!r.interpretation) actions.push({ title: 'Catat interpretasi & batas kewenangan', action: () => dispatch({ type: 'review', interpretation: conclusion, rationale: 'Hasil dibandingkan dengan spesifikasi latihan. Data awal dipertahankan dan pelulusan hanya dapat ditinjau peran berwenang.' }) }, { title: 'Ubah interpretasi', action: () => setConclusion('') });
      else actions.push({ title: 'Ajukan & kunci laporan QC', action: () => dispatch({ type: 'submit' }) });
    }
  }
  return <><Label at={[0, .85, .08]} size={.14} color="white">{heading}</Label><Label at={[0, .42, .08]} size={.09} color="#deeff2" width={2.5}>{detail}</Label>{actions.slice(0, 4).map((a, i) => <WorldButton key={a.title} id={'qc-world-action-' + i} text={a.title} at={[0, -.02 - i * .34, .08]} action={a.action} />)}</>;
}
function Kiosk({ room }: { room: Room }) {
  const open = useQCComplexStore(s => s.panel === room.id && !s.focus);
  const south = room.bounds[2] > 0, reception = room.id === 'reception';
  const position: [number, number, number] = reception ? [-10.45, 1.5, 5.4] : [room.station.x, 1.5, room.station.z + (south ? 1.35 : -1.35)];
  return <group position={position} rotation={[0, reception ? Math.PI / 2 : south ? Math.PI : 0, 0]} name={'QCKiosk-' + room.id}>
    {open ? <group position={[0, 0, -.65]} scale={.8}><Solid at={[0, -.2, 0]} size={[2.95, 3.25, .06]} color="#143a4b" /><WorldPanel room={room} /><WorldButton id={'qc-close-' + room.id} text="Tutup terminal" at={[0, -1.62, .08]} action={() => useQCComplexStore.getState().openPanel(null)} /></group> : <UnifiedInteractable id={'qc-kiosk-' + room.id} label={'Buka terminal ' + room.title} onSelect={() => useQCComplexStore.getState().openPanel(room.id)}>
      {({ hovered }) => <group scale={.65}><Solid at={[0, -.12, -.01]} size={[1.74, .89, .07]} color="#526d79" metal={.75} /><Solid at={[0, -.12, .03]} size={[1.65, .8, .025]} color={hovered ? '#146b77' : '#173e53'} /><Label at={[0, .08, .06]} size={.13} color="white">{'PharmVR LIMS'}</Label><Label at={[0, -.17, .06]} size={.08} color="#b5e8e7" width={1.4}>{room.id === 'documentation' ? 'REVIEW & LAPORAN QC\nPilih untuk membuka' : 'STASIUN LATIHAN\nPilih atau tekan E'}</Label><Solid at={[0, -.85, -.04]} size={[.07, .8, .07]} color="#718b97" metal={.7} /><Solid at={[0, -1.26, .04]} size={[.7, .045, .45]} color="#526e7a" metal={.8} />{!reception && <Solid at={[0, -1.8, -.04]} size={[.72, 1.08, .5]} color="#d3dfdf" metal={.4} />}</group>}
    </UnifiedInteractable>}
  </group>;
}
export function QCWorkstations() { return <>{ROOMS.map(room => <RoomLayer key={room.id} id={room.id}><Kiosk room={room} /></RoomLayer>)}</>; }
