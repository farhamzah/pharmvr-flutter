import {RoundedBox} from '@react-three/drei';
import {WarehouseText as Text} from './WarehouseText';
import type {WmsState} from './wms';
import {rackRows,type Room,type Station} from './layout';
import {LotLabel,TrainingPalletModel} from './HandlingModels';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';

const font='/assets/fonts/Inter.woff';type V3=[number,number,number];
export const environmentAt={rm:{x:-24.72,z:-1.2},fg:{x:-13.70,z:.4}};
export const dispatchDocuments:Station={id:'dispatch-docs',room:'fg',x:-4.1,z:9.02,title:'Dokumen pengiriman',detail:'Cocokkan order, batch, jumlah, dan penerima.',color:'#168b80',lot:'FG-R-01'};
export const readingExamples=[
 {temperature:'24,2',humidity:'48',label:'Catat pembacaan',time:'08.00'},
 {temperature:'28,6',humidity:'67',label:'Tinjau perubahan',time:'12.00'},
] as const;
type Reading=(typeof readingExamples)[number];
function Board({at,title,lines,color='#123e59',width=4,rotation=0}:{at:V3;title:string;lines:string[];color?:string;width?:number;rotation?:number}){return <group position={at} rotation={[0,rotation,0]}>
 <RoundedBox args={[width,1.22,.09]} radius={.05} smoothness={2}><meshStandardMaterial color={color} roughness={.48}/></RoundedBox>
 <Text font={font} position={[-width/2+.20,.34,.06]} fontSize={.22} color="#f0f9fa" anchorX="left" maxWidth={width-.35}>{title}</Text>
 {lines.map((line,i)=><Text font={font} key={i} position={[-width/2+.2,.02-i*.23,.06]} fontSize={.14} color="#d3e6e8" anchorX="left" maxWidth={width-.35}>{line}</Text>)}
 </group>;}
function FloorBorder({at,width,depth,color}:{at:[number,number];width:number;depth:number;color:string}){return <group position={[at[0],.012,at[1]]}>
 {[-width/2,width/2].map(x=><mesh key={x} position={[x,0,0]}><boxGeometry args={[.075,.012,depth]}/><meshBasicMaterial color={color}/></mesh>)}
 {[-depth/2,depth/2].map(z=><mesh key={z} position={[0,0,z]}><boxGeometry args={[width,.012,.075]}/><meshBasicMaterial color={color}/></mesh>)}
 </group>;}
function Bollard({at}:{at:V3}){return <group position={at}>
 <mesh position={[0,.40,0]} castShadow><cylinderGeometry args={[.09,.09,.8,12]}/><meshStandardMaterial color="#deb645" roughness={.42} metalness={.4}/></mesh>
 {[.24,.53].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.092,.092,.14,12]}/><meshStandardMaterial color="#293941" roughness={.65}/></mesh>)}
 <mesh position={[0,.025,0]}><cylinderGeometry args={[.15,.15,.05,12]}/><meshStandardMaterial color="#596e77" metalness={.7} roughness={.4}/></mesh>
 </group>;}

function WallSurface({at,size,color,metalness=.25}:{at:V3;size:V3;color:string;metalness?:number}){
 return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metalness} roughness={.47}/></mesh>;
}

function EnvironmentMonitor({room,reading,onSelect}:{room:'rm'|'fg';reading?:Reading;onSelect:()=>void}){
 const {x,z}=environmentAt[room];
 return <group position={[x,2.05,z]} rotation={[0,Math.PI/2,0]} name={'Environmental log '+room}>
  <UnifiedInteractable id={'warehouse-environment-'+room} label="Buka log suhu dan kelembapan" onSelect={onSelect}>
   <RoundedBox args={[3.95,1.45,.12]} radius={.065} smoothness={2}><meshStandardMaterial color="#173749" roughness={.36} metalness={.25}/></RoundedBox>
   <WallSurface at={[0,.20,.066]} size={[3.75,.86,.025]} color="#0a2634" metalness={0}/>
   <Text font={font} position={[-1.72,.45,.088]} fontSize={.17} anchorX="left" color="#dbf5f5">LOG SUHU &amp; KELEMBAPAN</Text>
   <Text font={font} position={[1.72,.45,.088]} fontSize={.105} anchorX="right" color="#79dfcd">PANEL LATIHAN</Text>
   <Text font={font} position={[-1.7,.15,.089]} fontSize={.12} anchorX="left" color="#9ebac7">SUHU</Text>
   <Text font={font} position={[.16,.15,.089]} fontSize={.12} anchorX="left" color="#9ebac7">KELEMBAPAN</Text>
   <Text font={font} position={[-1.7,-.06,.089]} fontSize={.26} anchorX="left" color="#f6fdff">{reading?.temperature??'—'} °C</Text>
   <Text font={font} position={[.16,-.06,.089]} fontSize={.26} anchorX="left" color="#f6fdff">{reading?.humidity??'—'} % RH</Text>
   <WallSurface at={[0,-.41,.07]} size={[3.75,.25,.025]} color="#21646a"/>
   <Text font={font} position={[0,-.41,.093]} fontSize={.13} color="#effff8">{reading?reading.time+' · '+reading.label:'PILIH PANEL UNTUK MEMBACA CONTOH'}</Text>
  </UnifiedInteractable>
  <Text font={font} position={[0,-.61,.085]} fontSize={.105} color="#c6dce5">Bandingkan dengan persyaratan penyimpanan lot.</Text>
  <WallSurface at={[2.11,.12,.03]} size={[.18,.24,.11]} color="#a1bac2"/>
  {[.04,.09,.14].map(y=><WallSurface key={y} at={[2.11,y,.093]} size={[.10,.012,.008]} color="#355263"/>)}
 </group>;
}

function DocumentDesk({onSelect}:{onSelect:()=>void}){
 return <group position={[-4.10,0,9.02]} rotation={[0,Math.PI,0]} name="FG dispatch document desk">
  <WallSurface at={[0,.93,0]} size={[2.32,.08,.72]} color="#93a7b0" metalness={.65}/>
  {[-1.02,1.02].map(x=>[-.26,.26].map(z=><WallSurface key={x+':'+z} at={[x,.45,z]} size={[.060,.88,.06]} color="#637986"/>))}
  <WallSurface at={[0,.25,0]} size={[2.08,.06,.53]} color="#8fa3ab" metalness={.6}/>
  <WallSurface at={[-.68,1,.02]} size={[.48,.06,.36]} color="#2b796e"/>
  <WallSurface at={[-.68,1.04,.03]} size={[.34,.018,.25]} color="#e5e9dc"/>
  <WallSurface at={[.68,1.03,.02]} size={[.43,.12,.36]} color="#264959"/>
  <UnifiedInteractable id="warehouse-fg-documents" label="Buka pemeriksaan dokumen pengiriman" onSelect={onSelect}>
   <Board at={[0,3.12,-.23]} title="DOKUMEN PENGIRIMAN" lines={['Cocokkan order, batch, jumlah, dan penerima.','Pilih panel untuk melihat contoh label pengiriman.']} width={3.95}/>
   <RoundedBox args={[.57,.26,.15]} position={[0,1.13,0]} radius={.035} smoothness={2}><meshStandardMaterial color="#135364"/></RoundedBox>
   <Text font={font} position={[0,1.13,.09]} fontSize={.075} color="white">BUKA DISPATCH</Text>
  </UnifiedInteractable>
 </group>;
}

export function WarehouseRoomDetails({room,state,open,onEnvironment,reading}:{room:'rm'|'fg';state:WmsState;open:(station:Station)=>void;onEnvironment:()=>void;reading?:Reading}){
 const held=state.lots.find(l=>l.id===(room==='rm'?'PM-S-OLD':'FG-H-01'))!,holdAt:V3=room==='rm'?[21,0,-.5]:[10,0,-6];
 return <group name="Reviewed warehouse zones and traceability labels">
  {room==='rm'?<>
   <Board at={[-24.69,2.06,-7.8]} rotation={Math.PI/2} title="PERIKSA MATERIAL MASUK" lines={['1. Cocokkan kemasan dan identitas lot.','2. Pindai label, lalu tempatkan di zona yang sesuai.']} width={5.5}/>
   <FloorBorder at={[-10,-.75]} width={6} depth={26.5} color="#cdb052"/><FloorBorder at={[22.1,10.5]} width={2.7} depth={11.6} color="#cdb052"/>
   <Board at={[-16,4.95,-16.95]} title="01  RECEIVING / PEMERIKSAAN" lines={['Cocokkan PO, pemasok, lot, jumlah dan wadah.','Barang baru diterima tidak langsung Released.']} width={7}/>
   <Board at={[-10,3.40,-5.05]} title="02  Q-RM-01 / KARANTINA" lines={['Belum boleh digunakan untuk produksi.','Sampling dan keputusan mutu: personel QC.']} color="#887136" width={4.4}/>
   <FloorBorder at={[-10,-3.75]} width={3.0} depth={2.4} color="#d4b455"/>
   <Board at={[21,3.3,16.5]} title="PM SEKUNDER → SECONDARY" lines={['Verifikasi artwork, jumlah dan penerima.','Jalur barang; bukan pintu personel.']} width={4.4}/>
   <Board at={[20,3.2,-16.1]} title="PM PRIMER → UJUNG KORIDOR" lines={['Blister / foil menuju Primary Packaging.','Transfer terkontrol; personel melalui Hub.']} width={5.4}/>
   {[-20.3,-11.8].map(x=><Bollard key={x} at={[x,0,-16.9]}/>)}
   <Board at={[-21,3.25,15.9]} title="JALUR PERSONEL / HUB" lines={['Ikuti marka biru di sisi gudang.','Hentikan aktivitas bila jalur tidak aman.']} width={4.1}/>
  </>:<>
   <Board at={[-8.3,4.25,-9.7]} title="FG RECEIVING / KARANTINA QA" lines={['Dokumen dari Secondary Packaging.','Tidak boleh dispatch sebelum pelulusan QA.']} width={5.2}/>
   <Board at={[6.5,4.25,9.65]} rotation={Math.PI} title="DISPATCH / PENGIRIMAN" lines={['Ambil FG Released sesuai urutan kedaluwarsa.','Periksa dokumen, kuantitas dan penerima.']} width={5.8}/>
   <Board at={[-13.68,2.55,-5.0]} rotation={Math.PI/2} title="STATUS BARANG JADI" lines={['Karantina menunggu keputusan QA.','Released dapat diproses. HOLD dipisahkan.']} width={4.2}/>
   <DocumentDesk onSelect={()=>open(dispatchDocuments)}/>
   <FloorBorder at={[6,5.75]} width={2.2} depth={2.0} color="#359c85"/>
  </>}
  <EnvironmentMonitor room={room} reading={reading} onSelect={onEnvironment}/>
  <FloorBorder at={[holdAt[0],holdAt[2]]} width={2.0} depth={1.8} color="#b8564f"/>
  <TrainingPalletModel lot={held} at={holdAt} onSelect={()=>open({id:room==='rm'?'pm-hold':'hold-fg',room,x:holdAt[0],z:holdAt[2],title:'HOLD / DILARANG DIKELUARKAN',detail:'Isolasi dan laporkan; keputusan mutu berwenang.',color:'#b8564f',lot:held.id})}/>
  <Board at={[holdAt[0],2.7,holdAt[2]-.7]} title="HOLD / AREA TERPISAH" lines={['Tidak boleh picking atau dispatch.','Baca identitas dan alasan penahanan.']} color="#8c433f" width={3.2}/>
  {/* Full labels are attached to actual dataset locations; other boxes remain illustrative packaging. */}
  {rackRows[room].flatMap(row=>state.lots.filter(l=>l.location.startsWith(row.id+'-')).map(lot=>{
   const bay=Math.max(0,Number(lot.location.split('-').slice(-1)[0])-1),x=row.x+Math.min(row.bays-1,bay)*2.9,z=row.z+.72;
   const station:Station={id:lot.kind==='RM'?'rm-pick':lot.kind==='PM_PRIMARY'?'pm-primary':lot.kind==='PM_SECONDARY'?'pm-secondary':'dispatch',room,x,z,title:'RAK '+lot.location,detail:'Verifikasi status dan identitas lot.',color:'#237f78',lot:lot.id};
   return <LotLabel key={lot.id} lot={lot} at={[x,1.25,z]} width={1.02} onSelect={()=>open(station)}/>;
  }))}
 </group>;
}
