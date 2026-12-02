import {useMemo,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame} from '@react-three/fiber';
import {PerspectiveCamera} from 'three';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {bayFixtures} from '../rd-complex-r01/wetBayPlan';
import {useWetBayOptional} from './WetBayContext';
import './wet-bay.css';

function BenchLens(){
  const lens=useMemo(()=>new PerspectiveCamera(44,1,.03,90),[]);
  const {x,z}=bayFixtures.sample;
  useFrame(({gl,scene,size,camera})=>{
    if(gl.xr.isPresenting){gl.render(scene,camera);return;}
    lens.aspect=size.width/Math.max(1,size.height);
    const portrait=lens.aspect<1;
    lens.position.set(x-.18,1.65,z+(portrait?1.9:1.32));
    lens.lookAt(x,1.01,z);
    lens.updateProjectionMatrix();
    if(portrait)lens.projectionMatrix.elements[9]=-.48;
    else lens.projectionMatrix.elements[8]=.32;
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();lens.updateMatrixWorld();
    gl.render(scene,lens);
  },1);
  return null;
}
const prompts=['Apa perbedaan yang ingin saya periksa pada alikuot kerja dan pembanding simpan?',
  'Pengamatan apa yang akan membantu memilih percobaan formulasi berikutnya?'];
export default function WetStudyDesk({paused,spatial,onClose,onPause}:{
  paused:boolean;spatial:boolean;onClose:()=>void;onPause?:()=>void;
}){
  const wet=useWetBayOptional();
  const [question,setQuestion]=useState(wet?.plannedQuestion??''),[note,setNote]=useState('');
  useLobbyDialogFocus(!paused&&!spatial,'[data-b01-study]');
  if(!wet)return null;
  const {source,study}=wet, enabled=Boolean(source&&source.origin!=='assessment'&&!paused);
  const done=Boolean(study?.work?.tray&&study?.retain?.tray);
  const actions:SpatialAction[]=[];
  if(spatial&&!study){
    if(!source)prompts.forEach((q,i)=>actions.push({id:'question-'+i,label:q,disabled:paused,run:()=>wet.planQuestion(q)}));
    else if(wet.plannedQuestion)actions.push({id:'apply-question',label:'Terapkan pertanyaan ke lot',disabled:!enabled,run:()=>wet.recordQuestion(wet.plannedQuestion)});
    else prompts.forEach((q,i)=>actions.push({id:'question-'+i,label:q,disabled:!enabled,run:()=>wet.recordQuestion(q)}));
  }
  for(const role of ['work','retain'] as const){
    const name=role==='work'?'kerja':'retain';
    actions.push({id:'take-'+role,label:'Ambil alikuot '+name,disabled:!enabled||!study||Boolean(study[role]),run:()=>wet.takeAliquot(role)},
      {id:'place-'+role,label:'Tempatkan di tray '+name,disabled:!enabled||!study?.[role]||Boolean(study[role]?.tray),run:()=>wet.placeAliquot(role)});
  }
  if(onPause)actions.push({id:'pause',label:'Jeda',run:onPause});
  if(spatial&&done&&!study?.note)actions.push({id:'note',label:'Catat hasil pencocokan ID dan tray',
    run:()=>wet.recordNote('Saya telah mencocokkan identitas alikuot kerja dan retain serta posisi keduanya pada tray.')});
  if(spatial)return <SceneSpatialPanel id="b01-study-desk" title="Meja studi formulasi"
    text={[source?.lot??'Rencanakan pertanyaan studi sebelum membuat lot HSG.',study?.question??wet.plannedQuestion,study?.work?.id,study?.retain?.id,study?.note].filter(Boolean).join(' · ')}
    actions={actions} modal beside holdAnchor onClose={onClose}/>;
  return <><BenchLens/><Html wrapperClass="b01-overlay-anchor" onOcclude={()=>{}} style={{pointerEvents:'none'}} zIndexRange={[135,130]}>
    <section role="dialog" aria-label="Meja studi formulasi" data-b01-study="" className="b01-dryer">
      <header><h2>Meja studi formulasi</h2><button onClick={onClose}>Kembali</button></header>
      {source?<p>Lot induk <strong data-b01-study-parent>{source.lot}</strong> · muatan nominal {source.kg} kg</p>:
        <p>Mulai dengan pertanyaan penelitian. Siapkan percobaan HSG di Training atau Practice, lalu bawa lot granul ke meja ini.</p>}
      {source&&<p data-b02-bench-material>Granul basah hasil HSG. Pengambilan alikuot di meja mendokumentasikan kondisi sebelum pengeringan.</p>}
      {!study&&<><label>Pertanyaan pengembangan<textarea value={question} maxLength={240} onChange={e=>setQuestion(e.target.value)} /></label>
        {source?<button disabled={!enabled||!question.trim()} onClick={()=>wet.recordQuestion(question)}>Mulai studi lot</button>:
          <button disabled={paused||!question.trim()} onClick={()=>wet.planQuestion(question)}>Simpan rencana studi</button>}
        {wet.plannedQuestion&&<p data-b01-planned><strong>Rencana sesi</strong> {wet.plannedQuestion}</p>}</>}
      {study&&<><p><strong>Pertanyaan</strong> {study.question}</p>
        <p>Gunakan alikuot kerja untuk studi lanjutan. Simpan pasangannya sebagai retain dari lot yang sama.</p>
        <dl>{(['work','retain'] as const).map(role=><div className="b01-row" key={role}><dt>{role==='work'?'Kerja':'Retain'}</dt>
          <dd data-b01-vial={role} data-tray={study[role]?.tray??''}>{study[role]?.id??'Belum diambil'}{study[role]?.tray&&' · di tray'}</dd></div>)}</dl>
        <div className="b01-dryer-controls">{actions.map(a=><button key={a.id} disabled={a.disabled} data-b01-study-action={a.id} onClick={a.run}>{a.label}</button>)}</div>
        {done&&<><label>Catatan observasi<textarea value={note} maxLength={360} onChange={e=>setNote(e.target.value)}/></label>
          <button disabled={paused||!note.trim()} onClick={()=>{wet.recordNote(note);setNote('');}}>Simpan catatan studi</button></>}
        {study.note&&<p data-b01-study-note><strong>Catatan formulator</strong> {study.note}</p>}
      </>}
      {wet.studies.length>1&&<details><summary>Studi lain pada sesi ini</summary>
        {wet.studies.filter(s=>s.lot!==source?.lot).map(s=><p key={s.lot}><strong>{s.lot}</strong> · {s.kg} kg<br/>{s.question}<br/>{s.note}</p>)}</details>}
      <p className="b01-source-note">Sampel dan catatan latihan tersimpan selama halaman ini terbuka. Hasil pengukuran memerlukan pengujian tersendiri.</p>
    </section></Html></>;
}
