import {useEffect,useState} from 'react';
import {binding,connect,closeWorkspace,restore,sync,unsaved} from './workspace';
import './eln.css';

export default function ElnSyncPanel(){
 const [open,show]=useState(false),[state,stateSet]=useState(binding),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[message,msg]=useState(''),[busy,wait]=useState(false),[discard,confirm]=useState(false);
 useEffect(()=>{const update=()=>stateSet(binding());window.addEventListener('pharmvr:eln-sync',update);return()=>window.removeEventListener('pharmvr:eln-sync',update);},[]);
 useEffect(()=>{
  if(!state||state.conflict||!unsaved(state))return;
  const t=window.setTimeout(()=>{sync().catch(e=>msg(e.message));},900);
  return()=>window.clearTimeout(t);
 },[state]);
 async function perform(fn:()=>Promise<void>){if(busy)return;wait(true);msg('');try{await fn();}catch(e){msg(e instanceof Error?e.message:'Jurnal belum dapat diperbarui.');}finally{wait(false);}}
 return <aside className="f-eln"><button aria-expanded={open} onClick={()=>show(!open)}>{state?'ELN akun · r'+state.revision:'ELN akun'}</button>
 {open&&<section role="dialog" aria-label="Jurnal mahasiswa"><header><h2>Jurnal mahasiswa</h2><button aria-label="Tutup panel jurnal" onClick={()=>show(false)}>×</button></header>
 {state?<><p>Revisi server <strong>{state.revision}</strong> · {state.conflict?'Konflik antarperangkat':unsaved(state)?'Perubahan menunggu sinkronisasi':'Tersimpan'}</p>
 <button disabled={busy||state.conflict} onClick={()=>void perform(sync)}>Simpan sekarang</button>
 {state.conflict&&<><button onClick={()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(state.documents)],{type:'application/json'}));a.href=url;a.download='pharmvr-eln-draf.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}}>Unduh draf perangkat ini</button><label><input type="checkbox" checked={discard} onChange={e=>confirm(e.target.checked)}/> Ganti draf perangkat ini dengan revisi server</label></>}
 <button disabled={busy||!!state.conflict&&!discard} onClick={()=>void perform(()=>restore(discard))}>Muat revisi server</button><button disabled={busy||unsaved(state)} onClick={()=>void perform(closeWorkspace)}>Keluar dari jurnal</button></>
 :<form onSubmit={e=>{e.preventDefault();void perform(async()=>{try{await connect(email,password);location.reload();}finally{setPassword('');}});}}><p>Masuk dengan akun mahasiswa untuk menyimpan percobaan baru dan melanjutkannya di perangkat lain. Catatan demo tetap di perangkat asal.</p>
 <label>Email mahasiswa<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label>Kata sandi<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>Buka jurnal akun</button></form>}
 {state&&message.includes('Masuk kembali')&&<form onSubmit={e=>{e.preventDefault();void perform(async()=>{try{await connect(email,password);msg('Sesi diperbarui.');}finally{setPassword('');}});}}><label>Email mahasiswa<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Kata sandi<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>Perbarui sesi</button></form>}
 <small>Progres kerja mahasiswa · nilai akademik resmi nonaktif</small><p role="status">{message}</p></section>}</aside>;
}
