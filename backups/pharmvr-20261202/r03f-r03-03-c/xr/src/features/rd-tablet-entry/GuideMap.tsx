import {useLayoutEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {useGuide,places,pressPlace,locationName,searchPlaces,type Place} from './places';
import {guideRoute} from './guideRoute';
import {FloorPlan} from './FloorPlan';
import './map.css';

export function startGuide(place:Place){
  const state=useRd.getState();
  if(!rdCanInput()||state.hudOpen||state.paused)return;
  useGuide.getState().track(place.id);
  state.open(null);
}
export function GuideMap(){
  const {pose,area}=useRd();
  const tracked=useGuide(s=>s.destination);
  const [scope,setScope]=useState<'facility'|'zones'>('facility');
  const [term,setTerm]=useState(''),[picked,setPicked]=useState(tracked??'xl');
  const matches=searchPlaces(term,scope);
  const selected=(term.trim()?matches.find(p=>p.id===picked)??matches[0]:places.find(p=>p.id===picked))??null;
  const route=selected?guideRoute(pose,selected):null;
  function switchScope(value:typeof scope){setScope(value);setTerm('');if(value==='zones'&&selected?.area!=='pilot')setPicked('xl');}
  const location=locationName(area);
  return <div className="facility-guide" data-facility-map>
    <p className="map-here">Anda di <b>{location}</b></p>
    <nav className="map-tabs" aria-label="Cakupan peta">
      <button aria-pressed={scope==='facility'} onClick={()=>switchScope('facility')}>Seluruh R&amp;D</button>
      <button aria-pressed={scope==='zones'} onClick={()=>switchScope('zones')}>Zona Ruang 04</button>
    </nav>
    <label className="map-search">Cari ruangan atau alat<input type="search" value={term} onChange={e=>setTerm(e.target.value)} placeholder="Misalnya cetak tablet atau neraca"/></label>
    <div className="map-columns"><div>
      <FloorPlan zones={scope==='zones'} pose={pose} selected={selected??pressPlace} path={route?.path??[]}/>
      <div className="map-legend"><span><i>▲</i> Anda</span><span><i>⚑</i> Tujuan</span><span>┄ Jalur berjalan</span></div>
      {scope==='zones'&&area!=='pilot'&&<p>Anda berada di luar denah Ruang 04.</p>}
    </div><div>
      {selected&&route?<section className="map-destination">
        <small>Tujuan {selected.id==='xl'?'· Ruang 04':''}</small><h2>{selected.name}</h2>
        <p>{selected.id==='xl'?'PharmVR · Zona pencetakan tablet. ':''}{selected.purpose}</p>
        {selected.id!=='xl'&&<p><b>{selected.area==='pilot'?'Alat':'Alat dan fasilitas'}</b> · {selected.equipment.join(', ')}.</p>}
        <p className="route-preview">{route.message}</p><button className="map-track" onClick={()=>startGuide(selected)}>Ikuti petunjuk jalan</button>
      </section>:<p role="status">Tujuan tidak ditemukan. Coba nama alat, fungsi atau nomor ruang.</p>}
      <div className="map-directory" aria-label="Daftar tujuan"><h3>{term?'Hasil pencarian':scope==='facility'?'Direktori ruangan':'Zona Ruang Pengembangan Proses'}</h3>
       {(!term.trim()&&!matches.some(p=>p.id==='xl')?[pressPlace,...matches]:matches).map(p=><button key={p.id} aria-pressed={selected?.id===p.id}
        onClick={()=>setPicked(p.id)}><b>{p.code}</b> {p.name}</button>)}
      </div>
    </div></div>
  </div>;
}
export function useRouteCue(){
  const pose=useRd(s=>s.pose),id=useGuide(s=>s.destination),place=places.find(p=>p.id===id);
  return place?{place,route:guideRoute(pose,place)}:null;
}
export function GuideShortcut(){
  const q=useRd(),cue=useRouteCue();
  const [stack,setStack]=useState<HTMLElement|null>(null);
  const portalObserver=()=>{
    const find=()=>setStack(document.querySelector<HTMLElement>('[data-scene-ui="rd-complex"] .scene-ui-stack'));
    find();
    const observer=new MutationObserver(find);
    observer.observe(document.querySelector('[data-rd-host]')??document.body,{childList:true,subtree:true});
    return ()=>observer.disconnect();
  };
  useLayoutEffect(portalObserver,[]);
  if(!stack||q.panel||q.hudOpen||q.paused||!q.ready)return null;
  const open=()=>{if(rdCanInput()&&!useRd.getState().hudOpen)q.open('map');};
  return createPortal(<div className={'wayfinder'+(cue?' tracking':'')} data-rd-wayfinder>
    <button onClick={open} aria-label="Buka peta fasilitas R&D"><strong>Peta R&amp;D</strong>
      {cue?<span data-route-instruction><i aria-hidden="true" style={{transform:'rotate('+(-cue.route.delta)+'rad)'}}>↑</i>
        {cue.route.message}</span>:<span>Cari ruangan atau mesin</span>}</button>
    {cue&&<button aria-label="Hentikan petunjuk jalan" onClick={()=>useGuide.getState().track(null)}>×</button>}
  </div>,stack);
}
