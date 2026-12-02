import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SCENE_ROUTES } from '../../data/sceneRoutes';
import { batchRequest, tabletBatchLabel, type BatchIndex, type BatchDetail, type Role } from './batch';
import { BatchSecondary } from './BatchSecondary';
import { linkNextTabletScene } from './tabletBatchIntent';
import './tabletBatch.css';

const titles:Record<string,string> = {
  ORDER:'Order',PPIC:'PPIC',PURCHASE:'Purchasing',RM_RECEIVE:'Penerimaan bahan baku',
  hygiene:'Higiene',gowning:'Gowning',airlock:'Airlock',weighing:'Penimbangan',granulation:'Granulasi',
  final_mixing:'Final mixing',tabletting:'Tabletting',coating:'Coating',blistering:'Primary Packing (Blister)',
  BPR:'Secondary Packing',RECEIVE:'FG karantina',QC:'Pemeriksaan QC',INVESTIGATE:'Investigasi QC',
  RETEST_PERMIT:'Izin uji ulang QA',QC_RETEST:'Pemeriksaan ulang QC',QA:'Keputusan QA',DISPATCH:'Dispatch',
};
const production=['hygiene','gowning','airlock','weighing','granulation','final_mixing','tabletting','coating','blistering'];
const roleNames:Record<Role,string> = {packing:'Operator produksi',warehouse:'Warehouse',qc:'QC',qa:'QA'};

type Field={name:string;label:string;hint?:string;options?:[string,string][];number?:boolean;long?:boolean;check?:boolean;initial?:string};
const ref=(hint:string):Field=>({name:'reference',label:'Rujukan dokumen',hint});
const reason=(name:string,label:string):Field=>({name,label,long:true});
const number=(name:string,label:string,initial?:string):Field=>({name,label,number:true,initial});
const documentCheck:Field={name:'documents_checked',label:'Dokumen, lot dan jumlah sudah diperiksa',check:true};
const qcOutcome:Field={name:'outcome',label:'Hasil uji',options:[['FAIL','Gagal'],['PASS','Lulus']]};
const testFields=(method?:string):Field[]=>[
  ref('SYN-QC-001'),{name:'method_reference',label:'Rujukan metode',hint:'SYN-METHOD-001',initial:method},
  {name:'sample_reference',label:'Identitas sampel',hint:'SYN-SAMPLE-001'},reason('observed_result','Pembacaan dan bukti pengamatan'),qcOutcome,
];

function RecordForm({title,fields,working,onSave}: {title:string;fields:Field[];working:boolean;onSave:(values:Record<string,unknown>)=>void}) {
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave(Object.fromEntries(fields.map(field=>{
      const value = String(form.get(field.name) ?? '').trim();
      return [field.name,field.check ? value==='on' : field.number ? Number(value) : value];
    })));
  }
  return <form className="batch-card batch-form" onSubmit={submit} aria-label={title}>
    <h2>{title}</h2>
    {fields.map(field=><label key={field.name}>
      {field.options ? <>{field.label}<select name={field.name} aria-label={field.label} defaultValue="" required><option value="" disabled>Pilih</option>
        {field.options.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></> :
       field.long ? <>{field.label}<textarea name={field.name} rows={3} minLength={16} maxLength={500} required/></> :
       field.check ? <span className="batch-check"><input name={field.name} type="checkbox" required/>{field.label}</span> :
       <>{field.label}<input name={field.name} type={field.number?'number':'text'} defaultValue={field.initial}
         placeholder={field.hint} maxLength={68} min={field.number?1:undefined} max={field.number?60:undefined} required/></>}
    </label>)}
    <button className="batch-primary" type="submit" disabled={working}>Simpan {title}</button>
  </form>;
}

function permitsQaDecision(batch:BatchDetail) {
  return ['FG_QUARANTINE','HOLD','QC_FAILED','QC_PASSED'].includes(batch.status);
}

export default function TabletBatchDesk() {
  const [search,setSearch] = useSearchParams();
  const navigate = useNavigate();
  const [index,setIndex] = useState<BatchIndex>();
  const [detail,setDetail] = useState<BatchDetail>();
  const [message,setMessage] = useState('');
  const [working,setWorking] = useState(false);
  const inFlight = useRef(false);
  const retry = useRef<{key:string; id:string}>();
  const role = index?.role;
  const active = search.get('batch');
  const selected = detail?.batch === active ? detail : undefined;

  const run = useCallback(async (action:()=>Promise<void>)=>{
    if(inFlight.current)return;
    inFlight.current=true;setWorking(true);setMessage('');
    try {await action();}
    catch(error){setMessage(error instanceof Error?error.message:'Transaksi belum dikonfirmasi.');}
    finally{inFlight.current=false;setWorking(false);}
  },[]);

  const load = useCallback(()=>run(async()=>{
    const list=await batchRequest<BatchIndex>('');
    setIndex(list);
    if(active&&list.enabled)setDetail(await batchRequest<BatchDetail>('/'+encodeURIComponent(active)));
  }),[active,run]);

  useEffect(()=>{void load();},[load]);
  function newOrder(values:Record<string,unknown>) {
    const key=JSON.stringify(['ORDER',values]);
    if(retry.current?.key!==key)retry.current={key,id:crypto.randomUUID()};
    const id=retry.current.id;
    void run(async()=>{
      const result=await batchRequest<BatchDetail>('/'+id+'/order',values);
      setIndex(current=>current?{...current,batches:[result,...current.batches.filter(item=>item.batch!==id)]}:current);
      setDetail(result);setSearch({batch:id});setMessage('Order tersimpan.');retry.current=undefined;
    });
  }

  function save(endpoint:'upstream'|'commands'|'bpr', values:object) {
    if(!selected)return;
    const key=JSON.stringify([selected.batch,selected.revision,endpoint,values]);
    if(retry.current?.key!==key)retry.current={key,id:crypto.randomUUID()};
    const id=retry.current.id;
    const common={command_id:id,expected_revision:selected.revision};
    const identity={lot:selected.lot,bpr:selected.bpr};
    const payload=endpoint==='bpr'?values:{...values,...common,...(endpoint==='commands'?identity:{})};
    void run(async()=>{
      const result=await batchRequest<BatchDetail>('/'+encodeURIComponent(selected.batch)+'/'+endpoint,payload);
      setDetail(result);
      setIndex(current=>current?{...current,batches:current.batches.map(item=>item.batch===result.batch?result:item)}:current);
      retry.current=undefined;
      setMessage('Tersimpan di server · revisi '+result.revision);
    });
  }

  function upstream(batch:BatchDetail) {
    const next=batch.next_stage;
    const prior = batch.history[batch.history.length - 1]?.record;
    const previous = String(prior?.reference ?? '');
    const source:Field={name:'source_reference',label:'Rujukan dokumen sebelumnya',initial:previous};
    if(next==='PPIC'&&role==='packing')return <RecordForm key={next} title={titles[next]} working={working}
      fields={[source,ref('SYN-PPIC-001'),number('planned_cartons','Rencana karton',String(prior?.requested_cartons ?? ''))]}
      onSave={values=>save('upstream',{kind:next,...values})}/>;
    if(next==='PURCHASE'&&role==='packing')return <RecordForm key={next} title={titles[next]} working={working}
      fields={[source,ref('SYN-PO-001'),{name:'material_lot',label:'Lot bahan baku',hint:'SYN-RM-001'},number('containers','Jumlah wadah')]}
      onSave={values=>save('upstream',{kind:next,...values})}/>;
    if(next==='RM_RECEIVE'&&role==='warehouse')return <RecordForm key={next} title={titles[next]} working={working}
      fields={[source,ref('SYN-GRN-001'),{name:'material_lot',label:'Lot yang diterima',hint:'SYN-RM-001'},
        number('containers','Jumlah wadah yang diterima'),{name:'material_certificate',label:'Rujukan pemeriksaan bahan',hint:'SYN-COA-001'},documentCheck]}
      onSave={values=>save('upstream',{kind:next,...values})}/>;
    if(next==='BPR'&&role==='packing')return <BatchSecondary key={batch.batch} sending={working} submit={values=>save('bpr',values)}/>;
    if(next&&production.includes(next)&&role==='packing')return <section className="batch-card">
      <h2>{titles[next]}</h2><p>Mulai ruang dari sini agar sesi terikat pada batch. Setelah menyelesaikan prosedur, buka kembali panel ini untuk melihat hasil server.</p>
      <button className="batch-primary" type="button" onClick={()=>{
        linkNextTabletScene(batch.batch,next);navigate(SCENE_ROUTES[next].route);
      }}>Buka {titles[next]}</button>
    </section>;
    return null;
  }

  function downstream(batch:BatchDetail) {
    if(role==='warehouse'&&(batch.status==='IN_TRANSFER'||batch.status==='FG_RELEASED')){
      const kind=batch.status==='IN_TRANSFER'?'RECEIVE':'DISPATCH';
      return <RecordForm key={kind} title={titles[kind]} working={working} fields={[
        ref(kind==='RECEIVE'?'SYN-FG-RECEIVE':'SYN-FG-SHIP'),number('count','Jumlah karton dari BPR',String(batch.accepted_cartons)),documentCheck,
      ]} onSave={values=>save('commands',{kind,...values})}/>;
    }
    const quality=batch.quality;
    const fail=quality.failure;
    if(role==='qc'&&permitsQaDecision(batch)){
      if(!fail)return <RecordForm key="QC" title={titles.QC} working={working} fields={testFields()}
        onSave={values=>save('commands',{kind:'QC',...values})}/>;
      if(quality.investigation===null)return <RecordForm key="INVESTIGATE" title={titles.INVESTIGATE} working={working} fields={[
        ref('SYN-QCI-001'),reason('finding','Temuan dan penyebab'),reason('correction','Koreksi dan alasan pemeriksaan ulang'),
      ]} onSave={values=>save('commands',{kind:'INVESTIGATE',linked_revision:fail.revision,...values})}/>;
      if(quality.permit!==null)return <RecordForm key="QC_RETEST" title={titles.QC_RETEST} working={working}
        fields={testFields(fail.method_reference)} onSave={values=>save('commands',{kind:'QC_RETEST',linked_revision:quality.permit,...values})}/>;
      return <p role="status">Investigasi tersimpan. Menunggu izin QA untuk pemeriksaan ulang.</p>;
    }
    if(role==='qa'&&permitsQaDecision(batch)){
      return <>
        {quality.investigation!==null&&quality.permit===null&&<RecordForm title={titles.RETEST_PERMIT} working={working}
          fields={[ref('SYN-QA-PERMIT'),reason('reason','Alasan QA menyetujui pemeriksaan ulang')]}
          onSave={values=>save('commands',{kind:'RETEST_PERMIT',linked_revision:quality.investigation,...values})}/>}
        <RecordForm key={batch.status} title={titles.QA} working={working} fields={[ref('SYN-QA-001'),reason('reason','Dasar keputusan QA'),
          {name:'outcome',label:'Keputusan',options:[['HOLD','Tahan'],['REJECT','Tolak'],...(batch.status==='QC_PASSED'?[['RELEASE','Luluskan'] as [string,string]]:[])]},
        ]} onSave={values=>save('commands',{kind:'QA',...values})}/>
      </>;
    }
    return null;
  }

  return <main className="batch-page">
    <header><Link to="/lobby/factory">Kembali ke Factory</Link><h1>Alur batch tablet</h1>
      <p>{role?roleNames[role]+' · latihan lokal':'Riwayat produksi latihan yang tersimpan di server'}</p></header>
    <div className="batch-actions">
      <button type="button" disabled={working} onClick={load}>Muat ulang riwayat</button>
      {index?.enabled&&<label>Pilih batch <select value={active??''} disabled={working} onChange={e=>setSearch(e.target.value?{batch:e.target.value}:{})}>
        <option value="">Pilih atau mulai Order</option>
        {index.batches.map(batch=><option value={batch.batch} key={batch.batch}>{batch.lot} · {tabletBatchLabel(batch.status)}</option>)}
      </select></label>}
    </div>
    {message&&<p className="batch-message" role="status">{message}</p>}
    {index&&!index.enabled&&<p role="status">Akun belum mendapat peran pada latihan batch lokal.</p>}
    {index?.enabled&&!active&&role==='packing'&&<RecordForm title="Order" fields={[ref('SYN-ORD-001'),number('requested_cartons','Permintaan karton')]}
      working={working} onSave={newOrder}/>}
    {selected&&<div className="batch-layout" data-batch-status={selected.status}>
      <div>
        <section className="batch-card" aria-label="Identitas batch">
          <h2>{tabletBatchLabel(selected.status)}</h2>
          <dl><div><dt>Lot</dt><dd>{selected.lot}</dd></div><div><dt>BPR</dt><dd>{selected.bpr}</dd></div>
            <div><dt>Revisi</dt><dd>{selected.revision}</dd></div><div><dt>Karton baik</dt><dd>{selected.accepted_cartons}</dd></div></dl>
          {selected.next_stage&&<p>Tahap berikutnya <strong>{titles[selected.next_stage]}</strong></p>}
        </section>
        {selected.status==='PLANNING'?upstream(selected):downstream(selected)}
      </div>
      <section className="batch-card" aria-label="Riwayat batch"><h2>Riwayat batch</h2><ol>
        {selected.history.map(row=>{
          const activity=String(row.record.scene??row.kind);
          return <li key={row.revision}>
            <details><summary>{titles[activity]??activity} · {roleNames[row.role]}{row.record.outcome?' · '+String(row.record.outcome):''}</summary>
              <dl>{Object.entries(row.record).filter(([key])=>!['command_id','expected_revision','lot','bpr'].includes(key))
                .map(([key,value])=><div key={key}><dt>{key.split('_').join(' ')}</dt><dd>{String(value)}</dd></div>)}</dl>
            </details>
          </li>;
        })}
      </ol></section>
    </div>}
  </main>;
}
