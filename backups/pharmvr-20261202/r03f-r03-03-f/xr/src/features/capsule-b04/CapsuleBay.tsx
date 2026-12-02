import {brandedMachine, capsuleMachines, rdMachineBrand} from '../rd-machine-branding/labels';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {Box3,Group,Vector3} from 'three';
import Target from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import type {State,Log,Event,Mode} from '../tablet-b03/trial';
import {volumes,requiredExcipient,eligible,summary,faults,type Plan,type Size,type CapsuleCommand,type Phase,type Run} from './experiment';
import {makeCapsuleMachine,poseMachine,capsuleBench,sites,choices,descriptions,type Machine,type Part} from './models';
import './bay.css';
import {ProcessSound} from '../polish-r02/ProcessSound';
const labels:Record<Phase,string>={prepared:'Bahan siap',oriented:'Ring terisi',separated:'Cap dan body terpisah',dosed:'Body terisi',locked:'Kapsul terkunci',inspected:'IPC selesai',collected:'Hasil ditampung'};
const actions={prepared:['orient','Orientasikan cangkang','orient'],oriented:['separate','Pisahkan cap dan body','vac'],separated:['dose','Isi body','meter'],dosed:['lock','Satukan dan kunci','close'],locked:['inspect','Timbang dan ambil IPC','out'],inspected:['collect','Tampung dan simpan','out']} as const;
const modes:Mode[]=['Explorer','Training','Practice','Assessment'];
function defaults():Plan{return {sampling:'systematic-before-grading-v2',formula:'premix',source:'',size:'0',tool:'0',issued:'',excipient:'',componentMg:100,targetMg:250,weighedMg:0,density:.5,tareMg:92,count:24,equivalents:26,ipc:3,tolerance:6,fault:'normal',clean:false,verified:false,note:''};}
function dispose(g:Group){g.traverse(o=>{if('geometry' in o)(o.geometry as {dispose():void}).dispose();});}
type Props={inBay:boolean;state:State|null;mode:Mode;busy:boolean;commit:(e:Event)=>Promise<void>;onMode:(m:Mode)=>void;onSource:()=>void;importLog:(log:Log)=>Promise<void>};
export default function CapsuleBay({inBay,state,mode,busy,commit,onMode,onSource,importLog}:Props){
 const {camera}=useThree(),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform);
 const panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),show=panel==='capsule',spatial=isPresenting||platform==='cardboard';
 const [machine,selectMachine]=useState<Machine>('sa'),[part,setPart]=useState<Part>('shell'),[cut,setCut]=useState(false),[demo,setDemo]=useState(false);
 const [plan,setPlan]=useState<Plan>(defaults),[msg,say]=useState(''),[note,setNote]=useState(''),[correction,setCorrection]=useState<Plan['fault']>('normal'),writing=useRef(false);
 const models=useMemo(()=>({sa:makeCapsuleMachine('sa'),aft:makeCapsuleMachine('aft'),bench:capsuleBench()}),[]),timer=useRef({sa:0,aft:0}),motion=useRef(0);
 const run=state?.capsules.runs.at(-1),active=run&&run.phase!=='collected'?run:undefined;
 const [indexGuard,guard]=useState(false),[indexIdentity,identify]=useState(false),[indexNote,observe]=useState('');
 const indexing=state?.capsules.indexRuns?.at(-1),indexFinished=indexing?.phase==='complete',indexOpen=indexing&&!indexFinished?indexing:undefined;
 const indexAction=async()=>{
  if(!canRunTrial(mode)||!inBay||busy||paused||writing.current||machine!=='aft')return;
  if(!state){say('Buka lot lokal di meja partikel dahulu.');return;}
  writing.current=true;
  try{
   const request:IndexAction=!indexOpen?{act:'setup',guard:indexGuard,identified:indexIdentity}:indexOpen.phase==='hold'?{act:'inspect',run:indexOpen.id,note:indexNote}:{act:'index',run:indexOpen.id,guard:indexGuard};
   await commit({kind:'capsule-index',id:crypto.randomUUID(),request});
   if(request.act==='index'){timer.current.aft=(indexOpen?indexOpen.position+1:0)/1.05;setDemo(false);}
   if(request.act==='setup'){observe('');timer.current.aft=0;setDemo(false);}say('Checkpoint indeks tersimpan.');
  }catch(e){say((e as Error).message);}finally{writing.current=false;}
 };
 const indexLabel=!indexOpen?'Siapkan siklus indeks':indexOpen.phase==='hold'?'Simpan pengamatan':'Majukan satu indeks';
 const sources=state?eligible(state,plan.formula):[];
 const patch=(v:Partial<Plan>)=>setPlan(p=>({...p,...v}));
 useEffect(()=>()=>{dispose(models.sa.root);dispose(models.aft.root);dispose(models.bench);},[models]);
 useFrame((_,dt)=>{if(!paused){const d=Math.min(dt,.1);if(demo)timer.current[machine]+=d;else if(motion.current>0)timer.current.sa+=d;motion.current=Math.max(0,motion.current-d);}
  poseMachine(models.sa,'sa',timer.current.sa,cut&&machine==='sa',run?.phase);poseMachine(models.aft,'aft',timer.current.aft,cut&&machine==='aft',undefined);});
 function enter(id:Machine,p?:Part,move=false){
  if(!inBay||paused||!rdCanInput())return;const [x,z]=sites[id];if(move&&!spatial){camera.position.set(x+.38,1.52,z+1.72);camera.lookAt(x,1.06,z);camera.updateMatrixWorld();}
  if(id!==machine){setCut(false);setDemo(false);say('');}selectMachine(id);setPart(p??'shell');useRd.getState().open('capsule');
 }
 usePilotStation('capsule',inBay&&!busy&&!paused,k=>enter(k,undefined,true));
 function focus(p:Part){setPart(p);if(spatial)return;const obj=models[machine].root.getObjectByName(p);if(!obj)return;
  const box=new Box3().setFromObject(obj);if(box.isEmpty())return;const v=box.getCenter(new Vector3());camera.position.set(v.x+.24,v.y+.19,v.z+.67);camera.lookAt(v);camera.updateMatrixWorld();}
 async function send(req:CapsuleCommand){
  if(!inBay||writing.current||busy||paused||!rdCanInput()||mode==='Explorer'||machine!=='sa')return;
  writing.current=true;try{await commit({kind:'capsule',id:crypto.randomUUID(),request:req});motion.current=1.5;say(req.action==='collect'?'Hasil dan identitas sampel tersimpan.':'Checkpoint tersimpan.');}
  catch(e){say((e as Error).message);}finally{writing.current=false;}
 }
 function operate(){if(!canRunTrial(mode))return;if(active){void send({action:actions[active.phase as keyof typeof actions][0],run:active.id});}else if(state){void send({action:'prepare',plan:{...plan,source:plan.source||sources[0]?.id||''}});}}
 function usePart(id:Machine,p:Part){if(show&&machine===id&&active&&id==='sa'&&mode!=='Explorer'&&p===actions[active.phase as keyof typeof actions][2])operate();else enter(id,p);}
 function number(label:string,key:keyof Plan,step=1){return <label>{label}<input type="number" step={step} value={Number.isFinite(plan[key])?Number(plan[key]):''} onChange={e=>patch({[key]:e.target.valueAsNumber})}/></label>;}
 const [x,z]=sites[machine],step=active?actions[active.phase as keyof typeof actions]:undefined;
 function close(){setDemo(false);useRd.getState().open(null);}
 const [gazePage,setGazePage]=useState(0);
 const nextSource=()=>{const index=sources.findIndex(m=>m.id===(plan.source||sources[0]?.id));patch({source:sources[(index+1)%sources.length]?.id||''});};
 const preset=()=>patch({issued:'SHELL-'+crypto.randomUUID().slice(0,6),excipient:'EX-GAZE'});
 const settings:[string,()=>void][][]=[
 [['Pilih sumber',nextSource],['Formula',()=>patch({formula:plan.formula==='premix'?'granule':'premix',source:''})],['Tandai lot',preset],['Tujuan',()=>enterNote('Tujuan percobaan kapsul',plan.note,note=>patch({note}))]],
 [['Ukuran '+plan.size,()=>patch({size:(['00','0','1','2'] as Size[])[(['00','0','1','2'].indexOf(plan.size)+1)%4]})],['Ring '+plan.tool,()=>patch({tool:(['00','0','1','2'] as Size[])[(['00','0','1','2'].indexOf(plan.tool)+1)%4]})],['Timbang +100',()=>patch({weighedMg:(plan.weighedMg+100)%6100})]],
 [['Timbang +1000',()=>patch({weighedMg:(plan.weighedMg+1000)%6100})],['Identitas',()=>patch({verified:!plan.verified})],['Bersih',()=>patch({clean:!plan.clean})]]
 ];
 const spatialMenu:[string,()=>void][]=[
 ...(machine==='aft'&&mode!=='Explorer'?(state?[['Identitas',()=>identify(!indexIdentity)],['Pelindung',()=>guard(!indexGuard)],['Observasi',()=>enterNote('Pengamatan indeks Anda',indexNote,observe)],[indexLabel,()=>void indexAction()]]:[['Buka lot',onSource]]) as [string,()=>void][]:[]),
 ['Komponen',()=>setPart(choices[machine][(choices[machine].indexOf(part)+1)%choices[machine].length])],['Cutaway',()=>setCut(!cut)],['Gerakan',()=>setDemo(!demo)],['Mode',()=>onMode(modes[(modes.indexOf(mode)+1)%4])],
 ...(!active&&machine==='sa'&&mode!=='Explorer'?(state?[['Set '+(gazePage+1),()=>setGazePage((gazePage+1)%3)],...settings[gazePage],['Siapkan',operate]]:[['Buka lot',onSource]]) as [string,()=>void][]:[]),...(machine==='sa'&&step&&mode!=='Explorer'?[[step[1],operate]] as [string,()=>void][]:[]),...(active&&machine==='sa'&&mode!=='Explorer'&&active.phase==='inspected'?[['Tulis investigasi',()=>enterNote('Temuan dan tindak lanjut Anda',note,setNote)],['Simpan investigasi',()=>void send({action:'investigate',run:active.id,note})]] as [string,()=>void][]:[]),
 ...(active&&machine==='sa'&&mode!=='Explorer'&&(active.phase==='prepared'&&active.plan.tool!==active.plan.size||active.phase==='oriented'&&active.plan.fault==='vakum')?[['Pilih tooling',()=>patch({tool:(['00','0','1','2'] as Size[])[(['00','0','1','2'].indexOf(plan.tool)+1)%4]})],['Kondisi '+correction,()=>setCorrection(faults[(faults.indexOf(correction)+1)%faults.length])],['Alasan koreksi',()=>enterNote('Alasan koreksi Anda',note,setNote)],['Catat koreksi',()=>void send({action:'correct',run:active.id,tool:plan.tool,fault:correction,note})]] as [string,()=>void][]:[]),['Tutup',close]];
 return <>{(['sa','aft'] as const).map(id=><group key={id} position={[sites[id][0],0,sites[id][1]]} name={'B04-'+id}>
 <ProcessSound id={'capsule/'+id} read={()=>({running:inBay&&((show&&demo&&machine===id)||(id==='sa'&&motion.current>0)),paused,fault:inBay&&id==='aft'&&indexOpen?.phase==='hold'})}/>
 <Target id={'b04-'+id} label={brandedMachine(capsuleMachines[id])} canActivate={rdCanInput} onSelect={()=>enter(id)}><primitive object={models[id].root} onClick={(e:{stopPropagation:()=>void;object:import('three').Object3D})=>{e.stopPropagation();let o:import('three').Object3D|null=e.object;
 while(o&&!choices[id].includes(o.name as Part))o=o.parent;usePart(id,(o?.name??'shell') as Part);}}/></Target>
 <CanvasSign text={id==='sa'?'Pengisi Kapsul Semiotomatis':'Pengisi Kapsul Otomatis'} sub={rdMachineBrand+' · '+(id==='sa'?(active?labels[active.phase]:'ring'):'8 stasiun')} position={[0,.61,id==='sa'?.409:.431]} width={.46} height={.083} bg="#22534f"/></group>)}
 <group position={[-25.8,0,-18.7]}><primitive object={models.bench}/><CanvasSign text="Preparasi dan IPC kapsul" sub="Cangkang · tooling · sampel" position={[0,1.28,-.27]} width={.86} height={.117}/></group>
 {spatial&&show&&<group position={[x,1.40,z+.54]}><CanvasSign text={brandedMachine(capsuleMachines[machine])} sub={msg||(!active&&mode!=='Explorer'?plan.size+' / '+plan.tool+' · '+plan.weighedMg+' mg · '+(plan.clean?'bersih':'cek alat'):descriptions[part])} width={1.1} height={.14}/>{spatialMenu.map(([name,act],i)=><Target key={name} id={'b04-gaze-'+i} label={name} onSelect={act}><group position={[(i%3-1)*.26,-.13-Math.floor(i/3)*.09,0]}><mesh><boxGeometry args={[.24,.075,.018]}/><meshBasicMaterial color="#155658"/></mesh><CanvasSign text={name} position={[0,0,.014]} width={.23} height={.068}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
 {inBay&&!spatial&&!paused&&(!panel||show)&&<div className="capsule-ui">{!show?<button className="capsule-entry" onClick={()=>enter('sa',undefined,true)}>Pengembangan kapsul</button>:<section role="dialog" aria-label="Meja pengembangan kapsul">
 <header><div><small>PILOT PLANT 04 · S08</small><h2>{brandedMachine(capsuleMachines[machine])}</h2></div><button aria-label="Tutup kapsul" onClick={close}>×</button></header>
 <div className="cap-grid"><label>Mesin kapsul<select value={machine} onChange={e=>enter(e.target.value as Machine,undefined,true)}><option value="sa">{brandedMachine(capsuleMachines.sa)}</option><option value="aft">{brandedMachine(capsuleMachines.aft)}</option></select></label>
 <label>Mode kapsul<select value={mode} onChange={e=>onMode(e.target.value as Mode)}>{modes.map(m=><option key={m}>{m}</option>)}</select></label></div>
 <div className="cap-actions"><button onClick={()=>setCut(!cut)}>{cut?'Tampilan utuh':'Cutaway'}</button><button onClick={()=>setDemo(!demo)}>{demo?'Jeda mekanisme':'Amati gerakan'}</button><button onClick={()=>enter(machine,part,true)}>Seluruh alat</button><button onClick={()=>{camera.position.set(-24.20,2.32,-16.58);camera.lookAt(-23.68,.94,-19.18);camera.updateMatrixWorld();close();}}>Lihat zona</button></div>
 <label>Fokus bagian<select value={part} onChange={e=>focus(e.target.value as Part)}>{choices[machine].map(p=><option key={p} value={p}>{descriptions[p].split(' · ')[0]}</option>)}</select></label>
 {mode!=='Assessment'&&<p>{descriptions[part]}</p>}
 {machine==='aft'?<>{mode!=='Assessment'&&<p>Delapan posisi indeks. Amati segmen cangkang, tamping, penutupan dan ejeksi. Siklus lokal memodelkan lintasan mekanik.</p>}{mode!=='Explorer'&&(state?<><p>{indexing?indexing.id+' · posisi '+indexing.position+'/8':'Lot sumber '+state.study.lot}</p><label><input type="checkbox" checked={indexIdentity} onChange={e=>identify(e.target.checked)}/> Identitas lot diperiksa</label><label><input type="checkbox" checked={indexGuard} onChange={e=>guard(e.target.checked)}/> Pelindung tertutup</label>{indexOpen?.phase==='hold'&&<label>Pengamatan indeks<input value={indexNote} onChange={e=>observe(e.target.value)}/></label>}<button onClick={()=>void indexAction()}>{indexLabel}</button>{indexFinished&&<p>{indexing.observation} · selesai</p>}</>:<button onClick={onSource}>Buka lot di meja partikel</button>)}</>:
 mode==='Explorer'?<p>Gerakkan mesin atau buka cutaway untuk mengikuti ring serta pasangan cap dan body. Pilih Training atau Practice untuk membuka trial.</p>:
 !state?<><button onClick={onSource}>Buka lot di meja partikel</button><label>Lanjutkan jurnal lokal dari berkas JSON<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];if(f)try{if(f.size>2000000)throw Error('Berkas terlalu besar.');await importLog(JSON.parse(await f.text()));say('Jurnal lot dimuat.');}catch(err){say((err as Error).message);}}}/></label></>:
 <><p className="lot">{state.study.lot} · {state.study.route}</p>
 {mode==='Training'&&<p>{active?'Perhatikan kondisi cangkang dan bahan pada checkpoint berikutnya.':'Tentukan target isi bersih, cek volume terhadap densitas, lalu hitung pengisi yang harus ditimbang.'}</p>}
 {!active?<><div className="cap-grid"><label>Formula trial<select value={plan.formula} onChange={e=>patch({formula:e.target.value as Plan['formula'],source:''})}><option value="premix">Premiks langsung</option><option value="granule">Granul kering</option></select></label>
 <label>Wadah sumber<select value={plan.source||sources[0]?.id||''} onChange={e=>patch({source:e.target.value})}>{sources.map(m=><option value={m.id} key={m.id}>{m.id} · {m.condition} · {m.remaining} g</option>)}</select></label>
 {(['size','tool'] as const).map(k=><label key={k}>{k==='size'?'Ukuran cangkang':'Tooling ring'}<select value={plan[k]} onChange={e=>patch({[k]:e.target.value as Size})}>{['00','0','1','2'].map(s=><option key={s}>{s}</option>)}</select></label>)}
 {number('Cangkang masuk (unit)','count')}{number('Ekuivalen isi yang disiapkan','equivalents')}{number('Bahan lot sumber (mg/unit)','componentMg')}{number('Target isi bersih (mg/unit)','targetMg')}{number('Densitas trial (g/mL)','density',.01)}{number('Tara cangkang rerata (mg)','tareMg')}{number('Pengisi ditimbang (mg total)','weighedMg')}{number('Sampel IPC (unit)','ipc')}{number('Batas investigasi trial (%)','tolerance',.1)}
 <label>Kondisi percobaan<select value={plan.fault} onChange={e=>patch({fault:e.target.value as Plan['fault']})}>{faults.map(f=><option key={f}>{f}</option>)}</select></label></div>
 <p>Volume body {volumes[plan.size]} mL. Massa alikuot dihitung dari bahan lot sumber. Kadar API memerlukan data kadar tersendiri. {mode==='Training'?'Hitungan pengisi trial '+requiredExcipient(plan)+' mg.':''}</p>
 <div className="cap-grid"><label>Alikuot cangkang<input value={plan.issued} onChange={e=>patch({issued:e.target.value})}/></label><label>Lot pengisi<input value={plan.excipient} onChange={e=>patch({excipient:e.target.value})}/></label></div>
 <label>Tujuan trial<input value={plan.note} onChange={e=>patch({note:e.target.value})}/></label>
 <label><input type="checkbox" checked={plan.verified} onChange={e=>patch({verified:e.target.checked})}/> Identitas bahan dan cangkang diperiksa</label>
 <label><input type="checkbox" checked={plan.clean} onChange={e=>patch({clean:e.target.checked})}/> Alat bersih dan bebas sisa produk</label>
 <button disabled={busy} onClick={operate}>Timbang dan siapkan trial</button></>:
 <><h3>{labels[active.phase]}</h3><p>{active.id} · cangkang {active.plan.size} · ring {active.plan.tool} · {active.plan.count} unit · {active.plan.fault}</p>
 <button disabled={busy} onClick={operate}>{step![1]}</button>
 {active.phase==='inspected'&&<><label>Investigasi dan tindak lanjut<input value={note} onChange={e=>setNote(e.target.value)}/></label><button onClick={()=>void send({action:'investigate',run:active.id,note})}>Simpan investigasi</button></>}{['prepared','oriented','separated'].includes(active.phase)&&<details><summary>Koreksi trial</summary><label>Tooling setelah koreksi<select value={plan.tool} onChange={e=>patch({tool:e.target.value as Size})}>{(['00','0','1','2'] as const).map(n=><option key={n}>{n}</option>)}</select></label><label>Kondisi setelah koreksi<select value={correction} onChange={e=>setCorrection(e.target.value as Plan['fault'])}>{faults.map(f=><option key={f}>{f}</option>)}</select></label>
 <label>Alasan koreksi<input value={note} onChange={e=>setNote(e.target.value)}/></label><button onClick={()=>void send({action:'correct',run:active.id,note,tool:plan.tool,fault:correction})}>Catat koreksi</button></details>}</>}
 </>}
 <output aria-live="polite">{msg}</output>
 {state?.capsules.runs.slice().reverse().map(r=><RecordView key={r.id} r={r}/>)}<small>Simulasi lokal · skor resmi OFF</small></section>}</div>}</Html></>;
}
function RecordView({r}:{r:Run}){
 const s=summary(r);return <details open={r.phase==='collected'}><summary>{r.id} · {labels[r.phase]}</summary><p>{r.source} → {r.id} · {r.plan.issued} / {r.plan.excipient}</p>
 <p>Bahan sumber {r.sourceMg} mg + pengisi {r.excipientMg} mg = {s.feedMg} mg. Sisa tersedia {s.unusedMg} mg · tertahan {s.holdMg} mg · kehilangan {s.lossMg} mg.</p>
 {['inspected','collected'].includes(r.phase)&&<><p>Baik {s.good} · reject {s.reject} · IPC {s.ipc} (temuan {s.ipcNonconforming}) · cangkang masuk {s.incoming}.</p><p>Cangkang masuk {s.shellInMg} mg · baik {s.shellGoodMg} mg · reject {s.shellRejectMg} mg · IPC {s.shellIpcMg} mg.</p><p>Isi bersih baik {s.netGoodMg} mg · reject {s.netRejectMg} mg · IPC {s.netIpcMg} mg.</p>
 <table><caption>IPC simulasi (mg per unit)</caption><thead><tr><th>Unit</th><th>Cangkang</th><th>Isi</th><th>Utuh</th></tr></thead><tbody>{s.ipcUnits.map(u=><tr key={u.id}><td>{u.id.split('/').at(-1)}</td><td>{u.tareMg}</td><td>{u.netMg}</td><td>{u.grossMg}</td></tr>)}</tbody></table></>}
 {r.units.some(u=>u.reason)&&<p>Temuan · {[...new Set(r.units.filter(u=>u.reason).map(u=>u.reason))].join(' / ')}</p>}{r.phase==='collected'&&<button onClick={()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({...s,notes:r.notes,units:r.units},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=r.id.replaceAll('/','-')+'-IPC.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),8000);}}>Unduh catatan sampel</button>}{r.testSample&&<p>Sampel {r.testSample} · tersedia untuk pengujian lanjutan.</p>}{r.notes.map((n,i)=><p key={i}>{n}</p>)}</details>;
}

import {usePilotStation} from '../particle-b02/pilotStations';
import {enterNote} from '../particle-b02/spatialNotes';
import {canRunTrial} from '../particle-b02/spatialNotes';
import type {IndexAction} from './experiment';
