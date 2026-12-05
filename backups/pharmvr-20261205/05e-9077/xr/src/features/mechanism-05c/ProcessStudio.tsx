import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {createPortal,useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {disposeStudio,tools3D} from '../particle-b02/ParticleStudioGeometry';
import type {Example,Motion,RecordedMaterial} from './types';

type Props={station:string;stage:string;example:Example;phase:{readonly current:number};cutaway:boolean;close:boolean;spatial:boolean;recorded?:RecordedMaterial;createMotion:()=>Motion;measurement?:boolean;development?:boolean};
const studioName=(p:Props)=>p.development?'Development05E':p.measurement?'Measurement05D':'Process05C';
type Bounds={minX:number;maxX:number;minY:number;maxY:number;fx:number;fy:number};
type Rect={left:number;top:number;right:number;bottom:number};
const turn=new T.Euler(.13,-.14,0);
const boardColor='#dfece6';

// The object can be attached to either scene. Measure in model coordinates so a rig transform
// or a previous layout cannot change the framing of the next stage.
function findBounds(motion:Motion,p:Props):Bounds{
  const total=new T.Box3(),box=new T.Box3(),inverse=new T.Matrix4(),basis=new T.Matrix4().makeRotationFromEuler(turn);
  const matrix=new T.Matrix4(),local=new T.Matrix4(),instance=new T.Matrix4();
  for(const sample of [0,.125,.25,.375,.5,.625,.75,.875,.999]){
    motion.update(p.stage,sample,p.cutaway,p.example);motion.root.updateWorldMatrix(true,true);
    inverse.copy(motion.root.matrixWorld).invert();
    motion.root.traverseVisible(o=>{
      if(!(o instanceof T.Mesh))return;
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      const b=o.geometry.boundingBox;if(!b||b.isEmpty())return;
      local.copy(basis).multiply(inverse).multiply(o.matrixWorld);
      if(o instanceof T.InstancedMesh){
        for(let i=0;i<o.count;i++){o.getMatrixAt(i,instance);matrix.multiplyMatrices(local,instance);total.union(box.copy(b).applyMatrix4(matrix));}
      }else total.union(box.copy(b).applyMatrix4(local));
    });
  }
  motion.update(p.stage,p.phase.current,p.cutaway,p.example);
  if(total.isEmpty())total.set(new T.Vector3(-1,-1,-1),new T.Vector3(1,1,1));
  total.expandByScalar(.055);
  const focus=new T.Vector3(...motion.focus(p.stage)).applyEuler(turn);
  return {minX:total.min.x,maxX:total.max.x,minY:total.min.y,maxY:total.max.y,fx:focus.x,fy:focus.y};
}
function outcome(record:RecordedMaterial,keepEmpty:boolean):Motion{
  const kit=tools3D(),root=kit.root,groups=keepEmpty?record.groups:record.groups.filter(g=>g.quantity>0);
  if(groups.length){
    groups.forEach((group,i)=>{
      const x=(i-(groups.length-1)/2)*.97;
      kit.wall(root,x,-.10,0,.42,.38,.13,true,kit.surface.bright);kit.cyl(root,kit.surface.steel,x,-.16,0,.39,.04);
      const color=new T.MeshStandardMaterial({color:group.kind==='layer'?'#bb8a45':group.kind==='sample'?'#c79a62':'#e8c58e',roughness:.74});
      const count=group.quantity<=0?0:group.unit==='unit'?Math.min(8,Math.max(1,Math.floor(group.quantity))):9;
      for(let j=0;j<count;j++){
        const a=j*2.4,r=.27*Math.sqrt(j/Math.max(1,count-1)),xj=x+Math.cos(a)*r,zj=Math.sin(a)*r;
        if(group.kind==='powder'||group.kind==='core'||group.kind==='sample'){
          const ball=new T.Mesh(new T.IcosahedronGeometry(group.kind==='powder'?.076:.09,1),color);
          ball.position.set(xj,-.056,zj);ball.scale.y=.69;root.add(ball);
        }else if(group.kind==='capsule'){
          const shell=new T.Mesh(new T.CapsuleGeometry(.042,.082,4,12),color);shell.position.set(xj,-.045,zj);shell.rotation.z=Math.PI/2;root.add(shell);
        }else kit.cyl(root,color,xj,-.06,zj,.075,.065);
      }
    });
  }else{
    // An observation (indexed motion or blender exercise) has no physical output quantity.
    kit.box(root,kit.surface.dark,0,-.04,0,1.1,.08,.67);
    kit.box(root,kit.surface.bright,0,.012,0,.90,.034,.52);
    for(let i=0;i<3;i++)kit.box(root,kit.surface.accent,-.045*i,.037,-.13+i*.13,.61-i*.09,.009,.024);
  }
  return {root,focus:()=>[0,0,0],update:()=>{}};
}
function Model({motion,p,report}:{motion:Motion;p:Props;report?:RecordedMaterial}){
  const last=useRef(-1);
  useLayoutEffect(()=>{last.current=-1;motion.update(p.stage,p.phase.current,p.cutaway,p.example);},[motion,p.stage,p.cutaway,p.example]);
  useFrame(()=>{if(p.phase.current!==last.current){motion.update(p.stage,p.phase.current,p.cutaway,p.example);last.current=p.phase.current;}});
  const labels=p.measurement?report?.groups:report?.groups.filter(g=>g.quantity>0);
  return <group name={studioName(p)+'.Material'} userData={{station:p.station,stage:p.stage,cutaway:p.cutaway,example:p.example,recordId:report?.id,mode:report?'recorded':'demo'}}>
    <group rotation={turn}><primitive object={motion.root} dispose={null}/></group>
    {labels?.map((g,i)=><CanvasSign key={i} text={g.label} position={[(i-(labels.length-1)/2)*.97,-.35,.16]} width={.91} height={.16} bg="#264e47" fg="#fff8e8"/>)}
    {labels?.length===0&&<CanvasSign text="Catatan pengamatan" position={[0,-.36,.16]} width={1.27} height={.17} bg="#264e47" fg="#fff8e8"/>}
  </group>;
}
function frameIn(rect:Rect,b:Bounds,close:boolean){
  const width=Math.max(1,rect.right-rect.left),height=Math.max(1,rect.bottom-rect.top);
  const pad=close?.98:.80,scale=Math.max(.01,Math.min(width/(b.maxX-b.minX),height/(b.maxY-b.minY))*pad);
  const cx=(rect.left+rect.right)/2,cy=(rect.top+rect.bottom)/2;
  const fx=close?b.fx:(b.minX+b.maxX)/2,fy=close?b.fy:(b.minY+b.maxY)/2;
  const x=T.MathUtils.clamp(cx-fx*scale,rect.left-b.minX*scale,rect.right-b.maxX*scale);
  const y=T.MathUtils.clamp(cy+fy*scale,rect.top+b.maxY*scale,rect.bottom+b.minY*scale);
  return {scale,x,y};
}
function Flat({motion,p,bounds}:{motion:Motion;p:Props;bounds:Bounds}){
  const {size,gl}=useThree(),drawing=useRef<T.Group>(null);
  const stage=useMemo(()=>{const s=new T.Scene();s.name=studioName(p)+'.Studio';return s;},[p.measurement,p.development]);
  const camera=useMemo(()=>new T.OrthographicCamera(-1,1,1,-1,.01,16000),[]);
  const keep=useMemo(()=>({color:new T.Color(),clip:new T.Vector4()}),[]),clip=useRef(new T.Vector4());
  useLayoutEffect(()=>{
    let sheet:HTMLElement|null=null;
    const fit=()=>{
      const group=drawing.current;if(!group)return;
      const surface=gl.domElement.getBoundingClientRect(),panel=sheet?.getBoundingClientRect(),w=size.width,h=size.height;
      if(!w||!h)return;
      const pad=Math.max(8,Math.min(25,Math.min(w,h)*.037)),portrait=w<=650&&h>w;
      const rect:Rect={left:pad,right:w-pad,top:pad,bottom:h-pad};
      if(portrait){rect.bottom=Math.min(rect.bottom,panel?panel.top-surface.top-pad:h*.51);rect.top=Math.max(rect.top,Math.min(57,h*.12));}
      else rect.left=panel?Math.max(pad,panel.right-surface.left+pad):w*.37;
      const control=document.getElementById('pharmvr-display-mode')?.getBoundingClientRect();
      if(!portrait&&control&&control.width&&control.right>surface.left+rect.left&&control.top<surface.top+60){
        // Keep the small fullscreen control clear in landscape without reducing the whole Canvas.
        rect.right=Math.min(rect.right,Math.max(rect.left+1,control.left-surface.left-5));
      }
      const frame=frameIn(rect,bounds,p.close);
      group.position.set(frame.x-w/2,h/2-frame.y,0);group.scale.setScalar(frame.scale);
      camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.position.z=6000;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      clip.current.set(Math.max(0,Math.floor(rect.left)),Math.max(0,Math.floor(h-rect.bottom)),Math.max(1,Math.ceil(rect.right-rect.left)),Math.max(1,Math.ceil(rect.bottom-rect.top)));
    };
    const resize=new ResizeObserver(fit);
    const measure=()=>{const next=document.querySelector<HTMLElement>(p.development?'[data-development-05e]':p.measurement?'[data-measurement-05d]':'[data-process-05c]');if(next!==sheet){if(sheet)resize.unobserve(sheet);sheet=next;if(sheet)resize.observe(sheet);}fit();};
    resize.observe(gl.domElement);measure();const raf=requestAnimationFrame(measure);
    return ()=>{cancelAnimationFrame(raf);resize.disconnect();};
  },[size,gl,camera,bounds,p.close,p.measurement,p.development]);
  useFrame(({gl})=>{
    const test=gl.getScissorTest(),alpha=gl.getClearAlpha(),auto=gl.autoClear;
    gl.getClearColor(keep.color);gl.getScissor(keep.clip);
    try{gl.setScissorTest(false);gl.setClearColor(boardColor,1);gl.clear();gl.autoClear=false;gl.setScissor(clip.current);gl.setScissorTest(true);gl.render(stage,camera);}
    finally{gl.autoClear=auto;gl.setScissor(keep.clip);gl.setScissorTest(test);gl.setClearColor(keep.color,alpha);}
  },2);
  return createPortal(<><hemisphereLight args={['#fffdf5','#7e9690',1.6]}/><directionalLight position={[4,5,4]} intensity={2.1}/>
    <directionalLight position={[-3,2,-4]} intensity={1.1}/><group ref={drawing}><Model motion={motion} p={p} report={p.recorded}/></group></>,stage);
}
function Spatial({motion,p,bounds:b}:{motion:Motion;p:Props;bounds:Bounds}){
  const {camera}=useThree(),board=useRef<T.Group>(null);
  useLayoutEffect(()=>{
    const group=board.current;if(!group)return;
    const eye=camera.getWorldPosition(new T.Vector3()),dir=camera.getWorldDirection(new T.Vector3());dir.y=0;
    if(dir.lengthSq()<.0001)dir.set(0,0,-1);dir.normalize();
    const at=eye.clone().addScaledVector(dir,1.30);at.y-=.10;
    group.position.copy(group.parent?group.parent.worldToLocal(at):at);group.rotation.y=Math.atan2(eye.x-at.x,eye.z-at.z);group.updateWorldMatrix(true,true);
  },[camera]);
  const scaled=(p.close?.96:.79)*Math.min(1.10/(b.maxX-b.minX),.76/(b.maxY-b.minY));
  return <group ref={board} name={studioName(p)+'.Spatial'}>
    <mesh position={[0,0,-.67]} raycast={()=>{}}><boxGeometry args={[1.20,.86,.012]}/><meshStandardMaterial color={boardColor} roughness={1}/></mesh>
    <group scale={scaled} position={[-(b.minX+b.maxX)*scaled/2,-(b.minY+b.maxY)*scaled/2,0]}><Model motion={motion} p={p} report={p.recorded}/></group>
  </group>;
}
export function ProcessStudio(p:Props){
  const motion=useMemo(()=>p.recorded?outcome(p.recorded,!!p.measurement):p.createMotion(),[p.createMotion,p.recorded,p.measurement]);
  const bounds=useMemo(()=>{const b=findBounds(motion,p);
    if(p.recorded){const n=p.measurement?p.recorded.groups.length:p.recorded.groups.filter(g=>g.quantity>0).length;b.minY=Math.min(b.minY,-.49);b.minX=Math.min(b.minX,-Math.max(.70,n*.5));b.maxX=Math.max(b.maxX,Math.max(.70,n*.5));}
    return b;
  },[motion,p.stage,p.cutaway,p.example,p.recorded]);
  useEffect(()=>()=>disposeStudio(motion.root),[motion]);
  return p.spatial?<Spatial motion={motion} p={p} bounds={bounds}/>:<Flat motion={motion} p={p} bounds={bounds}/>;
}
