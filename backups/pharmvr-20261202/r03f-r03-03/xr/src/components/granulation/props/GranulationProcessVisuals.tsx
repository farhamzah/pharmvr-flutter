import {useLayoutEffect,useRef,useMemo,type RefObject} from 'react';
import {Color,DynamicDrawUsage,MathUtils,Object3D,type Group,type InstancedMesh,type Mesh,type MeshStandardMaterial} from 'three';
import {usePresentationFrame} from '../../../features/player-resume-r01/usePresentationFrame';

type Coordinates=[number,number,number];
const fraction=(value:number)=>value-Math.floor(value);
const none=()=>undefined;
const particleSeed=(_:unknown,index:number)=>({
 turn:index*2.399963,radius:Math.sqrt(fraction(index*.41421356+.17)),seed:fraction(index*.7548777+.08),
 phase:fraction(index*.61803399),depth:fraction(index*.5698403+.2),group:Math.floor(index/3)*2.399963,
});
const seeds=Array.from({length:154},particleSeed);
const fluidBedSeeds=Array.from({length:224},particleSeed);

/** Motion and material appearance only. The room and the Gallery retain their own process state. */
export function HsgCharge({running,binderAdded,impeller,chopper,growth,mixingSpeed=1,loadFraction}:{
 running:boolean;binderAdded:boolean;impeller:RefObject<Group>;chopper:RefObject<Group>;growth?:number;mixingSpeed?:number;loadFraction?:number;
}){
 const grains=useRef<InstancedMesh>(null),drops=useRef<InstancedMesh>(null),spray=useRef<Group>(null);
 const bed=useRef<MeshStandardMaterial>(null),charge=useRef({time:0,wet:0});
 const fill=loadFraction??.5;
 const bedHeight=loadFraction===undefined ? .082 : .026+fill*.23;
 const bedRadius=loadFraction===undefined ? .843 : .64+fill*.22;
 const particleCount=loadFraction===undefined?seeds.length:Math.round(28+fill*126);
 const kit=useMemo(()=>({
  particle:new Object3D(),color:new Color(),pale:new Color('#ede2c6'),dark:new Color('#c3a981'),
  warm:new Color('#b28655'),brown:new Color('#785330'),
 }),[]);
 function draw(){
  const layer=grains.current,dropLayer=drops.current;
  if(!layer||!dropLayer||!spray.current)return;
  const {time,wet}=charge.current,{particle,color,pale,dark,warm,brown}=kit;
  const blend=growth===undefined?MathUtils.smoothstep(wet,0,3.5):MathUtils.smoothstep(growth,0,.97);
  const blade=impeller.current?.rotation.y??0,cutter=chopper.current?.rotation.x??0;
  bed.current?.color.copy(dark).lerp(warm,blend*.82);
  layer.count=particleCount;
  for(let i=0;i<layer.count;i++){
   const grain=seeds[i],batch=seeds[Math.floor(i/3)*3];
   const powderTurn=grain.turn-time*(1.4+grain.seed*.35);
   const clumpTurn=batch.group-time*(1.39+batch.seed*.20);
   const powderRadius=.13+.62*grain.radius,clumpRadius=.15+.59*batch.radius;
   const x=MathUtils.lerp(Math.cos(powderTurn)*powderRadius,Math.cos(clumpTurn)*clumpRadius+.035*Math.cos(grain.turn),blend);
   const z=MathUtils.lerp(Math.sin(powderTurn)*powderRadius,Math.sin(clumpTurn)*clumpRadius+.037*Math.sin(grain.turn),blend);
   const wave=running?Math.max(0,Math.cos((Math.atan2(z,x)+blade)*3))**5:0;
   const nearCutter=running?Math.max(0,1-Math.hypot(x-.72,z-.13)/.26):0;
   const lift=wave*(.033+.13*grain.depth)+nearCutter*.070*blend*(1+Math.sin(cutter+grain.turn))*.5;
   const size=(.0085+grain.seed*.0115)*(1+blend*2.65)*(1-.24*nearCutter*blend);
   const spread=loadFraction===undefined?1:bedRadius/.843;
   const surface=loadFraction===undefined?-.239:-.392+bedHeight*(.63+Math.sqrt(1-Math.min(.99,Math.hypot(x,z)*spread/bedRadius)**2))+.009;
   particle.position.set(x*spread,surface+.048*(1-grain.radius)+lift+grain.depth*.025,z*spread);
   particle.scale.set(size,size*(.66+grain.depth*.31),size*.89);
   particle.rotation.set(grain.phase*7+time,powderTurn,grain.depth*3);
   particle.updateMatrix();
   layer.setMatrixAt(i,particle.matrix);
   layer.setColorAt(i,color.copy(pale).lerp(dark,grain.seed*.67).lerp(grain.depth>.55?warm:brown,blend*.87));
  }
  layer.instanceMatrix.needsUpdate=true;
  if(layer.instanceColor)layer.instanceColor.needsUpdate=true;
  const dosing=running&&binderAdded&&wet<1.85;
  spray.current.visible=dosing;
  if(dosing){
   for(let i=0;i<dropLayer.count;i++){
    const grain=seeds[i],fall=fraction(wet*2.0+grain.phase),spread=.036+fall*.12;
    particle.position.set(.50+spread*Math.cos(grain.turn),.35-.58*fall*fall,.08+spread*Math.sin(grain.turn));
    particle.scale.set(.014,.028+fall*.016,.014);
    particle.rotation.set(0,0,0);
    particle.updateMatrix();
    dropLayer.setMatrixAt(i,particle.matrix);
   }
   dropLayer.instanceMatrix.needsUpdate=true;
  }
 }
 useLayoutEffect(()=>{
  if(!binderAdded)charge.current.wet=0;
  grains.current?.instanceMatrix.setUsage(DynamicDrawUsage);
  drops.current?.instanceMatrix.setUsage(DynamicDrawUsage);
  draw();
 },[binderAdded,running,growth,loadFraction]);
 usePresentationFrame((_,dt)=>{
  if(!running)return;
  charge.current.time+=dt*mixingSpeed;
  if(binderAdded)charge.current.wet+=dt;
  draw();
 });
 return <group name="Granulation.HSG.Charge">
  <mesh name="Granulation.HSG.Bed" position={[0,loadFraction===undefined?-.345:-.392+bedHeight*.63,0]} scale={[bedRadius,bedHeight,bedRadius]} raycast={none}>
   <sphereGeometry args={[1,29,10]}/><meshStandardMaterial ref={bed} color="#d9c6a3" roughness={.94}/>
  </mesh>
  <instancedMesh name="Granulation.HSG.Grains" ref={grains} args={[undefined,undefined,seeds.length]} frustumCulled={false} raycast={none}>
   <icosahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={.88}/>
  </instancedMesh>
  <group name="Granulation.HSG.Binder" ref={spray} visible={false}>
   <instancedMesh ref={drops} args={[undefined,undefined,24]} frustumCulled={false} raycast={none}>
    <icosahedronGeometry args={[1,0]}/><meshBasicMaterial color="#b9dfea" transparent opacity={.79} depthWrite={false}/>
   </instancedMesh>
  </group>
 </group>;
}

/** Keep the loaded bed on the distributor, with lifted material returning along the chamber wall. */
export function GalleryFluidBed({running,loadFraction,dryingProgress,airflow}:{
 running:boolean;loadFraction:number;dryingProgress:number;airflow:number;
}){
 const grains=useRef<InstancedMesh>(null),bed=useRef<Mesh>(null),surface=useRef<MeshStandardMaterial>(null);
 const motion=useRef({time:0,air:0});
 const kit=useMemo(()=>({
  grain:new Object3D(),tone:new Color(),wet:new Color('#8f6848'),dry:new Color('#dec49a'),
 }),[]);
 const count=Math.round(48+loadFraction*190);
 const dry=MathUtils.clamp(dryingProgress,0,1);
 function draw(){
  const mesh=grains.current;
  if(!mesh||!bed.current||!surface.current)return;
  const {time,air}=motion.current,{grain,tone,wet,dry:dryColor}=kit;
  const thickness=(.035+loadFraction*.35)*(1-.14*dry);
  const expansion=air*(1.13-.37*loadFraction);
  const radius=.66+.31*loadFraction;
  bed.current.scale.set(radius,thickness*(1+.57*air),radius);
  bed.current.position.y=thickness*.64;
  surface.current.color.copy(wet).lerp(dryColor,dry);
  mesh.count=count;
  for(let i=0;i<count;i++){
   const seed=fluidBedSeeds[i];
   const phase=fraction(seed.phase+time*(.45+.21*seed.depth));
   const peak=Math.sin(phase*Math.PI);
   const returnSide=MathUtils.smoothstep(phase,.29,.85);
   const angle=seed.turn+air*.22*Math.sin(time*2.6+seed.depth*9);
   const circulating=MathUtils.lerp(.12+.4*seed.radius,.59+.34*seed.radius,returnSide);
   const r=MathUtils.lerp(seed.radius*radius,circulating,air);
   const bedTop=thickness*(.64+Math.sqrt(1-seed.radius**2)*(1+.57*air));
   const settled=bedTop+.013+.026*seed.depth;
   const lift=peak*(.32+.67*seed.seed)*expansion;
   const size=(.015+.024*seed.seed)*(1-.10*dry);
   grain.position.set(Math.cos(angle)*r,settled+lift,Math.sin(angle)*r);
   grain.scale.set(size,size*(.61+.41*seed.depth),size*.91);
   grain.rotation.set(seed.phase*7+time*air,seed.turn,time*air*1.6);
   grain.updateMatrix();
   mesh.setMatrixAt(i,grain.matrix);
   mesh.setColorAt(i,tone.copy(wet).lerp(dryColor,Math.min(.16+dry*.53+seed.depth*.30,1)).multiplyScalar(.80+seed.seed*.32));
  }
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 useLayoutEffect(()=>{
  grains.current?.instanceMatrix.setUsage(DynamicDrawUsage);
  draw();
 },[loadFraction,dryingProgress]);
 usePresentationFrame((_,dt)=>{
  if(!running&&motion.current.air===0)return;
  const target=running?MathUtils.clamp(airflow*.84,.29,1):0;
  motion.current.air=MathUtils.damp(motion.current.air,target,running?2.4:4.2,dt);
  if(!running&&motion.current.air<.002)motion.current.air=0;
  motion.current.time+=dt*motion.current.air;
  draw();
 });
 return <group position={[0,1.65,0]} name="Granulation.FBD.Bed">
  <mesh ref={bed} name="Granulation.FBD.BedSurface" raycast={none}>
   <sphereGeometry args={[1,30,12]}/><meshStandardMaterial ref={surface} color="#aa845d" roughness={.96}/>
  </mesh>
  <instancedMesh name="Granulation.FBD.Grains" ref={grains} args={[undefined,undefined,fluidBedSeeds.length]} frustumCulled={false} raycast={none}>
   <icosahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={.92}/>
  </instancedMesh>
 </group>;
}

export function FluidizingGranules({running,settled,dryingProgress,airflow=1}:{
 running:boolean;settled:boolean;dryingProgress?:number;airflow?:number;
}){
 const mesh=useRef<InstancedMesh>(null),bed=useRef<MeshStandardMaterial>(null),time=useRef(0);
 const kit=useMemo(()=>({grain:new Object3D(),tone:new Color(),wet:new Color('#977654'),dry:new Color('#d9c7a1')}),[]);
 function draw(){
  if(!mesh.current)return;
  const {grain,tone,wet,dry}=kit,seconds=time.current;
  const drying=dryingProgress===undefined?MathUtils.smoothstep(seconds,0,6):MathUtils.clamp(dryingProgress,0,1);
  bed.current?.color.copy(wet).lerp(dry,drying);
  for(let i=0;i<mesh.current.count;i++){
   const seed=seeds[i],lift=running?fraction(seed.phase+seconds*airflow*(.51+seed.depth*.17)):0;
   const a=seed.turn+seconds*1.17,r=.11+seed.radius*(.8+lift*.17);
   const size=(.018+seed.seed*.020)*(1-drying*.12);
   grain.position.set(Math.cos(a)*r,.07+lift*(.55+airflow)+(1-seed.radius)*.09,Math.sin(a)*r);
   grain.scale.set(size,size*(.65+seed.depth*.31),size*.86);
   grain.rotation.set(a,seed.phase*6.28,seconds*2);
   grain.updateMatrix();
   mesh.current.setMatrixAt(i,grain.matrix);
   mesh.current.setColorAt(i,tone.copy(wet).lerp(dry,.19+drying*.67+seed.seed*.12));
  }
  mesh.current.instanceMatrix.needsUpdate=true;
  if(mesh.current.instanceColor)mesh.current.instanceColor.needsUpdate=true;
 }
 useLayoutEffect(draw,[running,dryingProgress]);
 usePresentationFrame((_,dt)=>{if(running){time.current+=dt;draw();}});
 return <group position={[0,1.62,0]} visible={running||settled} name="Granulation.FBD.Bed">
  <mesh position={[0,.013,0]} scale={[.91,.124,.91]} raycast={none}>
   <sphereGeometry args={[1,24,10]}/><meshStandardMaterial ref={bed} color="#a58a67" roughness={.94}/>
  </mesh>
  <instancedMesh ref={mesh} args={[undefined,undefined,117]} name="Granulation.FBD.Grains" frustumCulled={false} raycast={none}>
   <icosahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={.88}/>
  </instancedMesh>
 </group>;
}

export function FilterDust(){
 const ref=useRef<InstancedMesh>(null),age=useRef(0);
 const grain=useMemo(()=>new Object3D(),[]);
 usePresentationFrame((_,dt)=>{
  const mesh=ref.current;
  if(!mesh)return;
  age.current+=dt;
  for(let i=0;i<mesh.count;i++){
   const {phase,seed,turn}=seeds[i],drop=Math.max(0,age.current-.55*phase);
   grain.position.set(.66*Math.sin(turn),3.38-Math.min(drop*drop*1.34,1.72),.32+.20*Math.cos(turn));
   grain.scale.setScalar(age.current<.55*phase?0:.012+.010*seed);
   grain.updateMatrix();mesh.setMatrixAt(i,grain.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 });
 return <instancedMesh ref={ref} name="Granulation.FBD.FilterDust" args={[undefined,undefined,27]} frustumCulled={false} raycast={none}>
  <icosahedronGeometry args={[1,0]}/><meshStandardMaterial color="#e6d3a7" roughness={.88}/>
 </instancedMesh>;
}

export function SieveGranules({wet,position,flow=1,opening=1,oversize=0}:{
 wet:boolean;position:Coordinates;flow?:number;opening?:number;oversize?:number;
}){
 const grains=useRef<InstancedMesh>(null),time=useRef(0);
 const part=useMemo(()=>new Object3D(),[]);
 usePresentationFrame((_,dt)=>{
  const mesh=grains.current;
  if(!mesh)return;
  time.current+=dt*flow;
  for(let i=0;i<mesh.count;i++){
   const seed=seeds[i],step=fraction(seed.phase+time.current*.85);
   const weaves=Math.sin(time.current*13+seed.turn)*.037;
   const held=seed.radius<oversize;
   const travel=held?Math.min(step,.29):step,afterScreen=travel>.36;
   const radius=afterScreen?((wet ? .029 : .017)+seed.seed*.021)*opening:(wet ? .078 : .055)+seed.seed*.019;
   part.position.set((seed.depth-.5)*.68+weaves,.22-travel*.78,.159+travel*.25+seed.seed*.11);
   part.rotation.set(step*6+seed.turn,seed.turn,seed.phase*4);
   part.scale.set(radius,radius*(wet ? .68 : .64),radius*(.75+seed.seed*.31));
   part.updateMatrix();
   mesh.setMatrixAt(i,part.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 });
 return <group position={position}>
  <instancedMesh ref={grains} args={[undefined,undefined,48]} name={wet?'Granulation.Wet.Flow':'Granulation.Dry.Flow'} frustumCulled={false} raycast={none}>
   <icosahedronGeometry args={[1,0]}/><meshStandardMaterial color={wet?'#ac7b4f':'#d6b88b'} roughness={.91}/>
  </instancedMesh>
 </group>;
}

