import {useState} from 'react';
import {useXR} from '@react-three/xr';
import {formatQty,labels} from './domain.js';
import {useStation} from './stationModel.js';
import {Box,WorldButton,WorldLabel} from './WorldUI.js';
import {MaterialStationShell} from './PremiumFurniture.js';

export function XRKeyboard({target,onClose}:{target:'reason'|'reflection';onClose:()=>void}) {
  const m=useStation();const value=target==='reason'?m.reason:m.reflection;
  const set=target==='reason'?m.setReason:m.setReflection;
  return <group position={[0,1.55,1.0]}>
    <Box at={[0,0,-.04]} size={[3.4,1.85,.06]} color="#0b2537"/>
    <WorldLabel lines={[target==='reason'?'ALASAN PENGADAAN':'REFLEKSI',value.slice(-65)||'Pilih huruf untuk menulis.']} width={3.2} height={.38} at={[0,.65,.01]}/>
    {['QWERTYUIOP','ASDFGHJKL','ZXCVBNM,.'].map((row,y)=>[...row].map((char,x)=><WorldButton key={char} text={char} width={.26} height={.24} at={[(x-(row.length-1)/2)*.31,.26-y*.29,.02]} onActivate={()=>set((value+char.toLowerCase()).slice(0,target==='reason'?800:2000))}/>))}
    <WorldButton text="Spasi" at={[-1,-.66,.02]} width={.75} onActivate={()=>set(value+' ')}/><WorldButton text="Hapus" at={[0,-.66,.02]} width={.75} onActivate={()=>set(value.slice(0,-1))}/><WorldButton text="Selesai" at={[1,-.66,.02]} width={.75} accent onActivate={onClose}/>
  </group>;
}

export function WorldPRStation() {
  const {isPresenting}=useXR();
  const m=useStation(),{state,read,pr}=m;
  const [view,setView]=useState<'materials'|'form'|'status'>('materials');
  const [keyboard,setKeyboard]=useState(false);
  const disabled=state.busy||!m.snapshot;
  return <group name="PPIC-Material-Readiness">
    <MaterialStationShell/>
    <group position={[0,1.9,.177]}>
      <WorldLabel lines={['02 / MATERIAL READINESS','RM & PM · PURCHASE REQUISITION']} width={3.45} height={.36} at={[0,.86,.001]}/>
      {view==='materials'&&<>
        <WorldButton text="Raw Material · RM" width={1.57} at={[-.84,.51,.03]} accent={m.tab==='RM'} onActivate={()=>m.selectTab('RM')}/>
        <WorldButton text="Packaging · PM" width={1.57} at={[.84,.51,.03]} accent={m.tab==='PM'} onActivate={()=>m.selectTab('PM')}/>
        {m.rows.map((r,i)=><WorldButton key={r.material.material_code} text={`${r.material.material_code}   ${formatQty(r.usable_qty)} / ${formatQty(r.material.required_qty+r.material.safety_stock)} ${r.material.uom}`} width={3.28} height={.25} at={[0,.15-i*.29,.03]} accent={m.code===r.material.material_code} onActivate={()=>m.setCode(r.material.material_code)}/>)}
        <WorldLabel lines={[read?`Kekurangan ${formatQty(read.shortage_qty)} ${read.material.uom} · PR terbuka ${formatQty(read.open_pr_qty)}`:'Data belum tersedia',pr?`${pr.pr_number} · ${labels[pr.approval_state]}`:'Stok fisik berbeda dari stok boleh pakai']} width={3.28} height={.3} at={[0,-.7,.002]}/>
      </>}
      {view==='form'&&<>
        <WorldLabel lines={[`${m.code} · ${m.material?.uom??''}`,`Jumlah: ${m.qty||'belum diisi'}     Butuh: ${m.date}`]} width={3.25} height={.38} at={[0,.47,.002]}/>
        <WorldButton text="− Qty" width={.68} at={[-1.2,.13,.03]} disabled={disabled||m.locked} onActivate={()=>m.nudgeQty(-1)}/>
        <WorldButton text="+ Qty" width={.68} at={[-.43,.13,.03]} disabled={disabled||m.locked} onActivate={()=>m.nudgeQty(1)}/>
        <WorldButton text="− Hari" width={.68} at={[.43,.13,.03]} disabled={disabled||m.locked} onActivate={()=>m.nudgeDate(-1)}/>
        <WorldButton text="+ Hari" width={.68} at={[1.2,.13,.03]} disabled={disabled||m.locked} onActivate={()=>m.nudgeDate(1)}/>
        <WorldButton text={`Prioritas: ${m.priority==='NORMAL'?'Normal':'Tinggi'}`} width={1.53} at={[-.83,-.17,.03]} disabled={disabled||m.locked} onActivate={()=>m.setPriority(m.priority==='NORMAL'?'HIGH':'NORMAL')}/>
        <WorldButton text="Tulis alasan" width={1.53} at={[.83,-.17,.03]} disabled={disabled||m.locked} onActivate={()=>setKeyboard(true)}/>
        <WorldLabel lines={[m.reason.slice(0,65)||'Alasan pengadaan belum diisi.']} width={3.25} height={.22} at={[0,-.47,.002]}/>
        <WorldButton text="Validasi" width={.95} at={[-1.1,-.77,.03]} disabled={disabled||m.locked} onActivate={()=>void m.workspace.validate(m.input,pr?.pr_id)}/>
        <WorldButton text="Simpan draf" width={.95} at={[0,-.77,.03]} disabled={disabled||m.locked} onActivate={()=>void m.workspace.saveDraft(m.input,pr?.pr_id)}/>
        <WorldButton text="Ajukan PR" width={.95} at={[1.1,-.77,.03]} disabled={disabled||!pr||pr.approval_state!=='DRAFT'||m.dirty} accent onActivate={()=>{if(pr)void m.workspace.submit(pr.pr_id);}}/>
      </>}
      {view==='status'&&<WorldLabel lines={pr?[
        pr.pr_number+' · v'+pr.version,`Persetujuan: ${labels[pr.approval_state]}`,`Purchasing: ${labels[pr.procurement_state]}`,
        `PO / ETA: ${pr.po?pr.po.eta:'belum ada'}`,`Gudang: ${labels[pr.receipt.status]}`,`QC: ${pr.qc_state} · QA: ${labels[pr.quality_status]}`,
        'Status mutu dan pengadaan tetap terpisah.',
      ]:['Belum ada PR untuk material ini.','Buat draf dari kebutuhan BOM.']} width={3.25} height={1.35} at={[0,-.06,.002]}/>}
    </group>
    <WorldButton text="Material" width={1.02} at={[-1.15,.65,.37]} onActivate={()=>setView('materials')}/>
    <WorldButton text="Form PR" width={1.02} at={[0,.65,.37]} onActivate={()=>setView('form')}/>
    <WorldButton text="Status PR" width={1.02} at={[1.15,.65,.37]} onActivate={()=>{setView('status');if(pr)void m.workspace.viewStatus(pr.pr_id);}}/>
    <WorldButton text="Hitung kekurangan" width={1.60} at={[-.85,.28,.37]} disabled={disabled} accent onActivate={()=>void m.workspace.calculate(m.code)}/>
    <WorldButton text={isPresenting?'Isi form XR':'Buka panel sentuh'} width={1.60} at={[.85,.28,.37]} onActivate={()=>{if(isPresenting)setView('form');else m.setPanel(true);}}/>
    {state.error&&<WorldLabel lines={[state.error.message.slice(0,115)]} width={3.6} height={.15} at={[0,1.015,.59]} bg="#7d3432"/>}
    {state.message&&!state.error&&<WorldLabel lines={[state.message.slice(0,115)]} width={3.6} height={.13} at={[0,1.015,.59]} bg="#12504f"/>}
    {keyboard&&<XRKeyboard target="reason" onClose={()=>setKeyboard(false)}/>}
  </group>;
}
