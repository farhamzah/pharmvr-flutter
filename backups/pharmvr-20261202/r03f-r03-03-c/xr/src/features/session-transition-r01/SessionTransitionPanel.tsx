import {useEffect,useRef,useState} from 'react';
import {canReplaceCurrent,canResumeCurrent,knownSceneTitle,type TransitionPrompt} from './sessionTransition';

type Props={confirmState?:{value:boolean;set:(v:boolean)=>void};prompt:TransitionPrompt;busy:boolean;error:string;onInspect:()=>void;onResume:()=>void;onConfirm:()=>void;onBack:()=>void};
const button={minHeight:46,border:'1px solid #75b9c8',borderRadius:10,padding:'11px 16px',background:'#174a60',color:'#f2fbff',font:'600 15px system-ui',cursor:'pointer'};
export function SessionTransitionPanel({prompt,busy,error,onInspect,onResume,onConfirm,onBack,confirmState}:Props){
 const [localConfirming,setLocalConfirming]=useState(false),clicked=useRef(false);
 const confirming=confirmState?.value??localConfirming,setConfirming=confirmState?.set??setLocalConfirming;
 useEffect(()=>{setConfirming(false);clicked.current=false;},[prompt]);
 const current=prompt.session,target=knownSceneTitle(prompt.binding.target),replace=canReplaceCurrent(prompt.binding.target,current)&&!prompt.uncertain;
 const confirm=()=>{if(busy||clicked.current||!replace)return;clicked.current=true;onConfirm();};
 return <main style={{minHeight:'100dvh',display:'grid',placeItems:'center',padding:20,boxSizing:'border-box',background:'linear-gradient(135deg,#081522,#123548)',color:'#edf8ff',fontFamily:'system-ui,sans-serif'}}>
  <section role="dialog" aria-modal="true" aria-label="Pilihan sesi aktif" style={{width:'min(540px,100%)',boxSizing:'border-box',padding:26,border:'1px solid #477e94',borderRadius:18,background:'#102a3d',boxShadow:'0 16px 64px #0004'}}>
   <small style={{color:'#8bd3dd',letterSpacing:'.1em'}}>PHARMVR / SESI BELAJAR</small>
   <h1 style={{fontSize:26,margin:'12px 0'}}>{prompt.uncertain?'Status pembukaan sesi belum pasti':'Masih ada sesi aktif'}</h1>
   <p style={{lineHeight:1.6}}>{prompt.reason}</p>
   {current&&<div style={{padding:16,border:'1px solid #467287',borderRadius:12,background:'#17394d',lineHeight:1.7}}>
    <strong>{knownSceneTitle(current.knownScene)}</strong><br/><span>Sesi #{current.id}</span>
    {!canResumeCurrent(current)&&<p style={{margin:'8px 0 0',fontSize:14}}>Sesi ini belum dapat dilanjutkan melalui layar ini.</p>}
   </div>}
   {confirming&&replace&&<div role="alert" style={{marginTop:16,padding:16,border:'1px solid #d0b66c',borderRadius:12,background:'#45402c',lineHeight:1.6}}>
    <strong>Pindah ke {target}?</strong><p>Sesi aktif sebelumnya akan ditutup sebagai terinterupsi. Riwayatnya tetap disimpan. Draf yang hanya ada pada halaman sebelumnya dapat hilang.</p><p>Akses dan sesi aktif akan diperiksa kembali sebelum perpindahan.</p>
   </div>}
   {error&&<p role="status" style={{lineHeight:1.6,color:'#f2cc8d'}}>{error}</p>}
   <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:20}}>
    {confirming&&replace?<><button style={button} disabled={busy} onClick={confirm}>{busy?'Memeriksa…':'Ya, pindah sesi'}</button><button style={button} disabled={busy} onClick={()=>setConfirming(false)}>Batal</button></>:
    <>{canResumeCurrent(current)&&<button style={button} disabled={busy} onClick={onResume}>Lanjutkan sesi aktif</button>}{replace&&<button style={button} disabled={busy} onClick={()=>setConfirming(true)}>Pindah ke {target}</button>}<button style={button} disabled={busy} onClick={onInspect}>{busy?'Memeriksa…':'Periksa sesi aktif'}</button><button style={button} disabled={busy} onClick={onBack}>Kembali ke Factory Lobby</button></>}
   </div>
   <p style={{fontSize:13,color:'#b8d3df',lineHeight:1.6,margin:'18px 0 0'}}>Memeriksa atau kembali tidak menutup sesi. Perpindahan dilakukan setelah Anda memilih dan mengonfirmasi.</p>
  </section>
 </main>;
}
