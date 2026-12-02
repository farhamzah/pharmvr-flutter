import {useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame} from '@react-three/fiber';
import {PerspectiveCamera} from 'three';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import type {MachineCommand} from '../learning-gallery-r01/galleryEquipment';
import {useRd} from '../rd-complex-r01/store';
import {allowsGranulation,granulationControlPlan,granulationProfiles,granulationNumber,
  granulationLoadLimits,granulationSettingActions,supportsGranulationLoad} from '../learning-gallery-r01/granulationPractice';
import {canCaptureCondition,useWetBayOptional,type DryingCondition,type DryingSample} from './WetBayContext';
import './wet-bay.css';

// A separate lens leaves the operator's walk position, headset pose and shared scene camera intact.
function DryerLens(){
  const lens=useMemo(()=>new PerspectiveCamera(46,1,.03,90),[]);
  useFrame(({gl,scene,size,camera})=>{
    if(gl.xr.isPresenting){gl.render(scene,camera);return;}
    lens.aspect=size.width/Math.max(1,size.height);
    const portrait=lens.aspect<1;
    lens.position.set(-12.25,2.15,-14.4+(portrait?.65:0));
    lens.lookAt(-14.2,1.42,-18.2);
    lens.updateProjectionMatrix();
    if(portrait)lens.projectionMatrix.elements[9]=-.43;
    else lens.projectionMatrix.elements[8]=.32;
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
    lens.updateMatrixWorld();
    gl.render(scene,lens);
  },1);
  return null;
}

const phases:Record<string,string>={empty:'Menunggu pengisian',loaded:'Terisi',drying:'Pengeringan',finished:'Target model tercapai · siap dibongkar',collected:'Sampel akhir simulasi diambil'};
const conditionLabels:Record<DryingCondition,string>={wet:'Basah · sebelum blower',partial:'Parsial · sesudah STOP',after:'Akhir · sesudah pembongkaran'};
function SampleRows({samples}:{samples:DryingSample[]}){
  return <ol className="b02-samples">{samples.map(s=><li key={s.id} data-b02-condition={s.kind} data-parent={s.lot}
    data-reading={s.reading} data-target={s.target} data-record={s.id}>
    <strong>{conditionLabels[s.kind]}</strong><span>{s.id}</span>
    <span>Kadar air model {granulationNumber(s.reading,'%')} · target {granulationNumber(s.target,'%')}</span>
  </li>)}</ol>;
}
export default function WetBayWorkbench({paused,spatial,onClose,onPause}:{
  paused:boolean;spatial:boolean;onClose:()=>void;onPause?:()=>void;
}){
  const wet=useWetBayOptional();
  const [tab,setTab]=useState<'process'|'samples'>('process');
  const elapsed=useRef(0);
  useFrame((_,dt)=>{
    if(!wet?.batch?.run.running||paused){elapsed.current=0;return;}
    elapsed.current+=Math.min(.1,dt);
    if(elapsed.current<.15)return;
    wet.advance(elapsed.current);elapsed.current=0;
  });
  useLobbyDialogFocus(!paused&&!spatial,'[data-b01-dryer]');
  if(!wet)return null;
  const {source,batch,held}=wet;
  const run=batch?.run,process=run?.granulation;
  const lot=batch?.source.lot;
  const eligible=Boolean(source&&supportsGranulationLoad(source.kg)&&source.lot!==lot&&(!batch||batch.sample));
  const blocked=paused||held;
  const status=source&&!supportsGranulationLoad(source.kg)
    ? 'HOLD · Muatan nominal HSG '+source.kg+' kg di luar pilihan muatan FBD pada profil latihan ini.'
    : held?'HOLD pada percobaan server.':process?.phase==='drying'&&!run?.running?'Pengeringan dihentikan · periksa kondisi parsial.':
      process?phases[process.phase]:source?'Wadah menunggu serah terima':'Belum ada wadah dari HSG.';
  const close=()=>{if(!run?.running)onClose();};
  const actions:SpatialAction[]=[{id:'receive',label:'Terima wadah lot HSG',disabled:blocked||!eligible,run:wet.receive}];
  if(source&&source.origin!=='assessment')actions.push({id:'open-study',label:'Buka meja studi formulasi',
    disabled:paused||run?.running,run:()=>useRd.getState().open('wet-study')});
  if(run&&process){
    const parameters=granulationProfiles.fbd.settings.flatMap((p,i)=>[
      {id:granulationSettingActions[i].less,label:p.label+' −'},{id:granulationSettingActions[i].more,label:p.label+' +'},
    ]);
    const controls=granulationControlPlan(run).filter(x=>x.id!=='gran-reset'&&x.id!=='shake');
    for(const c of [...controls,...parameters]){
      actions.push({id:c.id,label:c.label,disabled:blocked||Boolean(batch?.sample)||!allowsGranulation(run,c.id as MachineCommand),
        run:()=>wet.command(c.id as MachineCommand)});
    }
  }
  const sampleActions:SpatialAction[]=batch?[
    {id:'capture-wet',label:'Ambil alikuot basah simulasi',disabled:blocked||!canCaptureCondition(batch,'wet'),run:()=>wet.captureCondition('wet')},
    {id:'capture-partial',label:'Ambil alikuot parsial simulasi',disabled:blocked||!canCaptureCondition(batch,'partial'),run:()=>wet.captureCondition('partial')},
  ]:[];
  const notes=[
    ...(source?['Lot keluar HSG '+source.lot+' · '+source.kg+' kg nominal']:[]),
    ...(lot?['Wadah FBD '+lot]:[]),
    ...(process&&(run?.sample||batch?.sample)?['Pembacaan kadar air simulasi '+granulationNumber(process.moisture,'%')]:[]),
    ...(batch?.sample?['Sampel akhir FBD lokal '+batch.sample]:[]),
    ...(wet.wetSample?['Alikuot S06 dari server '+wet.wetSample]:[]),
    ...(batch?batch.samples.map(s=>conditionLabels[s.kind]+' '+s.id+' '+granulationNumber(s.reading,'%')):[]),
    ...(batch?['Endpoint pengeringan belum terverifikasi. Belum ada hasil metode uji kadar air yang tervalidasi untuk lot ini.']:[]),
  ];
  if(onPause)actions.push({id:'pause',label:'Jeda',run:onPause});
  if(spatial)return <SceneSpatialPanel id="rd-b01-linked-dryer" title="Transfer lot HSG–FBD" text={[status,...notes].join(' · ')}
    actions={[...actions,...sampleActions]} modal beside holdAnchor onClose={close}/>;
  return <><DryerLens/><Html wrapperClass="b01-overlay-anchor" onOcclude={()=>{}} style={{pointerEvents:'none'}} zIndexRange={[135,130]}>
    <section role="dialog" aria-label="Transfer lot HSG–FBD" data-b01-dryer="" data-stage={process?.phase??'awaiting'} className="b01-dryer">
      <header><h2>Transfer lot HSG–FBD</h2><button disabled={run?.running} onClick={close}>Kembali</button></header>
      <p role="status">{status}</p>
      {batch&&<div className="b02-panel-choice" role="group" aria-label="Tampilan FBD">
        <button aria-pressed={tab==='process'} onClick={()=>setTab('process')}>Proses FBD</button>
        <button aria-pressed={tab==='samples'} onClick={()=>setTab('samples')}>Sampel dan perbandingan</button>
      </div>}
      {tab==='process'||!batch?<div>
      {source&&source.origin!=='assessment'&&<p>Di meja studi, ambil alikuot kerja dan retain dari lot ini untuk menelaah pertanyaan formulasi Anda.</p>}
      <dl>
        <dt>Wadah dari HSG</dt><dd data-b01-source>{source?.lot??'—'}</dd>
        {source&&<><dt>Muatan nominal HSG</dt><dd>{source.kg} kg</dd></>}
        <dt>Lot pada FBD</dt><dd data-b01-parent>{lot??'—'}</dd>
        {process&&<><dt>Muatan nominal FBD</dt><dd>{process.loadKg} kg</dd>
          {granulationProfiles.fbd.settings.map((p,i)=><div className="b01-row" key={p.label}><dt>{p.label}</dt><dd>{granulationNumber(process.settings[i],p.unit)}</dd></div>)}
          <dt>Kadar air simulasi</dt><dd data-b01-moisture>{run?.sample||batch?.sample?granulationNumber(process.moisture,'%'):'—'}</dd></>}
        {batch?.sample&&<><dt>Sampel akhir FBD lokal</dt><dd data-b01-dry-sample>{batch.sample}</dd></>}
        {wet.wetSample&&<><dt>Alikuot basah S06 · server</dt><dd data-b01-wet-sample>{wet.wetSample}</dd></>}
      </dl>
      <div className="b01-dryer-controls">{actions.map(a=><button key={a.id} data-b01-command={a.id} disabled={a.disabled} onClick={a.run}>{a.label}</button>)}</div>
      {run&&!run.guardClosed&&process?.phase==='loaded'&&<p>Interlock troli terbuka · blower terkunci.</p>}
      <details><summary>Asal dan batas data</summary>
        <p>Muatan nominal dicocokkan dengan pilihan simulasi FBD {granulationLoadLimits.min}–{granulationLoadLimits.max} kg per {granulationLoadLimits.step} kg. Berat basah, rendemen aktual dan kapasitas OEM memerlukan data terpisah.</p>
        <p>{source?.origin==='assessment'?'Nomor lot dan alikuot basah berasal dari percobaan Assessment di server. ':''}Serah terima, pengeringan dan sampel kering merupakan observasi lokal sesi ini. Penilaian S05 dan S06 mengikuti rekaman server.</p>
      </details>
      </div>:<section className="b02-comparison" aria-label="Perbandingan kondisi granul">
        <h3>Perbandingan sebelum dan sesudah</h3>
        <p>Lot induk <strong>{lot}</strong></p>
        <p>Ambil kondisi basah sesudah pengisian. Untuk membandingkan pengeringan parsial, hentikan blower setelah pembacaan berubah. Pembongkaran menyimpan kondisi akhir siklus.</p>
        <div className="b01-dryer-controls">{sampleActions.map(a=><button key={a.id} data-b01-command={a.id} disabled={a.disabled} onClick={a.run}>{a.label}</button>)}</div>
        {batch.samples.length?<SampleRows samples={batch.samples}/>:<p>Belum ada kondisi yang diambil.</p>}
        <p data-b02-endpoint="unverified"><strong>Endpoint pengeringan belum terverifikasi.</strong> Belum tersedia hasil metode uji kadar air yang tervalidasi untuk sampel lot ini.</p>
        <small>Persen yang ditampilkan merupakan keluaran model pengeringan FBD. ID dan kondisi tersimpan di sesi lokal.
          {wet.wetSample&&' Pengujian S06 di server memakai alikuot basah '+wet.wetSample+' untuk perbandingan granul dan serbuk.'}</small>
        {wet.archive.length>0&&<details><summary>Kondisi lot sebelumnya</summary>
          {Array.from(new Set(wet.archive.map(s=>s.lot))).map(lot=><div key={lot}><p>Lot {lot}</p><SampleRows samples={wet.archive.filter(s=>s.lot===lot)}/></div>)}
        </details>}
      </section>}
    </section></Html></>;
}
