import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Billboard,Line} from '@react-three/drei';
import {Box3,Group,Matrix4,Mesh,PerspectiveCamera,Quaternion,Vector3} from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {inspectionFinishes,prepareInspection,type PressAssembly} from './inspectionGeometry';
import {lessonFor,type PressPartId} from './pressLessons';

const noPick=()=>{};
export type InspectionView={part:string;close:boolean;cut:boolean;motion:number};
export const wholePress:InspectionView={part:'',close:false,cut:false,motion:0};

function ClosePart({part,die,spatial,motion}:{part:PressAssembly;die:PressAssembly;spatial:boolean;motion:number}){
  const {camera,size}=useThree();
  const stand=useRef<Group>(null),moving=useRef<Group>(null),elapsed=useRef(3);
  const centre=part.bounds.getCenter(new Vector3()),extent=part.bounds.getSize(new Vector3());
  const punch=part.id==='upper'||part.id==='lower';
  const scale=.34/Math.max(extent.length(),.001)*(punch?.62:1);
  const insert=useMemo(()=>die.representative.clone(true),[die]);
  useLayoutEffect(()=>{
    const group=stand.current;
    if(!group||!group.parent)return;
    // Place the enlarged teaching model once in operator space. Never write to the camera or XR rig.
    const orientation=camera.getWorldQuaternion(new Quaternion());
    const depth=spatial?1.28:1.10;
    const h=camera instanceof PerspectiveCamera?2*depth*Math.tan(camera.getEffectiveFOV()*Math.PI/360):1.25;
    const w=h*size.width/size.height;
    const narrow=size.width<670&&size.height>size.width;
    const screenCentre=new Vector3(0,0,0).unproject(camera).applyMatrix4(camera.matrixWorldInverse);
    screenCentre.multiplyScalar(-depth/screenCentre.z);
    const position=new Vector3(screenCentre.x+(spatial?-.24:narrow?0:0.06*w),screenCentre.y+(spatial?.13:narrow?.245*h:.14*h),-depth)
      .applyQuaternion(orientation).add(camera.getWorldPosition(new Vector3()));
    const eye=camera.getWorldPosition(new Vector3());
    const facing=new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(eye,position,camera.up));
    group.position.copy(group.parent.worldToLocal(position));
    group.quaternion.copy(group.parent.getWorldQuaternion(new Quaternion()).invert().multiply(facing));
    group.scale.setScalar(spatial?1:Math.min(1.3,w*(narrow?.80:.35)/.49,h*(narrow?.33:.47)/.47));
  },[camera,size.width,size.height,spatial]);
  useLayoutEffect(()=>{elapsed.current=motion?0:3;if(moving.current)moving.current.position.y=0;},[motion,part]);
  useFrame((_,dt)=>{
    if(!moving.current||!motion||!punch||elapsed.current>=2.6)return;
    elapsed.current=Math.min(2.6,elapsed.current+dt);
    const amount=(1-Math.cos(2*Math.PI*elapsed.current/2.6))*.5;
    moving.current.position.y=(part.id==='upper'?-.043:.035)*amount;
  });
  return <group ref={stand} name="PressExplorer.Close" userData={{part:part.id}}>
    <mesh position={[0,0,-.23]} raycast={noPick}><planeGeometry args={[.49,.46]}/><meshBasicMaterial color="#173936"/></mesh>
    <CanvasSign text="Tampilan dekat" width={.25} height={.047} position={[0,.185,-.215]} bg="#173936" fg="#eef5e8"/>
    <group position={[0,punch&&part.id==='upper'?.045:-.025,0]} rotation={[part.id==='die'||part.id==='turret'?.76:.38,-.48,0]} scale={scale}>
      <group position={centre.clone().multiplyScalar(-1)}>
        {punch&&<primitive object={insert}/>}
        <group ref={moving}><primitive object={part.representative}/></group>
      </group>
    </group>
  </group>;
}

export function PressInspection({source,view,spatial,onPick}:{source:Group;view:InspectionView;spatial:boolean;onPick:(key:PressPartId)=>void}){
  const {assemblies}=useMemo(()=>prepareInspection(source),[source]);
  const mount=useRef<Group>(null);
  const {camera,size}=useThree();
  useLayoutEffect(()=>{
    if(spatial||size.width>=670||size.width>=size.height||!(camera instanceof PerspectiveCamera)||!mount.current)return;
    const group=mount.current,viewBefore=camera.view?{...camera.view}:null,zoomBefore=camera.zoom,aspectBefore=camera.aspect;
    // Fit the physical machine above the portrait reading sheet by shifting only the flat-screen lens.
    const corners:Vector3[]=[];
    for(const a of assemblies){
      const {min,max}=a.bounds;
      if(a.bounds.isEmpty())continue;
      for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])corners.push(group.localToWorld(new Vector3(x,y,z)));
    }
    const projected=()=>new Box3().setFromPoints(corners.map(p=>p.clone().project(camera)));
    const span=projected().getSize(new Vector3());
    camera.zoom*=Math.min(1,1.62/span.x,.93/span.y);camera.updateProjectionMatrix();
    const centre=projected().getCenter(new Vector3()),w=size.width,h=size.height;
    camera.setViewOffset(w,h,centre.x*w/2,(.46-centre.y)*h/2,w,h);
    return ()=>{camera.view=viewBefore;camera.zoom=zoomBefore;camera.aspect=aspectBefore;camera.updateProjectionMatrix();};
  },[camera,size.width,size.height,assemblies,spatial]);
  const finishes=useMemo(inspectionFinishes,[]);
  const selected=assemblies.find(a=>a.id===view.part);
  const die=assemblies.find(a=>a.id==='die')!;
  useEffect(()=>()=>Object.values(finishes).forEach(m=>m.dispose()),[finishes]);
  useLayoutEffect(()=>{
    for(const a of assemblies){
      for(const item of a.model.children){
        const mesh=item as Mesh;
        const glass=mesh.userData.baseMaterial.transparent===true;
        const ghost=view.cut&&a.id==='guard';
        mesh.visible=!(view.cut&&mesh.userData.cover);
        mesh.raycast=ghost?noPick:Mesh.prototype.raycast;
        mesh.material=ghost?finishes.guard:a===selected?finishes.selected:!selected||glass?mesh.userData.baseMaterial:finishes.muted;
      }
    }
  },[assemblies,finishes,selected,view.cut]);
  const title=lessonFor(view.part)?.name;
  return <group ref={mount} name="PressExplorer" userData={{part:view.part,cut:view.cut,close:view.close}}>
    {assemblies.map(a=>a.id==='frame'||a.id==='guard'&&view.cut
      ? <primitive key={a.id} object={a.model}/>
      : <UnifiedInteractable ui type="hotspot" key={a.id} id={'press-object-'+a.id} label={lessonFor(a.id)!.name} onSelect={()=>onPick(a.id as PressPartId)}>
        <primitive object={a.model}/>
      </UnifiedInteractable>)}
    {selected&&title&&!view.close&&<Billboard name="PressExplorer.Pointer" position={selected.point}>
      <Line points={[[0,0,0],[.09,.075,.015],[.23,.075,.015]]} color="#dc8c25" depthTest={false} lineWidth={2} raycast={noPick}/>
      <mesh raycast={noPick}><sphereGeometry args={[.009,10,8]}/><meshBasicMaterial color="#ffb63f" depthTest={false}/></mesh>
      <CanvasSign text={title} width={.36} height={.060} position={[.30,.108,.018]} bg="#154b46" fg="#fff9e9"/>
    </Billboard>}
    {view.close&&selected&&<ClosePart part={selected} die={die} spatial={spatial} motion={view.motion}/>}
  </group>;
}
