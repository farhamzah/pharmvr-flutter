import {useLayoutEffect,useRef,type ReactNode} from 'react';
import {RoundedBox} from '@react-three/drei';
import {type Group,MathUtils} from 'three';
import UnifiedInteractable from '../../navigation/UnifiedInteractable';
import {usePresentationFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import {balanceDoorOpen,type BalanceCommand,type BalanceKind,type BalancePractice,type BalanceSide} from '../balancePractice';

export type BalanceModelControls={
 kind:BalanceKind;state:BalancePractice;active:boolean;command:(action:BalanceCommand)=>void;
};

export function BalanceTarget({demo,action,label,children}:{demo:BalanceModelControls;action:BalanceCommand;label:string;children:ReactNode}){
 if(!demo.active)return <>{children}</>;
 return <UnifiedInteractable ui id={'balance-'+demo.kind+'-'+action} label={label} onSelect={()=>demo.command(action)}>{children}</UnifiedInteractable>;
}

function Frame({at,size}:{at:[number,number,number];size:[number,number,number]}){
 return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color="#aab9be" roughness={.29} metalness={.76}/></mesh>;
}

function Glass({at,size}:{at:[number,number,number];size:[number,number,number]}){
 return <mesh position={at} raycast={()=>{}}><boxGeometry args={size}/>
  <meshStandardMaterial color="#a1d3db" transparent opacity={.17} roughness={.12} metalness={.22} depthWrite={false}/>
 </mesh>;
}

/** Each side travels independently. The front and top remain closed. */
function SlidingGlass({demo,side}:{demo:BalanceModelControls;side:BalanceSide}){
 const open=balanceDoorOpen(demo.state,side),left=side==='left',direction=left?-1:1,x=.224*direction;
 const leaf=useRef<Group>(null),target=open?-.27:0;
 useLayoutEffect(()=>{if(leaf.current)leaf.current.position.z=target;},[]);
 usePresentationFrame((_,dt)=>{
  const panel=leaf.current;
  if(panel&&Math.abs(panel.position.z-target)>.0003)panel.position.z=MathUtils.damp(panel.position.z,target,14,Math.min(.05,dt));
 });
 return <group ref={leaf} name={'LGTC.Weighing.GlassLeaf.'+side}>
  <Glass at={[x,.228,-.005]} size={[.008,.315,.270]}/>
  {[.068,.389].map(y=><Frame key={y} at={[x,y,-.005]} size={[.016,.012,.282]}/>)}
  <Frame at={[x,.228,.128]} size={[.013,.318,.018]}/>
  <BalanceTarget demo={demo} action={left?'guard-left':'guard-right'} label={(open?'Tutup kaca ':'Buka kaca ')+(left?'kiri untuk wadah':'kanan untuk bahan')}>
   <RoundedBox name={'LGTC.Weighing.GlassHandle.'+side} args={[.045,.084,.043]} position={[direction*.250,.235,.125]} radius={.009} smoothness={2}>
    <meshStandardMaterial color={left?'#257789':'#78602a'} roughness={.34} metalness={.32}/>
   </RoundedBox>
  </BalanceTarget>
 </group>;
}

export function BalanceDraftShield({demo}:{demo:BalanceModelControls}){
 return <group name="LGTC.Weighing.DraftShield">
  <RoundedBox args={[.453,.345,.061]} position={[0,.233,-.143]} radius={.013} smoothness={3}>
   <meshStandardMaterial color="#425862" roughness={.52} metalness={.35}/>
  </RoundedBox>
  <RoundedBox args={[.427,.025,.09]} position={[0,.405,-.122]} radius={.006} smoothness={2}>
   <meshStandardMaterial color="#9ba8ae" roughness={.38} metalness={.65}/>
  </RoundedBox>
  <Glass at={[0,.228,.148]} size={[.425,.32,.008]}/>
  <Glass at={[0,.394,-.012]} size={[.438,.007,.307]}/>
  <mesh position={[-.152,.251,.153]} rotation={[0,0,-.17]} raycast={()=>{}}>
   <planeGeometry args={[.023,.232]}/><meshBasicMaterial color="#e7f6fc" transparent opacity={.24} depthWrite={false}/>
  </mesh>
  {[-.145,.148].flatMap(z=>[-.223,.223].map(x=><Frame key={x+':'+z} at={[x,.229,z]} size={[.014,.332,.015]}/>))}
  {[.058,.395].map(y=><group key={y}>
   <Frame at={[0,y,.149]} size={[.458,.012,.018]}/>
   {[-.228,.228].map(x=><Frame key={x} at={[x,y,-.135]} size={[.022,.014,.559]}/>)}
  </group>)}
  <SlidingGlass demo={demo} side="left"/><SlidingGlass demo={demo} side="right"/>
 </group>;
}
