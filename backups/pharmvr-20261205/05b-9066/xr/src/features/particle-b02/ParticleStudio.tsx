import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {createPortal,useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {b07Hardware} from '../rd-complex-r01/B07Zones';
import {colors,deposit,disposeStudio,dots,phases,tools3D,type DotKind,type ParticleMotion,type ParticleSample,type ParticleStation,type ParticleStep} from './ParticleStudioGeometry';
import {wetMotion} from './ParticleStudioWet';
import {dryMotion} from './ParticleStudioDry';

export type {ParticleStation,ParticleStep,ParticleSample};
export type ParticleStudioProps={station:ParticleStation;step:ParticleStep;phase:{readonly current:number};cutaway:boolean;spatial:boolean;close?:boolean;sample?:ParticleSample;fractions?:readonly number[];recorded?:boolean};
export const particleStudioNode='ParticleDemo.Spatial';
type Dish={label:string;kind:DotKind|'ribbon';radius:number};
const swatches:Record<ParticleStation,Dish[]> = {
  hsg:[{label:'Serbuk premiks',kind:'powder',radius:.038},{label:'Granul basah',kind:'wet',radius:.100},{label:'Aglomerat berlebih',kind:'excess',radius:.165}],
  cw:[{label:'Granul basah awal',kind:'wet',radius:.138},{label:'Sesudah wet sizing',kind:'sized',radius:.067}],
  fbd:[{label:'Granul basah',kind:'wet',radius:.081},{label:'Kering parsial',kind:'sized',radius:.080},{label:'Contoh endpoint',kind:'dry',radius:.080}],
  bt:[{label:'Serbuk premiks',kind:'powder',radius:.038},{label:'Pita kompak',kind:'ribbon',radius:.085}],
  hw:[{label:'Pita kompak',kind:'ribbon',radius:.085},{label:'Granul hasil mill',kind:'coarse',radius:.075}],
  as:[{label:'Ayakan atas',kind:'coarse',radius:.100},{label:'Ayakan bawah',kind:'sized',radius:.064},{label:'Pan',kind:'fine',radius:.038}],
};
const extent:Record<ParticleStation,[number,number]>={hsg:[3.85,3.00],cw:[2.64,3.38],fbd:[3.18,3.40],bt:[3.45,3.25],hw:[3.16,3.44],as:[2.65,3.50]};
function sampleDishes(station:ParticleStation,sample:ParticleSample,recorded=false){
  const all=swatches[station];
  let plates:Dish[]=all;
  if(station==='hsg'){
    if(sample==='initial')plates=[all[0]];
    else if(sample==='partial')plates=[all[0],{label:'Massa terbasahi',kind:'wet',radius:.108}];
    else if(sample!=='excess')plates=all.slice(0,2);
  }
  if((station==='cw'||station==='bt'||station==='hw')&&sample==='initial')plates=[all[0]];
  if(station==='fbd')plates=sample==='endpoint'?[all[0],all[2]]:sample==='initial'?[all[0]]:all.slice(0,2);
  if(recorded&&station!=='as'){
    const index=station==='fbd'&&sample==='endpoint'?2:1;
    const output=all[index];
    plates=[station==='fbd'?{...output,label:sample==='endpoint'?'Granul endpoint lokal':'Granul kering parsial'}:output];
  }
  return plates;
}
function sampleView(station:ParticleStation,sample:ParticleSample,fractions?:readonly number[],recorded=false){
  const plates=sampleDishes(station,sample,recorded);
  const kit=tools3D(),{root,surface:s}=kit;
  const labels:{x:number;label:string}[]=[];
  plates.forEach((plate,i)=>{
    const x=(i-(plates.length-1)/2)*1.26,rad=.53;
    kit.wall(root,x,-.058,0,rad,rad*.83,.15,true,s.steel);kit.cyl(root,s.steel,x,-.13,0,rad*.85,.05);kit.ring(root,x,.017,0,rad,.019);
    labels.push({x,label:plate.label});
    if(station==='as'&&fractions&&!(fractions[i]>0))return;
    if(plate.kind==='ribbon'){
      const ribbon=kit.surface.accent.clone();ribbon.color.set('#bc914e');
      const slab=kit.box(root,ribbon,x,-.013,.005,.64,.085,.29);slab.rotation.y=-.36;
      for(let j=0;j<8;j++){
        const ridge=kit.box(root,ribbon,x+(j-3.5)*.065,.036,(j-3.5)*.025,.022,.010,.23);ridge.rotation.y=-.36;
      }
    }else{
      const amount=plate.kind==='powder'||plate.kind==='fine'?130:plate.kind==='excess'?10:plate.kind==='wet'?34:64;
      const pool=dots(root,plate.label,amount,colors[plate.kind],plate.kind!=='powder');
      if(station==='hsg'&&sample==='partial'&&i===1){
        for(let j=0;j<pool.seeds.length;j++){
          const a=pool.seeds[j],lobe=j%3,ox=Math.cos(lobe*2.1)*.17,oz=Math.sin(lobe*2.1)*.12;
          pool.put(j,x+ox+(a.a-.5)*.20,-.025+a.c*.12,oz+(a.b-.5)*.18,plate.radius*(.80+.45*a.r),.78,1.35,a.b);
        }
        pool.finish();
      }else deposit(pool,1,x,-.097,.01,.41,.25,plate.radius);
      pool.mesh.computeBoundingBox();pool.mesh.computeBoundingSphere();
    }
  });
  return {root,labels,n:plates.length};
}
function Results({station,sample='default',fractions,recorded}:ParticleStudioProps){
  const model=useMemo(()=>sampleView(station,sample,fractions,recorded),[station,sample,fractions,recorded]);
  useEffect(()=>()=>disposeStudio(model.root),[model]);
  return <group name="ParticleDemo.Samples">
    <group rotation={[.48,-.035,0]}><primitive object={model.root} dispose={null}/></group>
    {model.labels.map(row=><CanvasSign key={row.label} text={row.label} position={[row.x,-.53,.21]} width={1.16} height={.20} bg="#284e52" fg="#fff8e9"/>)}
  </group>;
}
function geometry(station:ParticleStation,cut:boolean,sample:ParticleSample):ParticleMotion{
  if(station==='hsg'||station==='cw'||station==='fbd')return wetMotion(station,cut,sample);
  return dryMotion(station,cut);
}
function focusFor(station:ParticleStation,step:ParticleStep,working:[number,number,number]){
  const endpoints:Record<ParticleStation,[[number,number,number],[number,number,number]]>={
    hsg:[[-.64,.40,0],[.86,-.52,.04]],cw:[[0,.63,0],[0,-.73,0]],
    fbd:[[.04,-.12,.05],[.52,-.49,.11]],bt:[[-.60,.40,0],[.78,-.43,0]],
    hw:[[-.20,.58,0],[.07,-.75,0]],as:[[0,.65,0],[0,-.47,0]],
  };
  if(step==='input')return endpoints[station][0];
  if(step==='discharge')return endpoints[station][1];
  return working;
}
function Cycle(props:ParticleStudioProps){
  const {station,cutaway,step,phase,close,sample='default'}=props;
  const model=useMemo(()=>geometry(station,cutaway,sample),[station,cutaway,sample]);
  const range=phases[step as Exclude<ParticleStep,'result'>],last=useRef(NaN);
  useLayoutEffect(()=>{last.current=NaN;},[range,model]);
  useEffect(()=>()=>disposeStudio(model.root),[model]);
  useFrame(()=>{const t=range[0]+(range[1]-range[0])*Math.max(0,Math.min(1,phase.current));if(last.current!==t){model.update(t);last.current=t;}});
  const target=close?focusFor(station,step,model.focus):[0,0,0];
  return <group name={'ParticleDemo.'+station} rotation={[station==='cw'?.13:.16,-.13,0]} scale={close?1.36:1}
    userData={{station,step,cutaway,close:!!close}}>
    <group position={[-target[0],-target[1],-target[2]]}><primitive object={model.root} dispose={null}/></group>
  </group>;
}
function Illustration(props:ParticleStudioProps){
  return props.step==='result'?<Results {...props}/>:<Cycle {...props}/>;
}
function frame(props:ParticleStudioProps):[number,number]{
  if(props.step==='result'){
    const n=sampleDishes(props.station,props.sample??'default',props.recorded).length;
    return props.close?[n*1.26+.10,1.67]:[n*1.54+.24,2.06];
  }
  return extent[props.station];
}
type Rectangle={left:number;right:number;top:number;bottom:number};
type Envelope=[number,number,number,number];

// Conservative orthographic limits in studio units across the complete cycle, with and without the virtual section.
const motionBounds:Record<ParticleStation,Envelope>={
  hsg:[-1.42,-1.20,1.76,1.38],cw:[-1.04,-1.49,1.04,1.47],fbd:[-1.22,-1.31,1.53,1.47],
  bt:[-1.35,-1.14,1.55,1.28],hw:[-.78,-1.51,.72,1.30],as:[-1.17,-1.27,.91,1.40],
};
function envelope(scene:T.Scene,props:ParticleStudioProps):Envelope{
  if(props.step==='result'){
    const dishes=sampleDishes(props.station,props.sample??'default',props.recorded);
    const half=(dishes.length-1)*.63+.60;
    return [-half,-.65,half,.45];
  }
  const group=scene.getObjectByName('ParticleDemo.'+props.station);
  const offset=group?.children[0]?.position.clone()??new T.Vector3();
  if(group)offset.applyEuler(group.rotation);
  const zoom=group?.scale.x??1,[x0,y0,x1,y1]=motionBounds[props.station];
  return [(x0+offset.x)*zoom,(y0+offset.y)*zoom,(x1+offset.x)*zoom,(y1+offset.y)*zoom];
}
function fitIn(area:Rectangle,desiredScale:number,bounds:Envelope){
  const width=area.right-area.left,height=area.bottom-area.top;
  const [x0,y0,x1,y1]=bounds;
  const scale=Math.max(.01,Math.min(desiredScale,width/(x1-x0),height/(y1-y0)));
  const x=T.MathUtils.clamp((area.left+area.right)/2,area.left-x0*scale,area.right-x1*scale);
  const y=T.MathUtils.clamp((area.top+area.bottom)/2,area.top+y1*scale,area.bottom+y0*scale);
  const painted={left:x+x0*scale,right:x+x1*scale,top:y-y1*scale,bottom:y-y0*scale};
  return {area,x,y,scale,painted};
}
function overlap(a:Rectangle,b:Rectangle){
  return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
}
function fitNearControl(area:Rectangle,desiredScale:number,bounds:Envelope,control?:Rectangle){
  const first=fitIn(area,desiredScale,bounds);
  if(!control||!overlap(first.painted,control))return first;
  const alternatives=[
    {...area,right:Math.min(area.right,control.left)},{...area,left:Math.max(area.left,control.right)},
    {...area,bottom:Math.min(area.bottom,control.top)},{...area,top:Math.max(area.top,control.bottom)},
  ].filter(r=>r.right-r.left>8&&r.bottom-r.top>8).map(r=>fitIn(r,desiredScale,bounds));
  alternatives.sort((a,b)=>b.scale-a.scale||Math.hypot(a.x-first.x,a.y-first.y)-Math.hypot(b.x-first.x,b.y-first.y));
  return alternatives[0]??first;
}
const backdrop='#e0ebe7';
function Flat(props:ParticleStudioProps){
  const {size,gl}=useThree(),drawing=useRef<T.Group>(null);
  const stage=useMemo(()=>{const s=new T.Scene();s.name='ParticleDemo.Studio';return s;},[]);
  const camera=useMemo(()=>new T.OrthographicCamera(-1,1,1,-1,.01,15000),[]);
  const scissor=useRef(new T.Vector4());
  const saved=useMemo(()=>({color:new T.Color(),scissor:new T.Vector4()}),[]);
  const [dw,dh]=frame(props);
  useLayoutEffect(()=>{
    let sheet:HTMLElement|null=null,fullscreen:HTMLElement|null=null;
    const fit=()=>{
      const g=drawing.current;if(!g)return;
      const canvas=gl.domElement.getBoundingClientRect(),panel=sheet?.getBoundingClientRect();
      const {width:w,height:h}=size,margin=Math.max(10,Math.min(34,Math.min(w,h)*.044));
      const area={left:margin,right:w-margin,top:margin,bottom:h-margin};
      if(panel&&panel.width&&panel.height){
        if(h>w&&w<=680)area.bottom=Math.min(area.bottom,panel.top-canvas.top-margin);
        else if(panel.left<canvas.left+w*.5)area.left=Math.max(area.left,panel.right-canvas.left+margin);
        else area.right=Math.min(area.right,panel.left-canvas.left-margin);
      }else if(h>w&&w<=680)area.bottom=h*.54;else area.left=Math.min(345,.37*w)+margin;
      const button=fullscreen?.getBoundingClientRect(),gap=6;
      const control=button?.width&&button.height?{left:button.left-canvas.left-gap,right:button.right-canvas.left+gap,
        top:button.top-canvas.top-gap,bottom:button.bottom-canvas.top+gap}:undefined;
      const plan=fitNearControl(area,Math.min((area.right-area.left)/dw,(area.bottom-area.top)/dh),envelope(stage,props),control);
      camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;
      camera.position.z=3800;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      g.position.set(plan.x-w/2,h/2-plan.y,0);g.scale.setScalar(plan.scale);
      const clip=plan.area;
      scissor.current.set(Math.floor(clip.left),Math.floor(h-clip.bottom),Math.ceil(clip.right-clip.left),Math.ceil(clip.bottom-clip.top));
    };
    const observer=new ResizeObserver(fit);
    function findPanel(){
      const next=document.querySelector<HTMLElement>('[data-particle-demo]');
      if(next!==sheet){if(sheet)observer.unobserve(sheet);sheet=next;if(sheet)observer.observe(sheet);}
      const button=document.getElementById('pharmvr-display-mode');
      if(button!==fullscreen){if(fullscreen)observer.unobserve(fullscreen);fullscreen=button;if(fullscreen)observer.observe(fullscreen);}
      fit();
    }
    observer.observe(gl.domElement);findPanel();const raf=requestAnimationFrame(findPanel);
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();};
  },[size,gl,camera,stage,dw,dh,props.station,props.step,props.close,props.sample,props.recorded]);
  useFrame(({gl})=>{
    const oldTest=gl.getScissorTest(),oldAlpha=gl.getClearAlpha(),autoClear=gl.autoClear;
    gl.getClearColor(saved.color);gl.getScissor(saved.scissor);
    try{
      gl.setScissorTest(false);gl.setClearColor(backdrop,1);gl.clear();
      gl.autoClear=false;gl.setScissor(scissor.current);gl.setScissorTest(true);gl.render(stage,camera);
    }finally{
      gl.autoClear=autoClear;gl.setScissor(saved.scissor);gl.setScissorTest(oldTest);gl.setClearColor(saved.color,oldAlpha);
    }
  },2);
  return createPortal(<>
    <hemisphereLight args={['#fffdf6','#7f9b97',1.53]}/>
    <directionalLight position={[3,5,4]} intensity={2.05}/><directionalLight position={[-4,2,-3]} intensity={1.12}/>
    <group ref={drawing}><Illustration {...props}/></group>
  </>,stage);
}
function Spatial(props:ParticleStudioProps){
  const {camera,scene}=useThree(),board=useRef<T.Group>(null);
  const [w,h]=frame(props),scale=Math.min(1.10/w,.90/h);
  useLayoutEffect(()=>{
    const g=board.current,physical=scene.getObjectByName('B02-station-'+props.station),equipment=b07Hardware.find(item=>item.id===props.station);
    if(!g||!equipment)return;
    const eye=camera.getWorldPosition(new T.Vector3()),at=new T.Vector3(equipment.anchor[0],Math.min(1.48,Math.max(1.18,equipment.height*.92)),equipment.anchor[1]);
    g.position.copy(at);g.rotation.y=Math.atan2(eye.x-at.x,eye.z-at.z);
    const visible=physical?.visible;if(physical)physical.visible=false;
    return ()=>{if(physical&&visible!==undefined)physical.visible=visible;};
  },[camera,scene,props.station]);
  return <group ref={board} name={particleStudioNode} userData={{station:props.station,step:props.step}}>
    <mesh position={[0,0,-.47]} raycast={()=>{}}><boxGeometry args={[1.27,1.02,.014]}/><meshStandardMaterial color={backdrop} roughness={1}/></mesh>
    <group scale={scale}><Illustration {...props}/></group>
  </group>;
}
export function ParticleStudio(props:ParticleStudioProps){
  return props.spatial?<Spatial {...props}/>:<Flat {...props}/>;
}
