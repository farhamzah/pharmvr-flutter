import {useEffect,useState} from 'react';
import {Html} from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {enterNote} from '../particle-b02/spatialNotes';
import {useRd} from '../rd-complex-r01/store';
import type {Result} from './methods';
import './laboratory.css';
export type Control=
 |{type:'button';label:string;run:()=>void;disabled?:boolean;emphasis?:boolean}
 |{type:'text';label:string;value:string;change:(v:string)=>void;hint?:string}
 |{type:'select';label:string;value:string;choices:{id:string;name:string}[];change:(v:string)=>void}
 |{type:'read';label:string;value:string}
 |{type:'curve';label:string;result:Result}
 |{type:'plot';label:string;xLabel:string;yLabel:string;lines:{name:string;points:{x:number;y:number}[]}[]};
export function button(label:string,run:()=>void,disabled=false,emphasis=false):Control{return {type:'button',label,run,disabled,emphasis};}
export const read=(label:string,value:string):Control=>({type:'read',label,value});
export function Curve({r}:{r:Result}){const points=r.series||[];if(points.length<2)return null;
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(0,...ys),y1=Math.max(...ys);
 const x=(v:number)=>36+(v-x0)/(x1-x0||1)*280,y=(v:number)=>109-(v-y0)/(y1-y0||1)*82;
 return <svg viewBox="0 0 350 143" role="img" aria-label="Kerangka kurva dengan nilai X dan Y dari data tersimpan"><path d="M36 15V109H325" fill="none" stroke="#607078"/><polyline points={points.map(p=>x(p.x)+','+y(p.y)).join(' ')} fill="none" stroke="#236b79" strokeWidth="2.5"/>{points.map((p,i)=><circle key={i} cx={x(p.x)} cy={y(p.y)} r="3" fill="#a76840"><title>{p.x+' / '+p.y}</title></circle>)}<text x="35" y="131">{x0}</text><text x="301" y="131">{x1}</text><text x="2" y="28">{Number(y1.toFixed(2))}</text></svg>;
}
function Plot({c}:{c:Extract<Control,{type:'plot'}>}){
 const pts=c.lines.flatMap(l=>l.points);if(!pts.length)return null;
 const a=pts[0].x,b=pts[c.lines[0].points.length-1].x, ys=pts.map(p=>p.y),lo=Math.min(...ys),hi=Math.max(...ys);
 const X=(n:number)=>32+(n-a)/(b-a||1)*266,Y=(n:number)=>98-(n-lo)/(hi-lo||1)*68;
 const palette=['#859095','#26788a','#b87932','#63438a','#ac3747'];
 return <figure><figcaption>{c.label}</figcaption><svg role="img" aria-label={c.label} viewBox="0 0 330 135"><path d="M32 16V100H300" fill="none" stroke="#607078"/>{c.lines.map((l,i)=><polyline key={l.name} fill="none" stroke={palette[i%5]} strokeWidth="2" points={l.points.map(p=>X(p.x)+','+Y(p.y)).join(' ')}/>)}<text x="32" y="118">{a}</text><text x="280" y="118">{b}</text><text x="32" y="13">{c.yLabel}</text><text x="100" y="132">{c.xLabel}</text></svg>{c.lines.map((l,i)=><small key={l.name} style={{color:palette[i%5]}}>{l.name} · </small>)}</figure>;
}
function Field({c}:{c:Control}){
 if(c.type==='plot')return <Plot c={c}/>;
 if(c.type==='read')return <div className={"c-read"+(c.label==="Monitor instrumen"?" c-instrument-monitor":"")}><b>{c.label}</b><span>{c.value}</span></div>;
 if(c.type==='button')return <button className={c.emphasis?'c-primary':''} disabled={c.disabled} onClick={c.run}>{c.label}</button>;
 if(c.type==='text')return <label>{c.label}<input aria-label={c.label} value={c.value} maxLength={1000} placeholder={c.hint} onChange={e=>c.change(e.target.value)}/></label>;
 if(c.type==='curve')return <figure><figcaption>{c.label}</figcaption><Curve r={c.result}/></figure>;
 return <label>{c.label}<select aria-label={c.label} value={c.value} onChange={e=>c.change(e.target.value)}>{c.choices.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select></label>;
}
// Screen-space controls remain available when the camera faces away from the scene origin.
const keepScreenOverlay=()=>{};
export function LabShortcut({onOpen,label='Ruang 05 · Buku kerja'}:{onOpen:()=>void;label?:string}){return <Html onOcclude={keepScreenOverlay} wrapperClass="rd-host-overlay c-short-layer" style={{position:'absolute',inset:0,pointerEvents:'none'}}><div className="c-short"><button onClick={onOpen}>{label}</button></div></Html>;}
export function LabControls({title,controls,message,close,spatial,section,facility='Ruang 05',context='PROTOTYPE TESTING'}:{facility?:string;context?:string;title:string;controls:Control[];message:string;close:()=>void;spatial:boolean;section:string}){
 const [page,setPage]=useState(0);
 useEffect(()=>{setPage(0);},[section,title]);
 const per=4,total=Math.max(1,Math.ceil(controls.length/per)),current=Math.min(page,total-1);
 const pose=useRd(s=>s.pose);
 const [anchor]=useState(()=>({x:pose.x-1.26*Math.sin(pose.yaw),z:pose.z-1.26*Math.cos(pose.yaw),yaw:pose.yaw}));
 function tile(key:string,label:string,x:number,y:number,w:number,h:number,run:()=>void,disabled=false){return <Target key={key} id={'c-ui-'+key} label={label} ui disabled={disabled} onSelect={run}><group position={[x,y,0]}><mesh><boxGeometry args={[w,h,.02]}/><meshBasicMaterial color={disabled?'#697578':'#253f51'}/></mesh><CanvasSign text={label} width={w*.98} height={h*.94} position={[0,0,.014]} bg={disabled?'#697578':'#253f51'}/></group></Target>;}
 if(spatial)return <group position={[anchor.x,1.53,anchor.z]} rotation={[0,anchor.yaw,0]}><CanvasSign text={title} sub={message||'Buku kerja lokal  ·  '+(current+1)+'/'+total} width={1.38} height={.20} position={[0,.42,0]}/>{controls.slice(current*per,current*per+per).map((c,i)=>{
  const y=.225-i*.153,idx=String(current*per+i);
  if(c.type==='button')return tile(idx,c.label,0,y,1.36,.135,c.run,c.disabled);
  if(c.type==='text')return tile(idx,c.label+' · '+(c.value||'Tulis'),0,y,1.36,.135,()=>enterNote(c.label,c.value,c.change));
  if(c.type==='select'){const ord=Math.max(0,c.choices.findIndex(v=>v.id===c.value));return <group key={idx}><CanvasSign text={c.label} sub={c.choices[ord]?.name||'Tidak tersedia'} width={.95} height={.135} position={[0,y,0]}/>{tile(idx+'-prev','‹',-.59,y,.16,.12,()=>c.change(c.choices[(ord-1+c.choices.length)%c.choices.length].id),!c.choices.length)}{tile(idx+'-next','›',.59,y,.16,.12,()=>c.change(c.choices[(ord+1)%c.choices.length].id),!c.choices.length)}</group>;}
  return <CanvasSign key={idx} text={c.label} sub={c.type==='read'?c.value:c.type==='plot'?c.lines.map(l=>l.name+' '+l.points.length+' titik').join(' · '):(c.result.series||[]).map(p=>p.x+'→'+Number(p.y.toFixed(2))).join(' · ')} width={1.36} height={.135} position={[0,y,0]}/>;
 })}{tile('prev','Sebelum',-.45,-.48,.42,.13,()=>setPage(current-1),current===0)}{tile('next','Berikut',0,-.48,.42,.13,()=>setPage(current+1),current===total-1)}{tile('close','Tutup',.45,-.48,.42,.13,close)}</group>;
 return <Html onOcclude={keepScreenOverlay} wrapperClass="rd-host-overlay c-layer" style={{position:'absolute',inset:0,pointerEvents:'none'}}><div className="c-wrap" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
 <section className="c-sheet" data-c-workbook role="dialog" aria-label={'Buku kerja '+facility}><header><div><small>R&amp;D &nbsp;/&nbsp; {context}</small><h2>{title}</h2></div><button aria-label="Tutup buku kerja" onClick={close}>×</button></header>
 {message&&<output aria-live="polite">{message}</output>}<div className="c-fields" key={section}>{controls.map((c,i)=><Field c={c} key={c.label+'-'+i}/>)}</div></section></div></Html>;
}
