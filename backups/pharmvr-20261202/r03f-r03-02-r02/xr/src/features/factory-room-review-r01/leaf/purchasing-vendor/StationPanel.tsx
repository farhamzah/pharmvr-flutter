import {useEffect, useRef} from 'react';
import {formatQty, labels, outcomeFor, planningImpact} from './domain.js';
import {useStation} from './stationModel.js';
import './ppic.css';

export function PRAccessiblePanel() {
  const m=useStation(),{snapshot,state}=m;
  const close=useRef<HTMLButtonElement>(null),previousFocus=useRef<HTMLElement|null>(null);
  useEffect(()=>{
    if(!m.panel)return;
    previousFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    close.current?.focus();
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){m.setPanel(false);e.stopPropagation();}
      if(e.key==='Tab'){
        const nodes=Array.from(document.querySelectorAll<HTMLElement>('.ppic-panel button:not(:disabled),.ppic-panel input:not(:disabled),.ppic-panel textarea:not(:disabled),.ppic-panel select:not(:disabled)'));
        const index=nodes.indexOf(document.activeElement as HTMLElement);
        if(!nodes.length)return;
        if(e.shiftKey&&index<=0){e.preventDefault();nodes[nodes.length-1]?.focus();}
        else if(!e.shiftKey&&index===nodes.length-1){e.preventDefault();nodes[0]?.focus();}
      }
    };
    window.addEventListener('keydown',key);
    return()=>{window.removeEventListener('keydown',key);previousFocus.current?.focus();};
  },[m.panel]);
  if(!m.panel)return null;
  return <div className="ppic-scrim" onPointerDown={e=>{if(e.target===e.currentTarget)m.setPanel(false);}}>
    <section className="ppic-panel" role="dialog" aria-modal="true" aria-labelledby="ppic-panel-title">
      <header><div><span className="ppic-eyebrow">PPIC / SIM-TAB-001</span><h1 id="ppic-panel-title">Material &amp; Purchase Requisition</h1></div><button ref={close} className="ppic-quiet" onClick={()=>m.setPanel(false)} aria-label="Tutup panel PR">Tutup ✕</button></header>
      <div className="ppic-context"><span>SIMULASI</span><span>{snapshot?.context.mode ?? 'Memuat sesi'}</span><span>{snapshot?.source==='LARAVEL'?'Terhubung Laravel':'Progres lokal sintetis'}</span></div>
      <nav className="ppic-nav" aria-label="Bagian PPIC"><button aria-current={m.section==='materials'?'page':undefined} onClick={()=>m.setSection('materials')}>Kebutuhan &amp; PR</button><button aria-current={m.section==='timeline'?'page':undefined} onClick={()=>m.setSection('timeline')}>Status tiap bagian</button><button aria-current={m.section==='learning'?'page':undefined} onClick={()=>m.setSection('learning')}>Bukti belajar</button></nav>
      {state.error&&<div className="ppic-error" role="alert">{state.error.message}<small>{state.error.code}</small></div>}
      {state.message&&<div className="ppic-notice" role="status">{state.message}</div>}
      {!snapshot?<p>Akses data belum tersedia. Masuk melalui sesi yang sah.</p>:<>
      {m.section==='materials'&&<>
        <div className="ppic-tabs" role="tablist" aria-label="Jenis material">{(['RM','PM'] as const).map(type=><button key={type} role="tab" aria-selected={m.tab===type} onClick={()=>m.selectTab(type)}>{type==='RM'?'Raw Material (RM)':'Packaging Material (PM)'}</button>)}</div>
        <div className="ppic-materials">{m.rows.map(r=><button className="ppic-material" key={r.material.material_code} aria-pressed={m.code===r.material.material_code} onClick={()=>m.setCode(r.material.material_code)}>
          <div><b>{r.material.material_name}</b><small>{r.material.material_code} · {r.material.uom}</small></div><div><span>{r.ready?'Mencukupi':r.active_pr_ids.length?'PR aktif':'Perlu ditinjau'}</span><strong>{formatQty(r.usable_qty)} / {formatQty(r.material.required_qty+r.material.safety_stock)}</strong><small>boleh pakai / kebutuhan</small></div>
        </button>)}</div>
        {m.read&&m.material&&<>
          <div className="ppic-math"><div><small>Stok fisik</small><b>{formatQty(m.read.physical_qty)} {m.material.uom}</b></div><div><small>Boleh digunakan</small><b>{formatQty(m.read.usable_qty)} {m.material.uom}</b></div><div><small>Kekurangan</small><b>{formatQty(m.read.shortage_qty)} {m.material.uom}</b></div><div><small>PR terbuka</small><b>{formatQty(m.read.open_pr_qty)} {m.material.uom}</b></div></div>
          <p className="ppic-explain">Kebutuhan = BOM {formatQty(m.material.required_qty)} + stok pengaman {formatQty(m.material.safety_stock)}. Lot karantina, ditolak, kedaluwarsa saat operasi, stok teralokasi dan barang belum diterima dikecualikan dari stok boleh pakai.</p>
          <button className="ppic-secondary" disabled={state.busy} onClick={()=>void m.workspace.calculate(m.code)}>Hitung kebutuhan {m.tab}</button>
          <details className="ppic-lots"><summary>Lihat lot dan dasar perhitungan</summary><div className="ppic-table-scroll"><table><thead><tr><th>Lot</th><th>Qty</th><th>Alokasi</th><th>Mutu</th><th>Kedaluwarsa</th><th>Gudang</th></tr></thead><tbody>{snapshot.lots.filter(l=>l.material_code===m.code).map(l=><tr key={l.lot_id}><td>{l.lot_id}</td><td>{formatQty(l.quantity)}</td><td>{formatQty(l.allocated)}</td><td>{labels[l.quality_status]}</td><td>{l.expiry_date}</td><td>{l.warehouse_received?'Diterima':'Belum diterima'}</td></tr>)}</tbody></table></div></details>
          {m.pr&&<div className="ppic-pr-banner"><b>{m.pr.pr_number} · v{m.pr.version}</b><span>{labels[m.pr.approval_state]}</span><button disabled={state.busy} onClick={()=>{void m.workspace.viewStatus(m.pr!.pr_id);m.setSection('timeline');}}>Lihat status PR</button></div>}
          <form onSubmit={e=>{e.preventDefault();void m.workspace.saveDraft(m.input,m.pr?.pr_id);}}>
            <fieldset disabled={state.busy||m.locked||!snapshot.capabilities.includes(m.pr?'EDIT_PR':'CREATE_PR')}>
              <legend>{m.pr?'Periksa PR':'Buat PR dari BOM'}</legend>
              <div className="ppic-form-grid"><label>Jumlah usulan ({m.material.uom})<input inputMode={m.material.uom==='pcs'?'numeric':'decimal'} type="number" min="0" step={m.material.uom==='pcs'?'1':'.001'} value={m.qty} onChange={e=>m.setQty(e.target.value)} required/></label><label>Satuan<input value={m.material.uom} readOnly aria-label="Satuan dari BOM"/></label><label>Tanggal dibutuhkan<input type="date" value={m.date} onChange={e=>m.setDate(e.target.value)} required/></label><label>Prioritas<select value={m.priority} onChange={e=>m.setPriority(e.target.value as 'NORMAL'|'HIGH')}><option value="NORMAL">Normal</option><option value="HIGH">Tinggi</option></select></label></div>
              <label>Alasan pengadaan<textarea value={m.reason} onChange={e=>m.setReason(e.target.value)} minLength={12} maxLength={800} rows={3} required placeholder="Jelaskan kebutuhan material dan hubungannya dengan rencana produksi."/></label>
              <p className="ppic-explain">Minimum {formatQty(m.material.min_order_qty)} {m.material.uom}; kelipatan {formatQty(m.material.purchase_multiple)} {m.material.uom}; lead time {m.material.lead_time_days} hari simulasi. {snapshot.context.mode!=='ASSESSMENT'&&<>Usulan sesuai kelipatan: {formatQty(m.read.suggested_qty)} {m.material.uom}; pembulatan {formatQty(m.read.rounding_qty)} {m.material.uom}.</>}</p>
              <div className="ppic-actions"><button type="button" className="ppic-secondary" onClick={()=>void m.workspace.validate(m.input,m.pr?.pr_id)}>Validasi PR</button><button type="submit">{m.pr?'Simpan perubahan draf':'Simpan draf PR'}</button></div>
            </fieldset>
          </form>
          {m.pr?.approval_state==='DRAFT'&&<div className="ppic-submit"><p>{m.dirty?'Simpan perubahan form sebelum mengajukan.':'Draf tersimpan. Persetujuan akan dilakukan oleh peran lain.'}</p><button disabled={state.busy||m.dirty||!snapshot.capabilities.includes('SUBMIT_PR')} onClick={()=>void m.workspace.submit(m.pr!.pr_id)}>Kirim untuk persetujuan</button></div>}
        </>}
      </>}
      {m.section==='timeline'&&<>
        <h2>Status PR RM / PM</h2><p className="ppic-explain">PR, PO, penerimaan Gudang, hasil QC dan pelulusan QA dicatat terpisah. ETA membantu rencana bersyarat; tidak memberikan izin mulai produksi.</p>
        {snapshot.requisitions.map(pr=><article className="ppic-timeline" key={pr.pr_id}><div className="ppic-pr-banner"><b>{pr.pr_number}</b><span>{pr.lines[0].material_code} · {formatQty(pr.lines[0].requested_qty)} {pr.lines[0].uom}</span><button disabled={state.busy} onClick={()=>{m.setCode(pr.lines[0].material_code);m.selectTab(pr.lines[0].material_type);m.setCode(pr.lines[0].material_code);void m.workspace.viewStatus(pr.pr_id);}}>Tinjau PR</button></div>
          <dl><div><dt>Persetujuan PR</dt><dd>{labels[pr.approval_state]}</dd></div><div><dt>Purchasing</dt><dd>{labels[pr.procurement_state]}</dd></div><div><dt>PO / ETA</dt><dd>{pr.po?`${pr.po.reference} / ${pr.po.eta}`:'Belum ada PO'}</dd></div><div><dt>Gudang</dt><dd>{labels[pr.receipt.status]} · {formatQty(pr.receipt.received_qty)} {pr.lines[0].uom}</dd></div><div><dt>QC</dt><dd>{pr.qc_state==='TESTED'?'Hasil uji dicatat':pr.qc_state==='TESTING'?'Dalam pengujian':'Belum diuji'}</dd></div><div><dt>Mutu / QA</dt><dd>{labels[pr.quality_status]}</dd></div></dl>
          <ol>{pr.approval_trail.map((t,i)=><li key={i}><b>{labels[t.event as keyof typeof labels]??t.event}</b><span>{t.actor_role} · {t.actor_id}</span><small>{t.comment}</small></li>)}</ol>
        </article>)}
      </>}
      {m.section==='learning'&&<>
        <h2>Alasan keputusan &amp; bukti belajar</h2><p className="ppic-explain">Outcome PPIC-LO1–LO5 dan rubrik masih draf. Catatan ini terpisah dari post-test penelitian serta persetujuan kompetensi.</p>
        <label>Refleksi<textarea rows={5} maxLength={2000} value={m.reflection} onChange={e=>m.setReflection(e.target.value)} placeholder="Mengapa jumlah dan tanggal ini dipilih? Apa dampak ETA, karantina dan maintenance terhadap jadwal?"/></label><button disabled={state.busy} onClick={()=>void m.workspace.reflect(m.reflection)}>Simpan refleksi</button>
        <div className="ppic-outcomes">{['PPIC-LO1','PPIC-LO3','PPIC-LO4','PPIC-LO5'].map(id=><div key={id}><b>{id}</b><span>{snapshot.events.filter(e=>e.outcome_ids.includes(id)).length} catatan tindakan</span></div>)}</div>
        <div className="ppic-table-scroll"><table><thead><tr><th>Tindakan</th><th>Peran</th><th>Hasil</th><th>Outcome</th></tr></thead><tbody>{snapshot.events.slice(-30).reverse().map(e=><tr key={e.client_event_id}><td>{e.event_type}</td><td>{e.role}</td><td>{e.outcome==='BLOCKED'?'Ditolak':'Dicatat'}</td><td>{e.outcome_ids.join(', ')}</td></tr>)}</tbody></table></div>
      </>}
      {snapshot.context.mode!=='ASSESSMENT'&&<aside className="ppic-vira"><div><b>Vira · pendamping latihan</b><p>{m.hint?'Hitung stok yang benar-benar boleh digunakan, periksa PR yang sudah ada, lalu tentukan jumlah dan tanggal. Purchasing, Gudang, QC dan QA memperbarui status sesuai kewenangannya.':'Butuh panduan membaca BOM, menyusun PR, atau memahami status material?'}</p></div><button className="ppic-secondary" disabled={state.busy} onClick={()=>void m.showHint()}>Buka bantuan</button>{snapshot.context.mode==='TRAINING'&&m.section==='materials'&&!m.locked&&<button disabled={state.busy} onClick={()=>void m.demonstrate()}>Peragakan form</button>}</aside>}
      <div className="ppic-authority">PPIC: merencanakan dan mengajukan PR. Approval, PO, penerimaan, pelulusan mutu dan status Engineering mengikuti peran berwenang.</div>
      </>}
    </section>
  </div>;
}

export function PlanningSummary() {
  const {snapshot}=useStation();if(!snapshot)return null;
  return <div className="ppic-summary">{planningImpact(snapshot).map(p=><div key={p.operation}><b>{p.operation.replace(/_/g,' ')}</b><span>{labels[p.status]}</span><small>{p.earliest_eta?`ETA ${p.earliest_eta}${p.delayed?' · melewati kebutuhan':''}`:'Status berdasarkan material aktual'}</small></div>)}</div>;
}
