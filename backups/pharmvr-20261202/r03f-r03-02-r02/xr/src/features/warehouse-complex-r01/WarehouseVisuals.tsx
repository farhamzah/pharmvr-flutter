import {useEffect,useMemo} from 'react';
import {RoundedBox} from '@react-three/drei';
import {WarehouseText as Text} from './WarehouseText';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {WmsState} from './wms';
import {rackRows,type Room} from './layout';
import {warehouseSurface} from './warehouseSurfaces';
import {RackRow} from './retained/WarehouseRacks';
import type {MaterialData} from '../../stores/useWarehouseStore';

const navy='#07304c',cyan='#38dce0',font='/assets/fonts/Inter.woff';
type V3=[number,number,number];
type Solid={at:V3;size:V3;color:string;kind?:'drum';finish?:'kraft'|'plastic'|'wood';rotation?:number};

/** Static warehouse decoration is batched by material. It has no inventory, input or authority. */
function Solids({parts,name}:{parts:Solid[];name:string}){
 const batches=useMemo(()=>{
  const groups=new Map<string,{color:string;finish?:Solid['finish'];parts:THREE.BufferGeometry[]}>();
  for(const part of parts){
   const key=part.color+':'+(part.finish||'');
   let list=groups.get(key);if(!list){list={color:part.color,finish:part.finish,parts:[]};groups.set(key,list);}
   const geo=part.kind==='drum'?new THREE.CylinderGeometry(.5,.5,1,16):new THREE.BoxGeometry(1,1,1);
   geo.scale(...part.size);if(part.rotation)geo.rotateY(part.rotation);geo.translate(...part.at);list.parts.push(geo);
  }
  return [...groups.values()].map(group=>{const geometry=mergeGeometries(group.parts)!;group.parts.forEach(g=>g.dispose());return{geometry,color:group.color,finish:group.finish};});
 },[parts]);
 useEffect(()=>()=>batches.forEach(b=>b.geometry.dispose()),[batches]);
 return <group name={name}>{batches.map((b,i)=><mesh key={i} geometry={b.geometry} castShadow receiveShadow raycast={()=>null}>
  <meshStandardMaterial color={b.color} roughness={b.finish==='kraft'?.88:b.finish==='wood'?.68:.4} metalness={b.finish?0:.18} {...(b.finish?warehouseSurface(b.finish):{})}/>
 </mesh>)}</group>;
}

export function Trim({at,size,color=cyan}:{at:V3;size:V3;color?:string}){return <mesh position={at}><boxGeometry args={size}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>;}

export function CubeMark({at,scale=.32}:{at:V3;scale?:number}){
 const geometry=useMemo(()=>new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <group position={at} scale={scale} rotation={[.42,.65,0]}><lineSegments geometry={geometry}><lineBasicMaterial color={cyan} toneMapped={false}/></lineSegments></group>;
}

function canvasTexture(draw:(ctx:CanvasRenderingContext2D,w:number,h:number)=>void,width=2048,height=1024){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d')!;draw(ctx,width,height);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}
function label(c:CanvasRenderingContext2D,text:string,x:number,y:number,size=30,color='#eafaff',weight=500){c.fillStyle=color;c.font=`${weight} ${size}px Arial,sans-serif`;c.fillText(text,x,y);}
function rounded(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,stroke?:string,r=18){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function line(c:CanvasRenderingContext2D,points:number[][],color:string,width=3){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();}

export function HubDashboard({state}:{state:WmsState}){
 const texture=useMemo(()=>canvasTexture((c,w,h)=>{
  const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0c3454');bg.addColorStop(1,'#031526');c.fillStyle=bg;c.fillRect(0,0,w,h);
  label(c,'WMS  /  MATERIAL OPERATIONS',60,88,41,'#e9fcff',700);
  rounded(c,1500,35,490,72,'#113d51','#20596b');label(c,'SIM-TAB-001  |  LATIHAN',1530,82,29,'#90eeec',600);
  line(c,[[60,120],[1980,120]],'#20536a');
  rounded(c,54,165,560,650,'#08263c','#23617b');rounded(c,644,165,780,650,'#08263c','#23617b');rounded(c,1454,165,540,650,'#08263c','#23617b');
  label(c,'Status material',88,220,33,'#e4f8ff',700);
  const released=state.lots.filter(l=>l.status==='RELEASED'||l.status==='FG_RELEASED').length;
  const quarantine=state.lots.filter(l=>l.status.includes('QUARANTINE')).length;
  const hold=state.lots.filter(l=>l.status==='HOLD'||l.status==='REJECTED').length;
  const remaining=state.lots.length-released-quarantine-hold;
  const nums=[released,quarantine,hold,remaining],colors=['#44d3a1','#efc153','#e1837b','#439dd3'];
  let angle=-Math.PI/2;nums.forEach((n,i)=>{c.beginPath();c.arc(325,425,133,angle,angle+n/state.lots.length*Math.PI*2-.022);c.strokeStyle=colors[i];c.lineWidth=43;c.stroke();angle+=n/state.lots.length*Math.PI*2;});
  label(c,String(state.lots.length),277,432,70,'white',700);label(c,'LOT LATIHAN',239,476,24,'#9fc6d7');
  ['Released','Karantina','Hold / Reject','Penerimaan'].forEach((t,i)=>{const x=i%2?350:98,y=647+Math.floor(i/2)*92;rounded(c,x,y-27,20,20,colors[i],undefined,4);label(c,t,x+32,y-6,25,'#c7e1ec');label(c,String(nums[i]),x+32,y+28,30,'white',700);});
  label(c,'Alur material terkontrol',680,220,33,'#e4f8ff',700);
  const nodes=[['RM','Bahan awal'],['WEIGHING','Penimbangan'],['PRODUCTION','Produksi'],['FG','Produk jadi']];
  nodes.forEach(([top,sub],i)=>{const x=695+i*178;rounded(c,x,326,141,144,'#0f3b56','#297b94',13);
   line(c,[[x+43,372],[x+70,353],[x+98,371],[x+70,390],[x+43,372],[x+43,410],[x+70,429],[x+98,410],[x+98,371]],'#62dfe5',4);
   line(c,[[x+70,390],[x+70,429]],'#62dfe5',4);label(c,top,x+10,510,top.length>8?21:27,'#f0fbff',700);label(c,sub,x+6,548,21,'#9dc4d5');
   if(i<3){line(c,[[x+147,394],[x+171,394],[x+164,386]],'#53e3cf',5);line(c,[[x+171,394],[x+164,402]],'#53e3cf',5);}
  });
  label(c,'PM PRIMER',681,663,27,'#65cbe6',700);label(c,'Ujung koridor > Primary Packaging',681,707,27,'#c7e1ec');
  label(c,'PM SEKUNDER',681,758,27,'#65cbe6',700);label(c,'Secondary Packaging',1002,758,27,'#c7e1ec');
  label(c,'Aktivitas gudang',1490,220,33,'#e4f8ff',700);
  ['Penerimaan & pemeriksaan','Segregasi status','Penyimpanan / putaway','Picking & transfer','FG / dokumen pengiriman'].forEach((t,i)=>{const y=318+i*88;c.beginPath();c.arc(1512,y-10,12,0,Math.PI*2);c.strokeStyle='#50c3d0';c.lineWidth=3;c.stroke();label(c,String(i+1),1505,y-3,18,'#8be7ea',700);label(c,t,1546,y,25,'#d9edf6');});
  rounded(c,54,865,1940,94,'#102f43');label(c,'DATA SINTETIS LOKAL  |  Status awal fixture. Pelulusan mutu tetap mengikuti kewenangan QA.',88,922,28,'#b1d1de');
 }),[state]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <group position={[0,2.25,-6.07]} name="Reference WMS dashboard">
  <RoundedBox args={[6.82,2.58,.12]} radius={.1} smoothness={3}><meshStandardMaterial color="#071d30" roughness={.3} metalness={.35}/></RoundedBox>
  <mesh position={[0,0,.071]}><planeGeometry args={[6.55,2.32]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  <Trim at={[0,1.26,.073]} size={[6.6,.024,.025]}/><Trim at={[0,-1.26,.073]} size={[6.6,.024,.025]}/>
  {[-3.36,3.36].map(x=><Trim key={x} at={[x,0,.07]} size={[.024,2.46,.025]}/>)}
 </group>;
}

function facility(c:CanvasRenderingContext2D){
 rounded(c,48,110,1220,790,'#143d4a','#3d8790',22);
 c.fillStyle='#356b59';c.fillRect(74,136,1168,738);
 // An illustrative site schematic, rather than a false live camera or asset screenshot.
 line(c,[[100,710],[1180,710]],'#8da7a7',77);line(c,[[650,170],[650,840]],'#8da7a7',71);
 line(c,[[100,710],[1180,710]],'#e7d19a',3);line(c,[[650,170],[650,840]],'#e7d19a',3);
 function building(x:number,y:number,w:number,h:number,name:string){
  c.fillStyle='#154b53';c.fillRect(x+14,y+20,w,h);c.fillStyle='#d4e8e8';c.fillRect(x,y,w,h);
  c.fillStyle='#7ab4c6';c.fillRect(x+10,y+10,w-20,h-24);c.fillStyle='#e5f4f2';c.fillRect(x+22,y+22,w-44,h-48);
  c.fillStyle='#156185';c.fillRect(x,y+h-15,w,15);label(c,name,x+20,y+h/2+5,27,'#164d66',700);
 }
 building(145,217,355,145,'GUDANG RM / PM');building(756,217,350,145,'GUDANG FG');building(375,492,555,145,'WAREHOUSE OPERATIONS HUB');
 for(let i=0;i<9;i++){c.fillStyle=i%2?'#51906b':'#40805b';c.beginPath();c.arc(156+i*118,812,19,0,Math.PI*2);c.fill();}
 label(c,'FACTORY LOBBY',517,850,27,'#d1eeea',700);
 line(c,[[647,782],[647,655]],'#4ce4dd',10);line(c,[[627,679],[647,655],[667,679]],'#4ce4dd',10);
}
export function MapConsole({onSelect}:{onSelect:()=>void}){
 const texture=useMemo(()=>canvasTexture((c,w,h)=>{
  c.fillStyle='#05243c';c.fillRect(0,0,w,h);label(c,'PETA FASILITAS  /  WMS',55,71,38,'#c5fbfc',700);facility(c);
  ['Peta Gudang','Alur Material','Stok & Lokasi','Skenario Latihan'].forEach((s,i)=>{const y=140+i*185;rounded(c,1320,y,670,140,'#104766','#2bb5c5',24);label(c,String(i+1).padStart(2,'0'),1353,y+87,43,'#50dfdf',700);label(c,s,1455,y+85,37,'#f2fbff',600);});
  label(c,'SKEMA ORIENTASI  |  SENTUH UNTUK MEMBUKA',62,970,27,'#94c5d4');
 }),[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <group position={[0,0,.3]} name="Reference angled map console">
  <RoundedBox position={[0,.09,0]} args={[2.75,.18,1.12]} radius={.06} smoothness={3}><meshStandardMaterial color="#303d43" roughness={.28} metalness={.7}/></RoundedBox>
  <mesh position={[0,.45,0]} rotation={[0,Math.PI/4,0]} scale={[1.58,1,.81]}><cylinderGeometry args={[.91,.73,.64,4]}/><meshStandardMaterial color={navy} roughness={.29} metalness={.27}/></mesh>
  <Trim at={[0,.17,.564]} size={[2.42,.025,.025]}/>
  <CubeMark at={[0,.49,.54]} scale={.29}/>
  <group position={[0,1.01,0]} rotation={[-1.29,0,0]}>
   <RoundedBox args={[3.38,1.48,.14]} radius={.065} smoothness={3}><meshStandardMaterial color="#b9cacf" roughness={.23} metalness={.7}/></RoundedBox>
   <mesh position={[0,0,.078]}><planeGeometry args={[3.12,1.28]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  </group>
 </group>;
}

function loadParts(bays:number,kind:'RM'|'PM'|'FG'):Solid[]{
 const parts:Solid[]=[];
 for(let b=0;b<bays;b++)for(const y of [.22,1.92,3.62,5.32])for(const dx of [-.69,.69]){
  const x=b*2.9+dx;
  parts.push({at:[x,y,0],size:[1.22,.10,.98],color:'#7f6750',finish:'wood'});
  for(const support of [-.46,0,.46])parts.push({at:[x+support,y-.065,0],size:[.14,.11,.95],color:'#65523f',finish:'wood'});
  if(kind==='RM'&&(b%2===0)){
   for(const xx of [-.28,.28])for(const zz of [-.24,.24]){
    parts.push({at:[x+xx,y+.49,zz],size:[.48,.87,.48],color:b%3?'#d5dfe0':'#236e9e',kind:'drum'});
    for(const yy of [.15,.71])parts.push({at:[x+xx,y+yy,zz],size:[.50,.028,.50],color:'#9aaeb6',kind:'drum'});
    parts.push({at:[x+xx,y+.51,zz+.246],size:[.26,.20,.008],color:'#f2f4e9'});
   }
  }else{
   for(const xx of [-.29,.29])for(const yy of [.30,.81]){
    const white=kind==='RM';
    parts.push({at:[x+xx,y+yy,0],size:[.55,.49,.86],color:white?'#dce3df':b%2?'#b7a07f':'#b6956d',finish:white?'plastic':'kraft'});
    parts.push({at:[x+xx,y+yy+.249,0],size:[.075,.006,.85],color:'#c4af8b'});
    parts.push({at:[x+xx,y+yy,.435],size:[.26,.16,.007],color:'#eff1e9'});
    parts.push({at:[x+xx+.06,y+yy-.035,.441],size:[.13,.025,.004],color:'#52666c'});
   }
  }
 }
 return parts;
}
export function RackCargo({bays,kind}:{bays:number;kind:'RM'|'PM'|'FG'}){
 const parts=useMemo(()=>loadParts(bays,kind),[bays,kind]);return <Solids parts={parts} name={'Illustrative training rack loads '+kind}/>;
}

const previewMaterials:MaterialData[]=[];
export function PortalStock({fg=false}:{fg?:boolean}){
 const room=fg?'fg':'rm',rows=rackRows[room].slice(0,2);
 return <group name={'Doorway storage '+room}>
  {rows.map((row,index)=><group key={row.id} position={[index===0?-1.56:1.56,0,index===0?-2.55:-3.92]} rotation={[0,index===0?Math.PI/2:-Math.PI/2,0]} scale={[.93,fg?.62:.74,.85]}>
   <RackRow id={row.id} position={[0,0,0]} bayCount={1} materials={previewMaterials} optimized/>
   <RackCargo bays={1} kind={fg?'FG':row.id==='RM-A'?'RM':'PM'}/>
  </group>)}
  <mesh position={[0,-.035,-3.5]}><boxGeometry args={[5,.07,7]}/><meshStandardMaterial color="#acbfc2" roughness={.32} metalness={.15}/></mesh>
  <mesh position={[0,2.3,-6.5]}><boxGeometry args={[5,4.6,.12]}/><meshStandardMaterial color="#d5e1e1"/></mesh>
  {[-2.45,2.45].map(x=><mesh key={x} position={[x,2.3,-3.62]}><boxGeometry args={[.10,4.6,5.74]}/><meshStandardMaterial color="#c6d1d3" roughness={.64}/></mesh>)}
  {[-1,1].map(x=><Trim key={x} at={[x,.015,-3.4]} size={[.045,.012,6.6]} color={fg?'#49ac93':'#edc54b'}/>)}
  <Text font={font} position={[0,3.06,-6.4]} fontSize={.32} color={navy} maxWidth={3.35} textAlign="center">{fg?'FG · KARANTINA / RELEASED':'BAHAN AWAL / BAHAN KEMAS'}</Text>
 </group>;
}

export function LogisticsDetails({room}:{room:'rm'|'fg'}){
 const rows=rackRows[room];
 const cage=useMemo(()=>{
  const p:Solid[]=[];const width=1.98,depth=1.15;
  for(const x of [-width/2,width/2]){
   p.push({at:[x,1.39,0],size:[.055,2.78,depth],color:'#b69732'});
   for(let z=-depth/2;z<=depth/2;z+=.12)p.push({at:[x,1.39,z],size:[.017,2.75,.017],color:'#626d6a'});
  }
  for(let x=-width/2;x<=width/2;x+=.12)p.push({at:[x,1.39,-depth/2],size:[.017,2.75,.017],color:'#626d6a'});
  for(const y of [.13,1.1,2.08,2.76])p.push({at:[0,y,-depth/2],size:[width,.024,.024],color:'#6c7670'});
  return p;
 },[]);
 return <group name="Reference logistics visual details">
  <group scale={[1,room==='fg'?.77:1,1]}>{rows.map(row=><group key={row.id} position={[row.x,0,row.z]}>
   <RackCargo bays={row.bays} kind={room==='fg'?'FG':row.id==='RM-A'?'RM':'PM'}/>
   <group position={[Math.min(5.8,(row.bays-1)*2.9),6.42,.65]}>
    <RoundedBox args={[4.1,.70,.09]} radius={.05} smoothness={2}><meshStandardMaterial color={navy} roughness={.45}/></RoundedBox>
    <Text font={font} position={[0,.10,.06]} fontSize={.22} color="white">{row.id==='RM-A'?'RM  /  BAHAN AWAL':row.id==='PM-P'?'PM PRIMER':row.id==='PM-S'?'PM SEKUNDER':row.id==='FG-Q'?'FG  /  KARANTINA':'FG  /  RELEASED'}</Text>
    <Text font={font} position={[0,-.17,.06]} fontSize={.09} color="#a8cdd8">VISUAL LATIHAN · STATUS LOT PADA WMS</Text>
   </group>
  </group>)}</group>
  {room==='rm'&&<group position={[-15.4,0,-3.5]}><Solids parts={cage} name="Quarantine open-front wire segregation"/>
   <RoundedBox args={[2.3,.44,.08]} position={[0,2.91,.1]} radius={.03} smoothness={2}><meshStandardMaterial color="#b29a4d"/></RoundedBox>
   <Text font={font} position={[0,2.91,.15]} fontSize={.15} color="#182f37">KARANTINA / QC</Text>
  </group>}
 </group>;
}
