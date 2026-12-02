import {useLayoutEffect,useMemo,useRef,useState} from 'react';
import {CanvasTexture,SRGBColorSpace} from 'three';
import {segments,roomWalls,doors,frames} from '../rd-complex-r01/layout';
import {pilotWing,pilotEntry,pilotPartitions} from '../rd-complex-r01/wetBayPlan';
import {reception,receiving} from '../rd-complex-r01/facilityPlan';
import {analyticalLayout,analyticalBounds} from '../rd-complex-r01/analyticalPlan';
import {b07Hardware} from '../rd-complex-r01/B07Zones';
import {roomPlaces,processZones,pressPlace,type Place,type Point} from './places';

type Drawing={zones:boolean;pose:Point & {yaw:number};selected:Place;path:Point[]};
const roomLabels:Record<string,string[]>={reception:['Resepsionis'],receiving:['Penerimaan','sampel'],design:['Desain','formulasi'],pre:['Karakterisasi','bahan'],formulation:['Formulasi'],pilot:['Pengembangan','proses'],testing:['Pengujian','prototipe'],stability:['Stabilitas','dan arsip'],review:['Telaah dan','transfer teknologi']};
const zoneLabels=[['Persiapan'],['Granulasi','basah'],['Granulasi','kering'],['Cetak tablet'],['Pengisian','kapsul'],['Penyalutan'],['Rekayasa','partikel'],['Pengambilan','sampel']];
const zoneLabelSites=[[-5.3,-17.2],[-13,-16.2],[-23.7,-22.2],[-27.8,-26.5],[-25.8,-16.4],[-16.8,-27.4],[-14.1,-24.05],[-17.3,-19.7]];
function projection(zones:boolean){
  const width=800,height=zones?405:564;
  const bounds=zones?[-32,-.4,-30,-13]:[-32,analyticalLayout.active?27:12,-35,13];
  const s=Math.min((width-32)/(bounds[1]-bounds[0]),(height-24)/(bounds[3]-bounds[2]));
  const ox=(width-(bounds[0]+bounds[1])*s)/2,oy=(height-(bounds[2]+bounds[3])*s)/2;
  return {width,height,x:(v:number)=>ox+v*s,y:(v:number)=>oy+v*s};
}
function draw(canvas:HTMLCanvasElement,{zones,pose,selected,path}:Drawing,labels=true){
  const {width,height,x,y}=projection(zones);canvas.width=width;canvas.height=height;
  const s=x(1)-x(0),c=canvas.getContext('2d')!;
  const rect=(a:number,b:number,d:number,e:number,color:string)=>{c.fillStyle=color;c.fillRect(x(a),y(b),d*s,e*s);};
  const box=(b:{minX:number;maxX:number;minZ:number;maxZ:number},fill:string)=>rect(b.minX,b.minZ,b.maxX-b.minX,b.maxZ-b.minZ,fill);
  const label=(text:string,cx:number,cz:number,color:string,size:number)=>{c.fillStyle=color;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x(cx),y(cz));};
  const floor='#dfede6',ink='#234b4a';
  c.fillStyle='#f5f6f1';c.fillRect(0,0,canvas.width,canvas.height);
  rect(-11,-34,22,40,floor);box(reception,floor);box(receiving,floor);box(pilotWing,'#c3ded0');box(pilotEntry,'#c3ded0');
  if(analyticalLayout.active)box(analyticalBounds,floor);
  rect(-2,-25,4,31,'#fbefcf');
  for(const w of [...segments,...roomWalls(analyticalLayout.active),...pilotPartitions]){
    rect(w.x-w.w/2,w.z-w.d/2,Math.max(w.w,.13),Math.max(w.d,.13),ink);
  }
  for(const d of doors){
    const open=frames[d.id].progress>=.9;c.fillStyle=open?'#76b797':'#a35e30';
    const dx=d.vertical?.16:d.width,dz=d.vertical?d.width:.16;
    rect(d.x-dx/2,d.z-dz/2,dx,dz,c.fillStyle);
  }
  if(zones){
    for(const m of b07Hardware){const [a,b,d,e]=m.extent;rect(a,d,b-a,e-d,m.id==='xl'?'#bd6b23':'#86a89c');}
  }
  if(path.length>1){
    c.strokeStyle='#1b6f83';c.lineWidth=4;c.lineJoin='round';c.setLineDash([8,5]);c.beginPath();
    path.forEach((p,i)=>i?c.lineTo(x(p.x),y(p.z)):c.moveTo(x(p.x),y(p.z)));c.stroke();c.setLineDash([]);
  }
  if(labels)for(const p of zones?processZones:roomPlaces){label(p.code,p.marker.x,p.marker.z,ink,30);}
  const marker=selected.id==='xl'?pressPlace.marker:selected.marker;
  c.beginPath();c.moveTo(x(marker.x),y(marker.z));c.lineTo(x(marker.x),y(marker.z)-24);
  c.lineTo(x(marker.x)+17,y(marker.z)-19);c.lineTo(x(marker.x),y(marker.z)-13);
  c.fillStyle='#df8024';c.fill();c.strokeStyle='#673610';c.lineWidth=2;c.stroke();
  c.save();c.translate(x(pose.x),y(pose.z));c.rotate(-pose.yaw);c.beginPath();c.moveTo(0,-11);c.lineTo(8,7);c.lineTo(0,4);c.lineTo(-8,7);c.closePath();c.fillStyle='#1268a0';c.fill();c.lineWidth=2;c.strokeStyle='white';c.stroke();c.restore();
}
export function FloorPlan(props:Drawing){
  const frame=useRef<HTMLDivElement>(null);
  const [width,resize]=useState(720),[focus,setFocus]=useState<'here'|'target'|'all'>('here');
  const g=projection(props.zones),items=props.zones?processZones:roomPlaces;
  const overview=focus==='all'&&width<620;
  const drawnWidth=overview?width:width>=620?Math.max(width,focus==='all'?width:810):Math.max(width,780);
  const drawnHeight=drawnWidth*g.height/g.width;
  const anchor=focus==='here'&&(!props.zones||props.pose.x< -2&&props.pose.z< -14)?props.pose:props.selected.marker;
  useLayoutEffect(()=>{
    const el=frame.current;if(!el)return;
    const observer=new ResizeObserver(()=>resize(el.clientWidth));
    resize(el.clientWidth);observer.observe(el);return ()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{
    const el=frame.current;if(!el)return;
    el.scrollLeft=focus==='all'?0:g.x(anchor.x)/g.width*drawnWidth-el.clientWidth/2;
    el.scrollTop=focus==='all'?0:g.y(anchor.z)/g.height*drawnHeight-el.clientHeight/2;
  },[focus,props.zones,props.selected.id,width,drawnWidth,drawnHeight]);
  const src=useMemo(()=>{
    const canvas=document.createElement('canvas');draw(canvas,props,false);return canvas.toDataURL();
  },[props.zones,props.selected,props.pose.x,props.pose.z,props.pose.yaw,props.path.map(p=>p.x+','+p.z).join('|')]);
  return <div className="plan-reader">
    <div className="plan-controls" aria-label="Tampilan denah">
      {([['here','Posisi saya'],['target','Tujuan'],['all','Denah utuh']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={focus===id} onClick={()=>setFocus(id)}>{label}</button>)}
    </div>
    <div ref={frame} className={'plan-window'+(focus==='all'?' overview':'')} tabIndex={0} role="region" aria-label="Denah ruangan. Geser untuk melihat bagian lain.">
      <div className="plan-paper" style={{width:drawnWidth,height:drawnHeight}}>
        <img src={src} alt={props.zones?'Denah zona Ruang 04 dengan jalur berjalan':'Denah fasilitas R&D dengan dinding, pintu dan jalur berjalan'}/>
        {items.map((p,i)=>{
          const site=props.zones&&!overview?{x:zoneLabelSites[i][0],z:zoneLabelSites[i][1]}:p.marker;
          const lines=props.zones?zoneLabels[i]:roomLabels[p.id];
          return <span key={p.id} className={'plan-label'+(overview?' compact':'')} title={p.name}
            style={{left:g.x(site.x)/g.width*100+'%',top:g.y(site.z)/g.height*100+'%'}}>
              <b>{p.code}</b>{!overview&&lines.map(line=><span key={line}>{line}</span>)}</span>;
        })}
      </div>
    </div>
  </div>;
}
export function SpatialFloorPlan(props:Drawing){
  const texture=useMemo(()=>{const t=new CanvasTexture(document.createElement('canvas'));t.colorSpace=SRGBColorSpace;return t;},[]);
  useLayoutEffect(()=>{draw(texture.image,props);texture.needsUpdate=true;},[props,texture]);
  useLayoutEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh position={[0,-.29,.013]}><planeGeometry args={[1.48,props.zones?.75:1.02]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>;
}
