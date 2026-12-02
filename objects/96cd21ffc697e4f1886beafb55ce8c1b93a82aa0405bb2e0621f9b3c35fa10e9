import {useLayoutEffect,useRef} from 'react';
import {Line} from '@react-three/drei';
import {Interactive} from '@react-three/xr';
import {PremiumActionButton} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {pressPartOrientations,tabletPressPart,tabletPressParts,type PressPartTurn,type TabletPressInspection} from './tabletPressParts';

type Props={
 inspection?:TabletPressInspection;
 onSelect:(part:TabletPressInspection)=>void;
};

export function TabletPressHotspots({inspection,onSelect}:Props){
 const marker=(id:TabletPressInspection,label:string,position:[number,number,number],width:number)=>
  <Interactive key={id} onSelect={()=>onSelect(id)}>
   <group position={position} name={'LGTC.Press.hotspot.'+id}
    onClick={event=>{if(event.delta<6){event.stopPropagation();onSelect(id);}}}>
    <CanvasSign text={label} width={width} height={.27} position={[0,0,.01]} bg="#10445b" fg="#fbffff"/>
    <mesh position={[0,0,.019]}>
     <planeGeometry args={[width,.30]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
    </mesh>
   </group>
  </Interactive>;
 if(!inspection)return marker('overview','Bagian mesin',[0,1.92,1.23],1.24);
 return <>{tabletPressParts.map(part=><group key={part.id}>
  <Line points={[[...part.target],[...part.marker]]} color="#77dce7" lineWidth={1} depthWrite={false} depthTest={false} raycast={()=>{}}/>
  {marker(part.id,part.label,[...part.marker],1.12)}
 </group>)}</>;
}

export function TabletPressPartsPanel({inspection,onSelect,onClose,onTurn}:Required<Props>&{
 onClose:()=>void;onTurn:(command:PressPartTurn)=>void;
}){
 const panel=useRef<HTMLElement>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const part=tabletPressPart(inspection);
 useLobbyDialogFocus(true,'.lgtc-press-panel');
 useLayoutEffect(()=>{
  if(panel.current)panel.current.scrollTop=0;
  if(inspection!=='overview')heading.current?.focus({preventScroll:true});
 },[inspection]);
 return <div className="lgtc-mixing-dock lgtc-press-dock">
  <section ref={panel} className="lgtc-mixing-panel lgtc-press-panel" role="dialog" aria-modal="true" aria-label="Bagian mesin tablet"
   data-lobby-dialog data-presentation-menu onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
   <header className="lgtc-mixing-header">
    <div><p>Rotary Tablet Press</p><h2>Bagian mesin tablet</h2></div>
    <div className="lgtc-mixing-header-actions"><PremiumActionButton onAction={onClose}>Tutup</PremiumActionButton></div>
   </header>
   {part?<div className="lgtc-press-detail">
    <div className="lgtc-press-reading" aria-live="polite">
     <span className="lgtc-press-phase">{part.phase}</span>
     <h3 ref={heading} tabIndex={-1}>{part.name}</h3>
     <dl>
      <div><dt>Fungsi</dt><dd>{part.use}</dd></div>
      <div><dt>Amati</dt><dd>{part.look}</dd></div>
     </dl>
    </div>
    <p className="lgtc-press-hint">Seret model untuk melihat dari sisi lain.</p>
    <div className="lgtc-press-orbit" role="group" aria-label="Sudut pandang model">
     {pressPartOrientations.map(action=><PremiumActionButton key={action.id} aria-label={action.label} title={action.label}
      onAction={()=>onTurn(action.id)}>{action.symbol}</PremiumActionButton>)}
    </div>
   </div>:<p className="lgtc-mixing-note lgtc-press-reading">Pilih label pada mesin atau nama bagian untuk melihat model 3D dan fungsinya.</p>}
   <div className="lgtc-mixing-choose lgtc-press-list" role="group" aria-label="Pilih bagian">
    <PremiumActionButton aria-pressed={inspection==='overview'} onAction={()=>onSelect('overview')}>Seluruh mesin</PremiumActionButton>
    {tabletPressParts.map(item=><PremiumActionButton key={item.id} aria-pressed={inspection===item.id}
     onAction={()=>onSelect(item.id)}>{item.label}</PremiumActionButton>)}
   </div>
  </section>
 </div>;
}
