import {useCallback,useEffect,useRef,useState} from 'react';
import {useThree} from '@react-three/fiber';
import {Group,Quaternion,Vector3} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {useRd} from '../rd-complex-r01/store';
import type {NoteRequest} from './spatialNotes';

const rows=['1234567890','qwertyuiop','asdfghjkl','zxcvbnm.,-'];
export function SpatialNotebook(){
 const {camera}=useThree();
 const [request,show]=useState<NoteRequest|null>(null),[text,write]=useState(''),[upper,shift]=useState(false);
 const root=useRef<Group>(null),pose=useRef({at:new Vector3(),rot:new Quaternion()});
 const panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen);
 useEffect(()=>{show(null);},[panel,paused]);
 useEffect(()=>{
  const open=(event:Event)=>{
   const note=(event as CustomEvent<NoteRequest>).detail;
   pose.current.at.set(0,-.03,-.72).applyQuaternion(camera.getWorldQuaternion(pose.current.rot)).add(camera.getWorldPosition(new Vector3()));
   show(note);write(note.initial);shift(false);
  };
  window.addEventListener('pharmvr:formulator-note',open);
  return ()=>window.removeEventListener('pharmvr:formulator-note',open);
 },[camera]);
 const save=useCallback(()=>{if(request&&text.trim()){request.accept(text.trim());show(null);}},[request,text]);
 useEffect(()=>{if(!request)return;
  const key=(event:KeyboardEvent)=>{if(event.ctrlKey||event.metaKey||event.altKey)return;
   event.stopPropagation();
   if(event.key==='Escape')show(null);else if(event.key==='Enter')save();else if(event.key==='Backspace')write(p=>p.slice(0,-1));else if(event.key.length===1)write(p=>(p+event.key).slice(0,240));else return;
   event.preventDefault();
  };window.addEventListener('keydown',key,true);return ()=>window.removeEventListener('keydown',key,true);
 },[request,save]);
 if(!request||paused)return null;
 const tile=(label:string,x:number,y:number,w:number,act:()=>void)=><Target key={label} id={'trial-key-'+label} label={label} ui={panel==='pilot-project'||panel==='analytical-lab'||panel==='development-d'} onSelect={act}><group position={[x,y,.014]}><mesh><boxGeometry args={[w,.044,.009]}/><meshBasicMaterial color="#185c65"/></mesh><CanvasSign text={label} width={w*.95} height={.041} position={[0,0,.006]}/></group></Target>;
 return <group ref={root} position={pose.current.at} quaternion={pose.current.rot}>
  <mesh><boxGeometry args={[.63,.435,.014]}/><meshBasicMaterial color="#0c2936"/></mesh>
  <CanvasSign text={request.label} sub={text.slice(-56)||'Ketik dengan tatapan atau papan ketik'} width={.60} height={.08} position={[0,.166,.013]}/>
  {rows.map((row,j)=>Array.from(row).map((c,i)=>tile(upper?c.toUpperCase():c,(i-(row.length-1)/2)*.06,.087-j*.055,.055,()=>write(p=>(p+(upper?c.toUpperCase():c)).slice(0,240)))))}
  {tile('Aa',-.243,-.144,.07,()=>shift(!upper))}{tile('Spasi',-.13,-.144,.135,()=>write(p=>(p+' ').slice(0,240)))}{tile('Hapus',.003,-.144,.11,()=>write(p=>p.slice(0,-1)))}{tile('Batal',.125,-.144,.10,()=>show(null))}{tile('Simpan',.248,-.144,.12,save)}
 </group>;
}
