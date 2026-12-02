import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Billboard,Line} from '@react-three/drei';
import {Box3,Group,Mesh,PerspectiveCamera,Vector3} from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {inspectionFinishes,prepareInspection} from './inspectionGeometry';
import {lessonFor,partTitle,type PressPartId} from './pressLessons';

import {PartDetail} from './PartDetail';

const noPick=()=>{};
export type InspectionView={part:string;close:boolean;cut:boolean;motion:number};
export const wholePress:InspectionView={part:'',close:false,cut:false,motion:0};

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
  useEffect(()=>()=>Object.values(finishes).forEach(m=>m.dispose()),[finishes]);
  useLayoutEffect(()=>{
    for(const a of assemblies){
      for(const item of a.model.children){
        const mesh=item as Mesh;
        const glass=mesh.userData.baseMaterial.transparent===true;
        const ghost=view.cut&&a.id==='guard';
        mesh.visible=!(view.cut&&mesh.userData.cover);
        mesh.raycast=ghost?noPick:Mesh.prototype.raycast;
        mesh.material=ghost?finishes.guard:a===selected&&mesh.userData.example?finishes.selected:!selected||glass?mesh.userData.baseMaterial:finishes.muted;
      }
    }
  },[assemblies,finishes,selected,view.cut]);
  const lesson=lessonFor(view.part);
  return <group ref={mount} name="PressExplorer" userData={{part:view.part,cut:view.cut,close:view.close}}>
    {!view.close&&assemblies.map(a=>a.id==='frame'
      ? <primitive key={a.id} object={a.model}/>
      : <UnifiedInteractable ui type="hotspot" key={a.id} id={'press-object-'+a.id} disabled={a.id==='guard'&&view.cut} label={partTitle(lessonFor(a.id)!)} onSelect={()=>onPick(a.id as PressPartId)}>
        <primitive object={a.model}/>
      </UnifiedInteractable>)}
    {selected&&lesson&&!view.close&&<Billboard name="PressExplorer.Pointer" position={selected.point}>
      <Line points={[[0,0,0],[.09,.075,.015],[.23,.075,.015]]} color="#dc8c25" depthTest={false} lineWidth={2} raycast={noPick}/>
      <mesh raycast={noPick}><sphereGeometry args={[.009,10,8]}/><meshBasicMaterial color="#ffb63f" depthTest={false}/></mesh>
      <CanvasSign text={lesson.name} sub={lesson.term} width={.40} height={.076} position={[.32,.118,.018]} bg="#154b46" fg="#fff9e9"/>
    </Billboard>}
    {view.close&&selected&&<PartDetail part={selected} spatial={spatial} motion={view.motion}/>}
  </group>;
}
