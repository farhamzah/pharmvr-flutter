import {brandedMachine, particleMachines, rdMachineBrand} from '../rd-machine-branding/labels';
import {InstrumentFace} from './InstrumentFace';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {Box3,Vector3,type Object3D} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {useAppStore} from '../../stores/useAppStore';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import type {State,Mode} from '../tablet-b03/trial';
import {configurations,eligible,findings,standard,purposes,version,type Method,type Action,type Plan,type Settings,type Run} from './study';
import {machine,workstation,sites,labels,type Part} from './models';
import './bay.css';
const methods:Method[]=['wurster','spray'],modes:Mode[]=['Explorer','Training','Practice','Assessment'];
const description={wurster:'Inti naik melalui partition di atas nozzle bawah, lalu turun di luar tabung. Setiap lintasan dapat menambah lapisan. Top spray menempatkan nozzle di atas bed.',spray:'Umpan air membentuk droplet, kehilangan air di chamber, lalu partikel dipisahkan di cyclone. Struktur core–shell dan sifat pelepasan memerlukan bukti tersendiri.'};
const blank=(method:Method):Plan=>({method,config:configurations[method],lot:'',raw:'',fluid:'',objective:'',coreG:method==='wurster'?1000:0,feedG:method==='wurster'?200:1000,solidsPct:20,density:.55,b02:'',qualified:false,clean:false});
const fmt=(mg:number)=>(mg/1000).toLocaleString('id-ID',{maximumFractionDigits:3});
type Props={state:State|null;mode:Mode;busy:boolean;dispatch:(action:Action)=>Promise<void>;onMode:(mode:Mode)=>void};
function Journal({run:r}:{run:Run}){
 const comp=r.passes.length===2?comparison(r.passes[0].settings,r.passes[1].settings):null;
 return <div className="s11-results">{comp&&<p>Rancangan pembanding: {comp.design}{comp.factors.length?' · '+comp.factors.join(', '):''}. {comp.factors.length>1?'Perubahan bersama tidak memisahkan pengaruh masing-masing faktor.':''}</p>}{r.passes.map((v,j)=>{const b=v.result;return <details key={j} open><summary>Alikuot {j?'B':'A'} · {r.phase==='running'&&j===r.passes.length-1?'proses berjalan':'hasil simulasi'}</summary>
 <p>{b.observations.map(k=>findings[k][0]).join(' · ')||'Sirkulasi dan pengumpulan sesuai kondisi pembanding.'}</p>
 <p>Umpan cair simulasi {b.feedKgH.toFixed(2)} kg/jam · durasi model {b.minutes.toFixed(1)} menit · air menguap {b.evapKgH.toFixed(2)} kg/jam.</p><dl>{Object.entries({'Inti kering':b.coreDry,'Padatan cairan':b.appliedSolids,'Air masuk total':b.waterIn,'Padatan hasil':b.productDry,'Air dalam hasil':b.productWater,'Deposit pada alat':b.deposit,'Residu jalur':b.residue,'Kehilangan padatan':b.loss,'Penguapan air':b.evap}).map(([k,x])=><div key={k}><dt>{k}</dt><dd>{fmt(x)} g</dd></div>)}</dl>
 <p>Rendemen basis kering {b.yieldPct.toFixed(1)}% · air hasil {b.moisturePct.toFixed(2)}% b/b · {b.sizeBand}.</p>
 {b.coatEfficiency!==null&&<p>Padatan melekat {fmt(b.depositedCoat)} g · efisiensi salut {b.coatEfficiency.toFixed(1)}% · kenaikan massa inti kering {(100*b.depositedCoat/b.coreDry).toFixed(2)}%.</p>}
 {v.hypothesis&&<p>{v.hypothesis} · {v.correction}</p>}</details>})}<p>Efisiensi enkapsulasi belum dapat dihitung. Data kandungan total dan fraksi bebas belum tersedia.</p></div>;
}
export default function EngineeringBay({state,mode,busy,dispatch,onMode}:Props){
 const {camera,gl}=useThree(),platform=useAppStore(s=>s.platform),spatial=useXR().isPresenting||platform==='cardboard';
 const panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),shown=panel==='engineering';
 const [m,setMethod]=useState<Method>('wurster'),[plan,setPlan]=useState(()=>blank('wurster')),[sel,select]=useState<Part>('vessel');
 const [cut,section]=useState(false),[demo,play]=useState(false),[checked,check]=useState(false),[settings,adjust]=useState<Settings>({...standard});
 const [hyp,explain]=useState(''),[corr,correct]=useState(''),[reflection,reflect]=useState(''),[dest,purpose]=useState(purposes[0]),[qty,weigh]=useState(5),[msg,say]=useState(''),[newTrial,newForm]=useState(false);
 const models=useMemo(()=>({wurster:machine('wurster'),spray:machine('spray'),desk:workstation()}),[]);
 const clock=useRef(0),lock=useRef(false),draw=useRef(''),all=state?.engineering.runs||[];
 const current=all.filter(x=>x.plan.method===m).at(-1),r=newTrial&&current?.phase==='closed'?undefined:current;
 const materials=state?eligible(state):[];
 useEffect(()=>()=>{for(const item of [models.wurster.root,models.spray.root,models.desk])item.traverse(o=>{if('geometry'in o)(o.geometry as {dispose:()=>void}).dispose();});models.wurster.flow.material.dispose();models.spray.flow.material.dispose();},[models]);
 useFrame((_,dt)=>{const anim=shown&&!paused&&(demo||r?.phase==='running');if(anim)clock.current+=Math.min(.09,dt);
 const key=[m,shown,cut,anim].join('/');if(anim||draw.current!==key){for(const k of methods)models[k].animate(clock.current,shown&&m===k&&cut,anim);draw.current=key;}});
 function overview(k:Method){if(spatial)return;const [x,z]=sites[k];camera.position.set(x+(k==='spray'?-1.90:1.64),1.59,z+1.29);camera.lookAt(x+(k==='spray'?.03:.22),1.06,z);camera.updateMatrixWorld();}
 function open(k:Method){if(paused||!rdCanInput())return;if(k!==m){setPlan(blank(k));select('vessel');adjust({...standard});check(false);say('');explain('');correct('');reflect('');newForm(false);}
 setMethod(k);overview(k);useRd.getState().open('engineering');}
 usePilotStation('engineering',!paused&&!busy,k=>open(k));
 function focus(part:Part){select(part);if(spatial)return;const obj=models[m].root.getObjectByName(part);if(!obj)return;
 const point=new Box3().setFromObject(obj).getCenter(new Vector3());camera.position.set(point.x+.20,point.y+.16,point.z+1.28);camera.lookAt(point.x+.20,point.y,point.z);camera.updateMatrixWorld();}
 async function send(a:Action){if(lock.current||busy||paused||mode==='Explorer')return;lock.current=true;try{await dispatch(a);say('Checkpoint tersimpan.');if(a.act==='weigh'){newForm(false);check(false);}}catch(e){say((e as Error).message);}finally{lock.current=false;}}
 function step(){if(!r)return void send({act:'weigh',plan});if(r.phase==='weighed')return void send({act:'prepare',id:r.id,checked});
 if(r.phase==='ready'||(r.phase==='review'&&r.passes.length===1))return void send({act:'operate',id:r.id,settings,hypothesis:hyp,correction:corr});
 if(r.phase==='running')return void send({act:'collect',id:r.id});if(r.phase==='review')return void send({act:'close',id:r.id,reflection});}
 const next=!r?'Timbang dua alikuot':r.phase==='weighed'?'Siapkan alat':r.phase==='ready'?'Jalankan alikuot A':r.phase==='running'?'Tampung hasil':r.phase==='review'&&r.passes.length<2?'Jalankan alikuot B':'Simpan perbandingan';
 const controls=r?.phase==='ready'||r?.phase==='review'&&r.passes.length===1;
 const partNow:Part=r?.phase==='running'?'out':controls?'panel':'feed';
 const buttons:[string,()=>void][]=[['Komponen',()=>focus((Object.keys(labels[m]) as Part[])[(Object.keys(labels[m]).indexOf(sel)+1)%7])],['Potongan',()=>section(!cut)],['Gerakan',()=>play(!demo)],['Metode',()=>open(m==='spray'?'wurster':'spray')],['Mode',()=>onMode(modes[(modes.indexOf(mode)+1)%4])]];
 if(mode!=='Explorer'){
 if(!r)buttons.push(['Identitas trial',()=>{const serial=crypto.randomUUID().slice(0,6);setPlan({...blank(m),lot:'S11-'+serial,raw:'PL-'+serial,fluid:'AQ-'+serial,objective:plan.objective});}],['Tujuan',()=>enterNote('Tujuan Anda',plan.objective,objective=>setPlan(p=>({...p,objective})))],['Cek kelayakan',()=>setPlan({...plan,qualified:!plan.qualified,clean:!plan.clean})]);
 if(r?.phase==='weighed')buttons.push(['Cek alat',()=>check(!checked)]);
 if(controls){for(const k of ['air','atom','feed'] as const)buttons.push([k+' '+settings[k],()=>{const vals=['rendah','sedang','tinggi'] as const;adjust({...settings,[k]:vals[(vals.indexOf(settings[k])+1)%3]});}]);buttons.push(['Periksa nozzle',()=>adjust({...settings,clean:!settings.clean})]);if(r?.passes.length)buttons.push(['Tulis dugaan',()=>enterNote('Dugaan Anda',hyp,explain)],['Tulis perubahan',()=>enterNote('Perubahan yang Anda pilih',corr,correct)]);}
 if(r?.phase==='review'&&r.passes.length===2)buttons.push(['Tulis refleksi',()=>enterNote('Refleksi perbandingan Anda',reflection,reflect)]);
 if(r?.phase!=='closed')buttons.push([next,step]);}
 buttons.push(['Tutup',()=>useRd.getState().open(null)]);
 function download(){const file=new Blob([JSON.stringify({profile:version,official:false,runs:all},null,2)],{type:'application/json'}),url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='S11-jurnal-lokal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const pfield=<K extends keyof Plan>(k:K,v:Plan[K])=>setPlan({...plan,[k]:v});
 return <>{methods.map(k=><group key={k} position={[sites[k][0],0,sites[k][1]]}><Target id={'s11-'+k} label={brandedMachine(particleMachines[k])} canActivate={rdCanInput} onSelect={()=>open(k)}>
 <primitive object={models[k].root} onClick={(e:{object:Object3D;nativeEvent:MouseEvent;stopPropagation:()=>void})=>{e.stopPropagation();if(e.nativeEvent.target!==gl.domElement)return;if(m!==k||!shown){open(k);return;}let obj:Object3D|null=e.object;while(obj&&!Object.hasOwn(labels[k],obj.name))obj=obj.parent;if(obj){const key=obj.name as Part;if(key===sel&&key===partNow&&r&&r.phase!=='closed')step();else focus(key);}}}/></Target>
 <InstrumentFace method={k}/><CanvasSign text={k==='wurster'?'Penyalut Partikel':'Pengering Semprot'} sub={rdMachineBrand} width={.269} height={.070}
 position={k==='wurster'?[.455,1.69,.118]:[.962,1.236,-.024]} bg="#d5d4ce" fg="#292c36"/></group>)}
 <group position={[sites.desk[0],0,sites.desk[1]]}><primitive object={models.desk}/><CanvasSign text="Preparasi dan alikuot" sub="Identitas bahan · Timbang · Retain" position={[0,1.19,-.13]} width={.68} height={.10}/></group>
 {spatial&&shown&&<group position={[sites[m][0],1.5,sites[m][1]+.82]}><CanvasSign text={brandedMachine(particleMachines[m])} sub={msg||labels[m][sel]} width={1.05} height={.13}/>{buttons.map(([s,fn],j)=><Target key={j} id={'s11-xr-'+j} label={s} onSelect={fn}><group position={[(j%3-1)*.28,-.12-.08*Math.floor(j/3),0]}><mesh><boxGeometry args={[.27,.073,.012]}/><meshBasicMaterial color="#18514f"/></mesh><CanvasSign text={s} width={.26} height={.065} position={[0,0,.011]}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,pointerEvents:'none'}}>{!spatial&&!paused&&(!panel||shown)&&<div className="coat-ui s11-ui" onClick={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}>
 {!shown?<button className="coat-open" onClick={()=>open(m)}>Rekayasa partikel</button>:<section role="dialog" aria-label="Rekayasa partikel">
 <header><div><small>PILOT PLANT 04 · S11</small><h2>{brandedMachine(particleMachines[m])}</h2></div><button aria-label="Tutup rekayasa partikel" onClick={()=>{play(false);useRd.getState().open(null);}}>×</button></header>
 <div className="grid"><label>Alat<select value={m} onChange={e=>open(e.target.value as Method)}>{methods.map(k=><option key={k} value={k}>{brandedMachine(particleMachines[k])}</option>)}</select></label><label>Mode<select value={mode} onChange={e=>onMode(e.target.value as Mode)}>{modes.map(k=><option key={k}>{k}</option>)}</select></label></div>
 <div className="tools"><button onClick={()=>section(!cut)}>{cut?'Tampilan utuh':'Cutaway'}</button><button onClick={()=>play(!demo)}>{demo?'Jeda animasi':'Amati gerakan'}</button><button onClick={()=>overview(m)}>Seluruh alat</button><button onClick={()=>{camera.position.set(-11.17,2.02,-23.04);camera.lookAt(-16.7,1.06,-25.15);useRd.getState().open(null);}}>Lihat zona</button></div>
 <label>Fokus komponen<select value={sel} onChange={e=>focus(e.target.value as Part)}>{Object.entries(labels[m]).map(([k,name])=><option key={k} value={k}>{name}</option>)}</select></label>
 {mode!=='Assessment'&&<p>{description[m]}</p>}
 {mode==='Training'&&<details><summary>Panduan percobaan</summary><p>Telusuri komponen dalam potongan mesin. Identifikasi dan timbang dua alikuot setara. Jalankan A, amati hasil, ubah satu kondisi untuk B dan jelaskan perbedaannya.</p></details>}
 {mode!=='Explorer'&&<>
 {!r?<><label>Sumber bahan<select value={plan.b02} onChange={e=>setPlan({...plan,b02:e.target.value,raw:e.target.value})}><option value="">Trial independen · bahan plasebo</option>{m==='wurster'&&materials.map(x=><option key={x.id} value={x.id}>{x.id} · {x.remaining} g</option>)}</select></label>
 {([['lot','Identitas trial'],['raw',m==='wurster'?'Lot inti granul':'Lot padatan pembawa'],['fluid','Lot fase berbasis air'],['objective','Tujuan trial']] as const).map(([k,title])=><label key={k}>{title}<input value={plan[k]} readOnly={k==='raw'&&!!plan.b02} onChange={e=>pfield(k,e.target.value)}/></label>)}
 <label>Konfigurasi<select value={plan.config} onChange={e=>pfield('config',e.target.value)}><option>{configurations[m]}</option><option>{m==='wurster'?'Top spray':'Insert Wurster'}</option></select></label>
 <div className="grid">{m==='wurster'&&<><label>Massa inti total (g)<input type="number" value={plan.coreG} onChange={e=>pfield('coreG',+e.target.value)}/></label><label>Densitas curah (g/mL)<input type="number" step=".01" value={plan.density} onChange={e=>pfield('density',+e.target.value)}/></label></>}
 <label>Fase cair total (g)<input type="number" value={plan.feedG} onChange={e=>pfield('feedG',+e.target.value)}/></label><label>Padatan fase (%)<input type="number" value={plan.solidsPct} onChange={e=>pfield('solidsPct',+e.target.value)}/></label></div>
 <p>Dua alikuot A/B masing-masing {plan.feedG/2} g fase cair{m==='wurster'?' dan '+plan.coreG/2+' g inti':''}.</p>
 <label><input type="checkbox" checked={plan.qualified} onChange={e=>pfield('qualified',e.target.checked)}/> Identitas dan kesesuaian formula diperiksa</label><label><input type="checkbox" checked={plan.clean} onChange={e=>pfield('clean',e.target.checked)}/> Status kebersihan dan pengendalian debu diperiksa</label></>:
 <><h3>{r.id} · {r.plan.method==='wurster'?'Granul bersalut':'Mikropartikel matriks model'}</h3>
 {r.phase==='weighed'&&<label><input type="checkbox" checked={checked} onChange={e=>check(e.target.checked)}/> Jalur udara, filter dan wadah hasil siap</label>}
 {controls&&<><div className="grid">{([['air','Udara pengering'],['atom','Atomisasi'],['feed','Laju fase cair']] as const).map(([k,title])=><label key={k}>{title}<select value={settings[k]} onChange={e=>adjust({...settings,[k]:e.target.value})}>{['rendah','sedang','tinggi'].map(v=><option key={v}>{v}</option>)}</select></label>)}</div>
 <label><input type="checkbox" checked={settings.clean} onChange={e=>adjust({...settings,clean:e.target.checked})}/> Jalur nozzle bersih</label>
 {r.passes.length>0&&<><label>Dugaan penyebab<input value={hyp} onChange={e=>explain(e.target.value)}/></label><label>Perubahan untuk alikuot B<input value={corr} onChange={e=>correct(e.target.value)}/></label></>}</>}
 {r.phase==='review'&&r.passes.length===2&&<label>Refleksi perbandingan<input value={reflection} onChange={e=>reflect(e.target.value)}/></label>}
 {r.phase==='closed'&&<><p>{r.reflection}</p><div className="grid"><label>Tujuan sampel<select value={dest} onChange={e=>purpose(e.target.value)}>{purposes.map(v=><option key={v}>{v}</option>)}</select></label><label>Massa sampel (g)<input type="number" step=".001" value={qty} onChange={e=>weigh(+e.target.value)}/></label></div><button onClick={()=>void send({act:'sample',id:r.id,purpose:dest,mg:Math.round(qty*1000)})}>Alokasikan sampel B</button>{r.samples.map(x=><p key={x.id}>{x.id} · {fmt(x.mg)} g · {x.purpose} · dialokasikan</p>)}
 <button onClick={()=>{newForm(true);setPlan(blank(m));check(false);explain('');correct('');reflect('');}}>Mulai trial baru</button></>}</>}
 {(!r||r.phase!=='closed')&&<button disabled={busy} onClick={step}>{next}</button>}
 {r&&r.passes.length>0&&<><Journal run={r}/>{mode==='Training'&&r.passes.at(-1)!.result.observations.map(k=><p key={k}>{findings[k][1]}</p>)}</>}
 {!!all.length&&<button onClick={download}>Unduh jurnal S11</button>}</>}
 <output aria-live="polite">{msg}</output><small>{version} · simulasi pendidikan lokal</small></section>}</div>}</Html></>;
}

import {usePilotStation} from '../particle-b02/pilotStations';
import {enterNote} from '../particle-b02/spatialNotes';
import {comparison} from './study';
