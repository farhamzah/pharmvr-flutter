import {useState,type ReactNode} from 'react';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {useRd} from '../rd-complex-r01/store';
import {useGuide,places,pressPlace,searchPlaces,locationName} from './places';
import {guideRoute} from './guideRoute';
import {SpatialFloorPlan} from './FloorPlan';
import {startGuide} from './GuideMap';

type Props={valid:()=>boolean;keyboard:(value:string,write:(s:string)=>void,done:()=>void)=>ReactNode};
export function SpatialGuideMap({valid,keyboard}:Props){
  const q=useRd(),devices=useRequiredSceneDevices();
  const [zones,setZones]=useState(false),[view,setView]=useState<'home'|'plan'|'browse'|'detail'|'search'>('home');
  const [query,write]=useState(''),[id,pick]=useState(useGuide.getState().destination??'xl');
  const selected=places.find(p=>p.id===id)??pressPlace,route=guideRoute(q.pose,selected);
  const actions:SpatialAction[]=[];
  const add=(id:string,label:string,fn:()=>void)=>actions.push({id,label,run:()=>{if(valid())fn();}});
  const results=searchPlaces(query,zones?'zones':'facility');
  let title=zones?'Zona Ruang 04':'Peta fasilitas R&D',text='Anda di '+locationName(q.area)+'.';
  if(view==='search')return <>{keyboard(query,write,()=>setView('browse'))}</>;
  if(view==='home'){
    add('plan','Lihat denah',()=>setView('plan'));
    add('press',pressPlace.name,()=>{pick('xl');setView('detail');});
    add('search','Cari ruang atau alat',()=>setView('search'));
    add('directory',zones?'Daftar zona':'Daftar ruang',()=>{write('');setView('browse');});
    add('scope',zones?'Seluruh R&D':'Zona Ruang 04',()=>{setZones(!zones);write('');});
  }else if(view==='plan'){
    text+=' Segitiga biru: Anda. Bendera: '+selected.name+'. Garis putus: jalur berjalan.';
  }else if(view==='browse'){
    title=query?'Hasil pencarian':'Daftar tujuan';
    text=query?(results.length?'Hasil untuk “'+query+'”.':'Tujuan tidak ditemukan. Ubah pencarian Anda.'):text;
    for(const p of results)add(p.id,p.code+' · '+p.name,()=>{pick(p.id);setView('detail');});
    add('search','Ubah pencarian',()=>setView('search'));add('map','Kembali ke peta',()=>setView('home'));
  }else{
    title=selected.name;text+= ' '+selected.purpose+' '+(selected.id==='xl'?'PharmVR · Ruang 04.':selected.equipment.join(', ')+'.')+' '+route.message;
    add('follow','Ikuti petunjuk jalan',()=>startGuide(selected));
    add('plan','Lihat denah',()=>setView('plan'));add('map','Kembali ke peta',()=>setView('home'));
  }
  return <SceneSpatialPanel key={view+'-'+zones} id={'rd-guide-'+view} title={title} text={text} actions={actions} modal holdAnchor
    onClose={()=>{if(valid()){if(view==='plan')setView('home');else q.open(null);}}}
    launcher={{label:'Peta',open:()=>setView('home'),controls:[{id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},
      {id:'exit',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',run:()=>devices.stereo.enabled?devices.stereo.exit():void devices.session.exit()}]}}>
    {view==='plan'&&<SpatialFloorPlan zones={zones} pose={q.pose} selected={selected} path={route.path}/>}
  </SceneSpatialPanel>;
}
