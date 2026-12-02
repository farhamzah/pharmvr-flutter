import {useLayoutEffect,useMemo,useRef} from 'react';
import {createPortal,useFrame,useThree,type RootState} from '@react-three/fiber';
import {Box3,Color,Euler,Group,Matrix4,Mesh,OrthographicCamera,Quaternion,Scene,Vector3} from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import type {EquipmentLesson} from './types';
import type {Assembly} from './assembly';

type Props={entry:EquipmentLesson;model:Assembly;part:string;close:boolean;pick:(id:string)=>void;spatial:boolean};
function Display({entry,model,part,close,pick,width,height}:{width:number;height:number}&Omit<Props,'spatial'>){
  const rotation=useMemo(()=>new Euler(.21,entry.yaw??-.45,0),[entry]);
  const fit=(close&&model.bounds.get(part)||model.whole).clone().applyMatrix4(new Matrix4().makeRotationFromEuler(rotation));
  const extent=fit.getSize(new Vector3()),scale=Math.min(width/Math.max(.001,extent.x),height/Math.max(.001,extent.y));
  const offset=fit.getCenter(new Vector3()).multiplyScalar(-scale);
  useLayoutEffect(()=>{
    for(const [key,group] of model.groups)for(const child of group.children){
      const mesh=child as Mesh;mesh.material=!part||close?mesh.userData.finish:key===part?model.focus:model.dim;
    }
  },[model,part,close]);
  return <group scale={scale} position={offset} rotation={rotation} name="Equipment.Parts" userData={{instrument:entry.key,part,close}}>
    {Array.from(model.groups,([key,group])=>{
      if(close&&key!==part)return null;
      const lesson=entry.parts.find(p=>p.id===key);
      return lesson?<UnifiedInteractable ui key={key} id={'rd-part-'+entry.key+'-'+key} label={lesson.name+' — '+lesson.alias} onSelect={()=>pick(key)}>
        <primitive object={group} dispose={null}/>
      </UnifiedInteractable>:<primitive key="structure" object={group} dispose={null}/>;
    })}
  </group>;
}
function Flat(props:Props){
  const {size}=useThree(),{width:w,height:h}=size;
  const stage=useMemo(()=>{const s=new Scene();s.name='Equipment.PartStudio';s.background=new Color('#dce9e6');return s;},[]);
  const camera=useMemo(()=>new OrthographicCamera(-1,1,1,-1,.1,15000),[]);
  const narrow=w<680&&h>w,shelf=narrow?0:Math.min(350,w*.40)+20;
  const top=48,bottom=narrow?h*.53:h-20;
  useLayoutEffect(()=>{camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.position.z=6000;camera.updateProjectionMatrix();camera.updateMatrixWorld();},[w,h,camera]);
  const events=useMemo(()=>({priority:5,compute:(event:MouseEvent,state:RootState)=>{
    const rect=state.gl.domElement.getBoundingClientRect();state.pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    state.raycaster.setFromCamera(state.pointer,camera);
  }}),[camera]);
  useFrame(({gl})=>gl.render(stage,camera),2);
  return createPortal(<><hemisphereLight args={['#ffffff','#7c918c',1.8]}/><directionalLight position={[3,5,5]} intensity={2.0}/><directionalLight position={[-3,2,-4]} intensity={1.2}/>
    <group position={[shelf/2,(h-top-bottom)/2,0]}><Display {...props} width={(w-shelf)*.82} height={(bottom-top)*.78}/></group>
  </>,stage,{camera,events});
}
function Stereo(props:Props){
  const stage=useRef<Group>(null),{camera}=useThree();
  useLayoutEffect(()=>{
    const node=stage.current;if(!node||!node.parent)return;
    const eye=camera.getWorldPosition(new Vector3()),head=camera.getWorldQuaternion(new Quaternion());
    const yaw=new Euler().setFromQuaternion(head,'YXZ').y;
    const orientation=new Quaternion().setFromEuler(new Euler(0,yaw,0));
    const position=new Vector3(-.29,-.04,-1.32).applyQuaternion(orientation).add(eye);
    node.position.copy(node.parent.worldToLocal(position));node.quaternion.copy(node.parent.getWorldQuaternion(new Quaternion()).invert().multiply(orientation));
  },[camera]);
  return <group ref={stage} name="Equipment.StereoStudio"><mesh position={[0,0,-.52]} raycast={()=>{}}><planeGeometry args={[1.12,1.04]}/><meshBasicMaterial color="#dce9e6"/></mesh>
    <Display {...props} width={.78} height={.70}/></group>;
}
export default function Studio(props:Props){return props.spatial?<Stereo {...props}/>:<Flat {...props}/>;}
