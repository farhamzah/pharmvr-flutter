import {useEffect,useState} from 'react';
import './pilotReadout.css';

type EventKind='start'|'stop'|'fault'|'complete'|'reset';
export type SpectatorStatus='idle'|'ready'|'running'|'paused'|'stopped'|'complete'|'fault';
type Action={kind:EventKind;station:string;text:string;at:number};
export function usePanelEvents(station:string,running:boolean,paused:boolean,ready:boolean){
 const [events,remember]=useState<Action[]>([]);
 const record=(kind:EventKind,text:string)=>remember(prev=>[...prev.slice(-19),{kind,station,text,at:Date.now()}]);
 const history=events.filter(e=>e.station===station);
 const last=history.at(-1);
 const state:SpectatorStatus=running?(paused?'paused':'running'):last?.kind==='fault'?'fault':last?.kind==='complete'?'complete':last?.kind==='stop'?'stopped':ready?'ready':'idle';
 return {record,history,state};
}
export const statusText:Record<SpectatorStatus,string>={idle:'Menunggu',ready:'Siap',running:'Berjalan',paused:'Jeda',stopped:'Dihentikan',complete:'Hasil tercatat',fault:'Interlock / alarm'};
type Reading={label:string;set:string;actual:string};
export function PilotReadout({id,history,status,rows,locked,reset,resettable}:{id:string;history:Action[];status:SpectatorStatus;rows:Reading[];locked:boolean;reset:()=>void;resettable:boolean}){
 const start=history.slice().reverse().find(e=>e.kind==='start')?.at;
 const stop=history.at(-1);
 const [now,tick]=useState(0);
 useEffect(()=>{if(status!=='running')return;tick(Date.now());const timer=window.setInterval(()=>tick(Date.now()),500);return()=>clearInterval(timer);},[status,start]);
 const elapsed=start?Math.max(0,Math.floor(((status==='running'?now:stop?.at??start)-start)/1000)):0;
 return <div className="pf-hmi" data-pilot-hmi={id} data-status={status}>
 <div className="pf-hmi-head"><strong>{id.toUpperCase()} · HMI</strong><span>{statusText[status]}</span></div>
 <table><thead><tr><th>Variabel</th><th>Perintah</th><th>Balikan model</th></tr></thead><tbody>{rows.map(r=><tr key={r.label}><th>{r.label}</th><td>{r.set}</td><td>{r.actual}</td></tr>)}</tbody></table>
 <div className="pf-hmi-line"><span>{locked?'Pelindung terkunci':'Pelindung terbuka'}</span><span>{elapsed} s sejak START</span></div>
 {status==='fault'&&<div role="status" className="pf-hmi-alarm">{stop?.text} <button type="button" onClick={reset} disabled={!resettable}>Akui alarm</button></div>}
 {history.some(e=>e.kind==='start')&&<div className="pf-hmi-trend" aria-label="Tren perintah penggerak"><small>Jejak perintah · diam / berjalan</small><svg viewBox="0 0 248 22" width="100%" height="22" role="img" aria-label="Status penggerak menurut waktu tindakan">{(()=>{const data=history.slice(-8),first=data[0].at,last=Math.max(now,Date.now(),first+1);let y=18;const points=['0,18'];for(const e of data){const x=4+240*(e.at-first)/(last-first);points.push(x+','+y);y=e.kind==='start'?4:18;points.push(x+','+y);}points.push('248,'+y);return <polyline points={points.join(' ')} fill="none" stroke="#9ad7c4" strokeWidth="2"/>;})()}</svg></div>}
 {history.length>0&&<details><summary>Riwayat tindakan ({history.length})</summary><ol>{history.slice(-5).map((e,i)=><li key={e.at+'-'+i}>{new Date(e.at).toLocaleTimeString('id-ID')} · {e.text}</li>)}</ol></details>}</div>;
}
