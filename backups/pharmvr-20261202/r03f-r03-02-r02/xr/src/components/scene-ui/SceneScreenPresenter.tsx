import {useEffect,useLayoutEffect,useRef,useState,type ReactElement} from 'react';
import {PremiumActionButton} from '../navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../lobby/prototype/LobbyControlHelp';
import type {SceneUIAction,SceneUIModel} from './sceneUI';
import './sceneUI.css';

function Action({action,model,compact=false}:{action:SceneUIAction;model:SceneUIModel;compact?:boolean}){
 return <PremiumActionButton data-scene-action={action.id} disabled={action.disabled} aria-pressed={action.pressed}
  aria-label={compact&&action.detail?`${action.label}. ${action.detail}`:undefined}
  className={action.primary?'scene-ui-primary':undefined} onAction={()=>model.dispatch(action.id)}>
  <span>{action.label}</span>{!compact&&action.detail&&<small>{action.detail}</small>}
 </PremiumActionButton>;
}
export function SceneScreenPresenter({model:m,bodyOverride}:{model:SceneUIModel;bodyOverride?:ReactElement}){
 const [question,setQuestion]=useState('');
 const dialog=useRef<HTMLElement>(null),returnFocus=useRef<HTMLElement|null>(null);
 const chrome=useRef<HTMLDivElement>(null);
 const returnAction=useRef<string>();
 const hidden=m.immersive||m.stereo||Boolean(m.externalModal);
 const vira=m.toolbar.find(action=>action.id==='vira');
 const remember=(element:HTMLElement)=>{returnFocus.current=element;returnAction.current=element.dataset.sceneAction;};
 // Capture before the dialog's passive focus trap moves focus into the panel.
 useLayoutEffect(()=>{
  if(!m.modal||hidden)return;
  const active=document.activeElement;
  if(active instanceof HTMLElement&&active!==document.body&&!active.closest('.scene-ui-dialog'))remember(active);
 },[m.modal,hidden]);
 useLobbyDialogFocus(m.modal&&!hidden,'.scene-ui-dialog');
 useLayoutEffect(()=>{if(chrome.current)chrome.current.inert=m.modal;},[m.modal,hidden]);
 useLayoutEffect(()=>{
  if(m.modal&&!hidden)document.body.dataset.phvrHudModal='true';
  return()=>{delete document.body.dataset.phvrHudModal;};
 },[m.modal,hidden]);
 useEffect(()=>{
  if(!m.modal||hidden)return;
  dialog.current?.scrollTo({top:0});dialog.current?.querySelector<HTMLElement>('[data-scene-ui-title]')?.focus({preventScroll:true});
 },[m.modal,m.page.id,hidden]);
 useEffect(()=>{
  if(!m.modal||hidden)return;
  return()=>{const previous=returnFocus.current,id=returnAction.current;requestAnimationFrame(()=>{
   const available=(element:HTMLElement|null|undefined)=>Boolean(element?.isConnected&&element.getClientRects().length&&!element.matches(':disabled'));
   const same=id?Array.from(document.querySelectorAll<HTMLElement>('.scene-ui-overlay [data-scene-action]')).find(element=>element.dataset.sceneAction===id):undefined;
   const target=available(previous)?previous:available(same)?same:document.querySelector<HTMLElement>('.scene-ui-top [data-scene-action="menu"]');
   if(available(target))target?.focus({preventScroll:true});
  });};
 },[m.modal,hidden]);
 useEffect(()=>{
  if(hidden)return;
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'&&m.modal&&!m.paused){event.preventDefault();event.stopImmediatePropagation();m.dispatch('close');}};
  window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true);
 },[m.modal,m.paused,m.dispatch,hidden]);
 if(m.immersive||m.externalModal)return null;
 if(m.stereo)return <div className="scene-ui-stereo-exit" data-lobby-ui><Action action={m.toolbar.find(a=>a.id==='pause'||a.id==='resume')!} model={m}/><Action action={{id:'stereo:exit',label:'Keluar Cardboard'}} model={m}/></div>;
 return <div className="scene-ui-overlay" data-lobby-ui data-scene-ui={m.id}
  onPointerDownCapture={event=>{if(!m.modal&&event.target instanceof Element){const button=event.target.closest<HTMLButtonElement>('button');if(button)remember(button);}}}
  onFocusCapture={event=>{m.clearInput();if(!m.modal&&event.target instanceof HTMLElement)remember(event.target);}}>
  <div ref={chrome} className="scene-ui-chrome" aria-hidden={m.modal}><div className="scene-ui-stack"><div className="scene-ui-top" role="banner">
   <div className="scene-ui-identity"><img src="/assets/logo.png" alt="PharmVR"/><div><strong title={m.location}>{m.location}</strong><small title={m.mode}>{m.mode}</small></div>
    {m.deviceStatus&&<span className="scene-ui-device-status" role="status" data-phase={m.deviceStatus.phase} title={m.deviceStatus.detail}>{m.deviceStatus.label}</span>}</div>
   <nav aria-label="Kontrol utama">{m.toolbar.filter(a=>['menu','pause','resume','vr:enter','vr:exit'].includes(a.id)).map(a=><Action key={a.id} action={a} model={m} compact/>)}</nav>
  </div>
  <div className="scene-ui-task"><PremiumActionButton data-scene-action="task" onAction={()=>m.dispatch('task')} aria-expanded={m.panel==='task'}><span>Tugas</span><strong title={m.task}>{m.task}</strong><span aria-hidden="true">＋</span></PremiumActionButton></div></div>
  <div className="scene-ui-context">{m.context&&<Action action={m.context} model={m}/>} {vira&&<Action action={vira} model={m}/>}</div>
  {m.caption&&!m.modal&&<p className="scene-ui-caption" aria-live="off">{m.caption}</p>}
  </div>
  {m.modal&&<div className="scene-ui-scrim" data-lobby-dialog onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
   <section ref={dialog} className="scene-ui-dialog" role="dialog" aria-modal="true" aria-label={m.page.title} data-presentation-menu>
    <div className="scene-ui-dialog-heading"><div><small>{m.location}</small><h1 data-scene-ui-title tabIndex={-1}>{m.page.title}</h1></div><PremiumActionButton data-scene-action="close" onAction={()=>m.dispatch('close')} disabled={m.paused}>Tutup</PremiumActionButton></div>
    {m.page.status&&<p className={'scene-ui-status scene-ui-status-'+m.page.status.kind} role={m.page.status.kind==='error'?'alert':'status'}>{m.page.status.text}</p>}
    {bodyOverride??<div className="scene-ui-body">{m.page.body.map((text,i)=><p key={i}>{text}</p>)}</div>}
    <div className="scene-ui-actions">{m.page.actions.map(a=><Action key={a.id} action={a} model={m}/>)}</div>
    {m.panel==='vira'&&!m.paused&&<form className="scene-ui-vira-form" onSubmit={event=>{event.preventDefault();if(question.trim()){m.askVira(question.trim());setQuestion('');}}}>
     <label htmlFor="scene-ui-vira-question">Tanya Vira</label><textarea id="scene-ui-vira-question" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={600} rows={2}/>
     <button type="submit" disabled={m.busy||!question.trim()}>Kirim pertanyaan</button>
    </form>}
    <div className="scene-ui-dialog-footer">{!m.paused&&<Action action={{id:'back',label:'Kembali'}} model={m}/>}<small>Preferensi perangkat dan draf tidak menggantikan data resmi server.</small></div>
   </section>
  </div>}
 </div>;
}
