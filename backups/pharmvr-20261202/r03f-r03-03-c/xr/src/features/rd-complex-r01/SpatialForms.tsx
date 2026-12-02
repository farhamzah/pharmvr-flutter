import {useEffect,useMemo,useState} from 'react';
import {CanvasTexture,SRGBColorSpace} from 'three';
import {useXR} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useRd,rdCanInput,clearInput} from './store';
import {useRdForm,type RdTextField} from './formState';
import {SpatialGuideMap} from '../rd-tablet-entry/SpatialGuideMap';
import {rooms} from './layout';
import {samples,sampleStatus} from './facilityPlan';
import {cases,machines,tests,viraAnswer,type Candidate,type Mode} from './model';
import {stageTitles} from './Panels';

function Glyph({value,bg,width}:{value:string;bg:string;width:number}){
 const texture=useMemo(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const context=c.getContext('2d')!;context.fillStyle=bg;context.fillRect(0,0,128,128);context.fillStyle='#f7fcf8';context.font='600 76px Arial';context.textAlign='center';context.textBaseline='middle';context.fillText(value,64,66);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;},[value,bg]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <mesh><planeGeometry args={[width,.12]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>;
}
function Key({id,label,x,y,w=.14,run,disabled=false}:{id:string;label:string;x:number;y:number;w?:number;run:()=>void;disabled?:boolean}){
 return <UnifiedInteractable ui id={'rd-key:'+id} label={label} disabled={disabled} onSelect={run}>{({hovered,gazeProgress})=>{const bg=disabled?'#63777d':hovered||gazeProgress>0?'#287d87':'#1b4e5b';return <group position={[x,y,.025]} userData={{rdKey:id}}>{label.length===1?<Glyph value={label} bg={bg} width={w}/>:<CanvasSign text={label} width={w} height={.12} bg={bg}/>}</group>;}}</UnifiedInteractable>;
}
function MapSearchKeyboard({value,write,done,valid}:{value:string;write:(s:string)=>void;done:()=>void;valid:()=>boolean}){
 const devices=useRequiredSceneDevices();
 const [numbers,setNumbers]=useState(false);
 const run=(fn:()=>void)=>()=>{if(valid())fn();};
 const rows=numbers?['1234567890']:['qwertyuiop','asdfghjkl','zxcvbnm'];
 return <SceneSpatialPanel id="rd-map-keys" title="Cari ruangan atau alat" text={value||'Masukkan nama alat, ruangan atau nomor ruang.'}
  actions={[]} modal holdAnchor launcher={{label:'Peta',open:done,controls:[{id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},
   {id:'exit',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',run:()=>devices.stereo.enabled?devices.stereo.exit():void devices.session.exit()}]}}>
  {rows.flatMap((row,j)=>Array.from(row).map((ch,i)=><Key key={ch} id={'search-'+ch} label={ch} x={(i-(row.length-1)/2)*.16} y={-.04-j*.16} run={run(()=>write((value+ch).slice(0,64)))}/>))}
  <Key id="digits" label={numbers?'ABC':'123'} x={-.59} y={-.56} w={.28} run={run(()=>setNumbers(!numbers))}/>
  <Key id="space" label="Spasi" x={-.13} y={-.56} w={.48} run={run(()=>write(value+' '))}/>
  <Key id="erase" label="Hapus" x={.45} y={-.56} w={.48} run={run(()=>write(value.slice(0,-1)))}/>
  <Key id="results" label="Lihat hasil" x={0} y={-.78} w={1.2} run={run(done)}/>
 </SceneSpatialPanel>;
}

export function Keyboard({valid}:{valid:()=>boolean}){
 const f=useRdForm(),devices=useRequiredSceneDevices(),[symbols,setSymbols]=useState(false),[upper,setUpper]=useState(false),field=f.keyboard!;
 const value=f[field],write=(next:string)=>{if(valid())useRdForm.getState()[field==='text'?'setText':'setObs'](next);};
 const append=(char:string)=>{if(valid()){const current=useRdForm.getState();write(current[field]+char);}};
 const rows=symbols?['1234567890','-/:;!?()','.,+%=_@']:['qwertyuiop','asdfghjkl','zxcvbnm.,'];
 return <SceneSpatialPanel id={'rd-keyboard:'+field} title={f.keyboardTitle} text={value.length+'/1800 karakter · '+(value.slice(-135)||'Tulis catatan Anda sendiri.')} actions={[]} modal launcher={{label:'Catatan',open:()=>{},controls:[{id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},{id:'exit',label:'Keluar VR',run:()=>{void devices.session.exit();}}]}}>
  {rows.flatMap((row,j)=>Array.from(row).map((char,i)=><Key key={char+':'+j} id={'char:'+char} label={upper?char.toUpperCase():char} x={(i-(row.length-1)/2)*.16} y={-.04-j*.16} run={()=>append(upper?char.toUpperCase():char)} disabled={value.length>=1800}/>))}
  <Key id="symbols" label={symbols?'ABC':'123'} x={-.61} y={-.55} w={.26} run={()=>{if(valid())setSymbols(v=>!v);}}/>
  <Key id="shift" label={upper?'abc':'ABC'} x={-.32} y={-.55} w={.26} run={()=>{if(valid())setUpper(v=>!v);}}/>
  <Key id="space" label="Spasi" x={.08} y={-.55} w={.46} run={()=>append(' ')} disabled={value.length>=1800}/>
  <Key id="delete" label="Hapus" x={.59} y={-.55} w={.48} run={()=>write(useRdForm.getState()[field].slice(0,-1))} disabled={!value}/>
  <Key id="repeat" label="Ulang huruf" x={-.57} y={-.73} w={.46} run={()=>{const v=useRdForm.getState()[field];if(v)append(v.slice(-1));}} disabled={!value||value.length>=1800}/>
  <Key id="clear" label="Kosongkan" x={-.06} y={-.73} w={.46} run={()=>write('')} disabled={!value}/>
  <Key id="use" label="Gunakan" x={.53} y={-.73} w={.62} run={()=>{if(valid())useRdForm.getState().closeKeyboard();}}/>
  <Key id="cancel" label="Batal perubahan catatan" x={0} y={-.93} w={1.52} run={()=>{if(valid())useRdForm.getState().cancelKeyboard();}}/>
 </SceneSpatialPanel>;
}

/** Only presentation adapters: the unchanged qualitative reducer validates every decision. */
export default function SpatialForms({pilotHelp}:{pilotHelp?:{mode:string;hint:string}}={}){
 const q=useRd(),f=useRdForm(),devices=useRequiredSceneDevices(),{isPresenting}=useXR(),cardboard=useAppStore(s=>s.platform==='cardboard');
 const s=q.study,t=s.trials[s.candidate],room=rooms.find(r=>r.id===q.area),rightRoom=Boolean(room?.step.includes(s.step));
 const revision=[s.id,q.panel,s.step,q.area,t?.machine,s.status].join(':');
 const valid=()=>{const n=useRd.getState(),tr=n.study.trials[n.study.candidate];return rdCanInput()&&!n.paused&&!n.hudOpen&&[n.study.id,n.panel,n.study.step,n.area,tr?.machine,n.study.status].join(':')===revision;};
 if(!(isPresenting||cardboard)||!q.panel||q.paused||devices.controls?.paused||q.hudOpen)return null;
 if(f.keyboard)return <Keyboard valid={valid}/>;
 const actions:SpatialAction[]=[],add=(id:string,label:string,run:()=>void,disabled=false)=>actions.push({id,label,disabled,run:()=>{if(valid()){clearInput();run();}}});
 const issue=(type:string,value?:string,index?:number)=>{if(valid()&&useRd.getState().panel==='station'&&rightRoom){q.dispatch({type,value,index});useRdForm.getState().setConfirm(false);}};
 const edit=(field:RdTextField,label:string)=>add('edit-'+field,label,()=>f.edit(field,label));
 let title=room?.name??'R&D',text='DRAF / DATA SINTETIS · belum tersimpan di server.';
 if(q.panel==='welcome'){
  title='R&D · Formulation Scientist';text='Pilih mode eksplorasi. Data sintetis lokal; tidak ada nilai atau pelulusan resmi.';
  (['Training','Practice','Assessment'] as Mode[]).forEach(mode=>add('mode-'+mode,(f.mode===mode?'Pilihan: ':'')+mode,()=>f.setMode(mode)));
  add('start','Mulai '+f.mode,()=>q.start(f.mode),!q.ready);
 }else if(q.panel==='map'){
  return <SpatialGuideMap valid={valid} keyboard={(value,write,done)=><MapSearchKeyboard {...{value,write,done,valid}}/>}/>;
 }else if(q.panel==='receiving'){
  title='Penerimaan Sampel 00B';
  const selection=q.receiving.selected;
  const record=selection===null?null:samples[selection];
  const status=selection===null?null:q.receiving.status[selection];
  text=record&&status?record.id+'. Lot pada label '+record.lot+'. Lot di COA '+record.coaLot+'. '+sampleStatus[status]+'.'
    :'Pindai wadah latihan, lalu bandingkan label dengan sertifikat analisis. Status berlaku di sesi ini.';
  add('scan-0','Pindai '+samples[0].id,()=>q.receivingAction('scan',0));
  add('scan-1','Pindai '+samples[1].id,()=>q.receivingAction('scan',1));
  if(record){
   add('verify','Cocokkan label dan COA',()=>q.receivingAction('verify'),status!=='awaiting');
   add('distribute','Tempatkan di rak distribusi',()=>q.receivingAction('distribute'),status!=='matched');
  }
 }else if(q.panel==='vira'){
  title='Vira · '+(pilotHelp?.mode??s.mode);text=pilotHelp?.hint??(viraAnswer(s)+' Basis pengetahuan lokal R01, belum disahkan Agent J.');if(!pilotHelp)add('help','Catat permintaan bantuan',()=>q.dispatch({type:'help'}));
 }else if(q.panel==='journal'){
  title='Jurnal eksperimen lokal';text=s.status+' · '+s.events.length+' event. '+s.events.slice(-8).map(e=>e.type+' / '+e.formula_version).join('. ')+' Draf belum tersimpan ke Laravel.';
 }else if(!rightRoom){
  title='Workstation · '+(room?.name??'Reception');text='Tahap aktif '+stageTitles[s.step-1]+'. Kunjungi '+rooms.find(r=>r.step.includes(s.step))?.name+'.';add('map','Lihat peta',()=>q.open('map'));
 }else{
  title='RD-'+String(s.step).padStart(2,'0')+' · '+stageTitles[s.step-1];
  if(s.step===1){text='Development brief SIM-TAB-001. Tulis alasan pemilihan QTPP dan CQA. '+(f.text?'Catatan Anda: '+f.text:'');edit('text','Tulis alasan QTPP / CQA');add('brief','Simpan target dan alasan',()=>issue('brief',f.text));}
  if(s.step===2){text='Scanner sampel studi. Status identitas: '+s.sample.toUpperCase()+'.';add('scan-other','Scan SIM-RM-X99',()=>issue('scan','SIM-RM-X99'));add('scan-study','Scan SIM-RM-001',()=>issue('scan','SIM-RM-001'));add('characterize','Baca karakterisasi',()=>issue('characterize'));}
  if(s.step===3){text='Pilih satu variabel; variabel lain dipertahankan. '+(s.variable?'Variabel: '+s.variable+'. ':'')+(f.text?'Hipotesis Anda: '+f.text:'');for(const[value,label]of [['binder','Karakter pengikat model'],['compression','Kondisi kompresi model'],['disintegrant','Karakter penghancur model']])add('variable-'+value,label,()=>issue('variable',value));edit('text','Tulis hipotesis');add('design','Catat rancangan trial',()=>issue('design',f.text));}
  if(s.step===4){text=s.candidate+'-R01 · aliquot latihan, bukan massa atau komposisi produk. '+[s.clear?'Clearance tercatat':'Clearance belum',s.tare?'Tare tercatat':'Tare belum',s.loaded?'Aliquot ada':'Aliquot belum',s.labeled?'Label ada':'Label belum'].join('. ');(['F-A','F-B','F-C']as Candidate[]).forEach(c=>add('candidate-'+c,c,()=>issue('candidate',c)));for(const[type,label]of [['clear','Periksa meja dan alat'],['tare','Tare timbangan'],['load','Gunakan scoop / aliquot'],['label','Pasang label trial']])add(type,label,()=>issue(type));}
  if(s.step===5){text=machines[Math.min(t?.machine??0,5)]+' · '+t?.run+'. Tutup workstation untuk melihat proses. Observasi harus Anda catat sebelum transfer.';for(const[type,label]of [['ppe','Periksa APD dan jalur'],['check','Inspeksi kesiapan alat'],['guard',t?.guard?'Buka guard':'Tutup guard'],['start','Jalankan mesin'],['stop','STOP / HOLD'],['inspect','Ambil observasi / hentikan']])add(type,label,()=>issue(type));if(t?.run==='inspect'){edit('obs','Tulis observasi proses');add('transfer','Catat dan transfer tahap',()=>issue('transfer',f.obs));}}
  if(s.step===6){text='Kumpulkan respons prototipe. Data kualitatif, bukan keputusan QC. '+tests.flatMap((name,i)=>t?.tests.includes(i)?[name+': '+cases[s.candidate][i]]:[]).join('. ');tests.forEach((name,i)=>add('test-'+i,'Uji '+name,()=>issue('test',undefined,i)));}
  if(s.step===7){text='SIMULASI STABILITAS. Data awal dan satu observasi ilustratif; data jangka panjang belum tersedia. '+(f.stability?'Keputusan dipilih.':'Pilih kajian Anda.');add('stability-life','Tetapkan umur simpan final',()=>f.setStability('shelf_life'));add('stability-more','Catat keterbatasan data',()=>f.setStability('insufficient'));add('stability','Catat kajian stabilitas',()=>issue('stability',f.stability));}
  if(s.step===8){text='Bandingkan trial yang sudah dijalankan. '+(['F-A','F-B','F-C']as Candidate[]).map(c=>c+': '+(s.trials[c]?.complete?cases[c].join('. '):'belum diuji')).join('. ');edit('text','Tulis risiko dan mitigasi');add('risk','Simpan risk review',()=>issue('risk',f.text));(['F-A','F-B','F-C']as Candidate[]).filter(c=>!s.trials[c]?.complete).forEach(c=>add('new-'+c,'Rancang trial '+c,()=>issue('candidate',c)));}
  if(s.step===9){text='Development Report DRAFT. Rancangan: '+s.hypothesis+'. Risiko: '+s.risk+'. '+(f.text?'Rekomendasi Anda: '+f.text:'Tidak ada batch release.');edit('text','Tulis draf rekomendasi');if(!f.confirm)add('review','Tinjau pengiriman draf',()=>f.setConfirm(true));else{add('recommend','Konfirmasi rekomendasi draf',()=>issue('recommend',f.text));add('cancel','Batal pengiriman',()=>f.setConfirm(false));}if(s.status==='RECOMMENDED_FOR_REVIEW'){edit('obs','Tulis refleksi');add('reflect','Catat refleksi',()=>issue('reflect',f.obs));}}
  if(s.notice)text='Pesan: '+s.notice+' '+text;
 }
 return <SceneSpatialPanel id={'rd-form:'+revision} title={title} text={text} actions={actions} modal onClose={q.panel==='welcome'?undefined:()=>{if(valid())q.open(null);}} launcher={{label:'Formulir',open:()=>{},controls:[{id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},{id:'exit',label:'Keluar VR',run:()=>{void devices.session.exit();}}]}}/>;
}
