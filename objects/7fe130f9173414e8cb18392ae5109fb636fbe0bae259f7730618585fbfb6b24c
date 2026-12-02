import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {CatmullRomCurve3,Color,DoubleSide,LatheGeometry,MeshStandardMaterial,Object3D,TubeGeometry,Vector2,Vector3,type Group,type InstancedMesh} from 'three';
import {WorldLabel} from '../factory-room-review-r01/leaf/ppic/WorldUI';
import {Body,Castor,TubeSection,dark,enamel,pilotMetal,seal,skin,trim,type Pt} from '../rd-complex-r01/PilotMetal';
import {Blocks,type Block} from '../../components/lobby/AtriumPrimitives';
import {ServiceFittings,type Fitting} from '../rd-complex-r01/ServiceFittings';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import type {GalleryRun} from '../learning-gallery-r01/galleryEquipment';
import {granulationLoadFraction} from '../learning-gallery-r01/granulationPractice';
import {fluidBedAirStatus, trolleyOffset} from './privateFbd';

const blue=pilotMetal('#276778',.38,.32),red=pilotMetal('#96392c',.36,.27),cloth=pilotMetal('#c6c4ad',.90,.025);
const amber=pilotMetal('#ce9d51',.43,.25),grain=pilotMetal('#b8a078',.93,.04);
const glazing=new MeshStandardMaterial({color:'#a9d2d7',transparent:true,opacity:.18,depthWrite:false,roughness:.23,metalness:.12,side:DoubleSide});
const dryGrainColor=new Color('#d4b07a'),wetGrainColor=new Color('#96734b');
const drumX=-.42,axial:Pt=[Math.PI/2,0,0];
const exhaust:Pt[]=[[-.42,2.625,0],[-.42,2.71,-.11],[-.31,2.735,-.26],[.08,2.735,-.26],[.20,2.60,-.27],[.20,1.85,-.27]];
const airFeed:Pt[]=[[.32,.46,-.16],[-.11,.46,-.21],[-.42,.52,-.12],[-.42,.685,0]];
const sensorTube:Pt[]=[[-.12,1.51,.10],[.00,1.61,.16],[.005,1.95,.16],[.18,1.99,.09]];
const bowl:[[number,number],...[number,number][]]=[[.083,.698],[.124,.72],[.158,.76],[.210,.915],[.243,1.06],[.250,1.12],[.250,1.18]];
const chamber:[[number,number],...[number,number][]]=[[.246,1.18],[.250,1.22],[.273,1.38],[.292,1.55],[.292,1.77],[.279,1.82]];
const header:[[number,number],...[number,number][]]=[[.275,1.82],[.271,1.88],[.249,1.915],[.249,2.45],[.243,2.51],[.213,2.545],[.142,2.57],[.090,2.60]];
const groupAngles=[0,Math.PI*.66,Math.PI*1.33];
const serviceFlanges:Fitting[]=[
  {at:[.65,1.767,-.28],radius:.143,length:.021},{at:[.65,1.795,-.28],radius:.096,length:.043},
  {at:[.20,1.77,-.27],radius:.095,length:.027},{at:[.2,1.81,-.27],radius:.068,length:.062},
  ...[.09,.30,.51,.72].flatMap(x=>[.613,1.04].map(y=>({at:[x,y,.425] as Pt,radius:.010,length:.009,axis:'z' as const}))),
];
const bowlMount:Fitting[]=[-.211,.211].flatMap(x=>[
  {at:[x,.725,.092],radius:.018,length:.159},
  {at:[x,.686,.092],radius:.03,length:.019},
  {at:[x,.795,.092],radius:.031,length:.021},
]);
const portSlots:Block[]=Array.from({length:8},(_,i)=>({p:[.32,.681+i*.034,.423],s:[.365,.013,.009]}));
function Hose({points,r,m=trim}:{points:Pt[];r:number;m?:MeshStandardMaterial}){
  const geom=useMemo(()=>new TubeGeometry(new CatmullRomCurve3(points.map(v=>new Vector3(...v))),24,r,10,false),[points,r]);
  useEffect(()=>()=>geom.dispose(),[geom]);
  return <mesh geometry={geom} material={m}/>;
}
function Shell({profile,cut=0,window=false}:{profile:[number,number][];cut?:number;window?:boolean}){
  const body=useMemo(()=>{
    const outside=profile.map(([r,y])=>new Vector2(r,y));
    const inside=profile.slice().reverse().map(([r,y])=>new Vector2(r-.004,y));
    return new LatheGeometry([...outside,...inside,outside[0]],48,cut/2,Math.PI*2-cut);
  },[cut,profile]);
  const glass=useMemo(()=>window&&cut>0?new LatheGeometry(profile.map(([r,y])=>new Vector2(r-.002,y)),12,-cut/2,cut):null,[cut,profile,window]);
  useEffect(()=>()=>{body.dispose();glass?.dispose();},[body,glass]);
  return <><mesh geometry={body} material={skin}/>{glass&&<mesh geometry={glass} material={glazing}/>}</>;
}
function Band({y,r}:{y:number;r:number}){
  return <group>
    <mesh position={[0,y,0]} material={trim}><cylinderGeometry args={[r+.012,r+.012,.023,36,1,true]}/></mesh>
    <mesh position={[0,y+.015,0]} rotation={axial} material={seal}><torusGeometry args={[r,.004,5,36]}/></mesh>
    {groupAngles.map(a=><group key={a} rotation={[0,a,0]}><Body at={[0,y+.002,r+.014]} size={[.048,.056,.028]} material={dark} r={.003}/></group>)}
  </group>;
}
function InspectionPort({at,span=.066}:{at:Pt;span?:number}){
  return <group position={at}>
    <TubeSection at={[0,0,0]} top={span*1.16} length={.047} rotation={axial}/>
    <TubeSection at={[0,0,.030]} top={span*1.19} length={.019} material={trim} rotation={axial}/>
    <TubeSection at={[0,0,.041]} top={span*.82} length={.003} material={blue} rotation={axial}/>
    {[.25,2.35,4.44].map(a=><TubeSection key={a} at={[Math.cos(a)*span,Math.sin(a)*span,.044]} top={.006} length={.008} rotation={axial} segments={6} material={dark}/>)}
  </group>;
}

// The port pattern represents the distributor principle, not an OEM drawing or an airflow calculation.
function Distributor(){
  const apertures=useRef<InstancedMesh>(null);
  useLayoutEffect(()=>{
    if(!apertures.current)return;
    const item=new Object3D();let n=0;
    for(const [r,count] of [[.049,7],[.098,13],[.154,19],[.200,23]]){
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count+r*8;
        item.position.set(Math.sin(a)*r,1.109,Math.cos(a)*r);item.rotation.y=a+.31;item.updateMatrix();
        apertures.current.setMatrixAt(n++,item.matrix);
      }
    }
    apertures.current.instanceMatrix.needsUpdate=true;
  },[]);
  return <group name="B01.FBD.Distributor">
    <TubeSection at={[0,1.101,0]} top={.227} length={.010} material={trim}/>
    <instancedMesh ref={apertures} args={[undefined,undefined,62]} material={dark}><boxGeometry args={[.016,.004,.040]}/></instancedMesh>
  </group>;
}
function FluidBed({run,paused}:{run:GalleryRun;paused:boolean}){
  const mesh=useRef<InstancedMesh>(null);
  const clock=useRef(0),since=useRef(1);
  const item=useMemo(()=>new Object3D(),[]);
  const data=run.granulation!;
  const fraction=granulationLoadFraction(data.loadKg);
  const count=run.sample?Math.round(38+fraction*92):0;
  const color=useMemo(()=>new Color(),[]);
  const {flowing}=fluidBedAirStatus(run,paused);
  usePresentationFrame((_,delta)=>{
    const particles=mesh.current;
    if(!particles||paused||count===0)return;
    since.current+=delta;
    if(since.current<1/24)return;
    if(flowing)clock.current+=since.current*(data.settings[1]/65);
    since.current=0;
    color.copy(wetGrainColor).lerp(dryGrainColor,data.progress);
    for(let i=0;i<count;i++){
      const phase=(i*.618034)%1;const time=clock.current;
      const lift=flowing?Math.abs(Math.sin(time*2.1+i*1.634)):0;
      const angle=i*2.39996+(flowing ? .17*Math.sin(time*1.7+i) : 0);
      const radius=Math.sqrt(phase)*(.197+.012*lift);
      item.position.set(Math.cos(angle)*radius,1.124+(i%4)*.006+lift*(.11+phase*.34),Math.sin(angle)*radius);
      const size=.0075+.006*((i*13)%11)/10;
      item.scale.set(size*1.05,size*.78,size);item.updateMatrix();
      particles.setMatrixAt(i,item.matrix);particles.setColorAt(i,color);
    }
    particles.instanceMatrix.needsUpdate=true;if(particles.instanceColor)particles.instanceColor.needsUpdate=true;
  });
  return <instancedMesh ref={mesh} args={[undefined,undefined,130]} count={count} visible={count>0} material={grain} frustumCulled={false}>
    <icosahedronGeometry args={[1,0]}/>
  </instancedMesh>;
}
export type DryerProps={run?:GalleryRun;paused?:boolean;focus?:number|null;showTrace?:boolean;onShakeDone?:()=>void};
export function DevelopmentDryer({run,paused=false,focus=null,showTrace=false,onShakeDone}:DryerProps){
  const filter=useRef<Group>(null),age=useRef(0),sent=useRef(false);
  const docked=run?.guardClosed!==false;
  const cut=showTrace||focus===1||focus===2||focus===3||focus===4;
  usePresentationFrame((_,dt)=>{
    if(!filter.current||paused)return;
    if(!run?.filterShaking){age.current=0;sent.current=false;filter.current.position.y=0;return;}
    age.current+=dt;
    filter.current.position.y=Math.sin(age.current*42)*.023*(1-Math.min(age.current/1.65,1));
    if(age.current>=1.65&&!sent.current){sent.current=true;onShakeDone?.();}
  });
  return <group name="B01.DevelopmentDryer" userData={{envelopeMetres:[1.7,1.0,2.8]}}>
    {[-.73,.72].map(x=>[-.37,.37].map(z=><Castor key={x+':'+z} at={[x,.033,z]}/>))}
    <Body at={[.42,.19,0]} size={[.86,.16,1.00]} r={.035}/>
    <Body at={[-.425,.19,-.40]} size={[.85,.16,.20]} r={.018}/>
    <Body at={[-.80,.19,.0]} size={[.095,.126,.86]} r={.012}/>
    <Body at={[.405,1.008,-.035]} size={[.81,1.51,.85]} material={enamel} r={.032}/>
    <Body at={[-.417,1.088,-.415]} size={[.82,1.67,.11]} r={.014}/>
    <Body at={[.405,1.48,.398]} size={[.748,.48,.030]} material={dark}/>
    <Body at={[.397,1.50,.423]} size={[.550,.318,.014]} material={blue} r={.008}/>
    <WorldLabel at={[.397,1.5,.435]} width={.49} height={.246} bg={run?.powered?'#112f38':'#16252c'} color="#a7ede1"
      lines={run?.powered&&run.granulation?['FBD  ·  '+(run.running?'PENGERINGAN':'SIAP'), 'T masuk  '+run.granulation.settings[0]+' °C', 'Blower  '+run.granulation.settings[1]+' %']:['FBD  /  SISTEM UDARA','DAYA MATI']} align="center"/>
    <TubeSection at={[.728,1.16,.426]} rotation={axial} top={.038} length={.028} material={amber}/>
    <TubeSection at={[.728,1.16,.447]} rotation={axial} top={.028} length={.031} material={red}/>
    <Body at={[.4,.83,.4]} size={[.72,.53,.035]} r={.012}/>
    <Blocks items={portSlots} color="#606e70" roughness={.64} metalness={.28}/>
    <ServiceFittings items={serviceFlanges} material={trim}/>
    <Body at={[.686,.86,.428]} size={[.021,.12,.031]} material={dark} r={.006}/>
    <WorldLabel at={[.388,.55,.415]} width={.34} height={.072} lines={['UDARA PROSES   /   04']} align="center"/>
    <Hose points={airFeed} r={.065}/><Hose points={exhaust} r={.063}/><Hose points={sensorTube} r={.012} m={blue}/>
    <group position={[drumX,0,0]}>
      <TubeSection at={[0,.664,0]} top={.106} bottom={.076} length={.076}/>
      <TubeSection at={[.32,1.77,-.139]} top={.036} length={1.58} material={trim}/>
      {[1.30,1.65,1.91].map(y=><group key={y}><Body at={[.257,y,-.134]} size={[.16,.034,.035]} material={dark} r={.006}/><TubeSection at={[.32,y,-.139]} top={.052} length={.075}/></group>)}
      <group position={docked?[0,0,0]:trolleyOffset} name="B01.FBD.BowlTrolley">
        <Shell profile={bowl} cut={cut?2.5:.52} window={!cut}/><Band y={.730} r={.128}/><Band y={1.165} r={.252}/>
        <Distributor/>
        <Body at={[0,.642,.04]} size={[.55,.037,.56]} material={trim} r={.015}/>
        <ServiceFittings items={bowlMount} material={trim}/>
        {[-.211,.211].map(x=><Body key={x} at={[x*.83,.788,.092]} size={[.103,.019,.047]} material={dark} r={.004}/>)}
        {[-.207,.207].map(x=><group key={x}><Body at={[x,.37,.203]} size={[.027,.53,.027]} r={.005}/><Castor at={[x,.038,.203]}/></group>)}
        <Body at={[0,.646,.343]} size={[.42,.033,.031]} material={dark} r={.009}/>
        {[-.192,.192].map(x=><Body key={x} at={[x,.646,.302]} size={[.023,.026,.088]} material={trim} r={.004}/>)}
        {run?.granulation&&<FluidBed run={run} paused={paused}/>}
      </group>
      <Shell profile={chamber} cut={cut?2.12:.72} window={!cut}/><Band y={1.207} r={.250}/><Band y={1.798} r={.287}/>
      <group rotation={[0,-.86,0]}><InspectionPort at={[0,1.55,.286]}/></group>
      <group rotation={[0,.88,0]}><InspectionPort at={[0,1.39,.27]} span={.042}/></group>
      <Shell profile={header} cut={focus===3||showTrace?2.32:0}/><Band y={1.91} r={.253}/><Band y={2.485} r={.249}/>
      <group ref={filter} name="B01.FBD.ProductFilters">
        {[[0,0],[-.086,-.077],[.085,-.076],[-.078,.081],[.087,.078]].map(([x,z])=>
          <group key={x+':'+z}><TubeSection at={[x,2.18,z]} top={.041} bottom={.037} length={.45} material={cloth} segments={12}/>
            <TubeSection at={[x,2.396,z]} top={.044} length={.018} material={trim} segments={14}/></group>)}
      </group>
      <TubeSection at={[0,2.604,0]} top={.097} length={.041} material={trim}/>
    </group>
  </group>;
}
