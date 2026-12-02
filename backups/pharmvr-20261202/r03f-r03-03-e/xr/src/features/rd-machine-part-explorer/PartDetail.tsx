import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {createPortal,useFrame,useThree} from '@react-three/fiber';
import {Box3,Color,Group,Mesh,MeshStandardMaterial,OrthographicCamera,Scene,Vector3} from 'three';
import {type PressAssembly} from './inspectionGeometry';

const backdrop='#d9e7e4';

function detailModel(part:PressAssembly){
  const rotated=new Group(),centred=new Group(),model=part.representative.clone(true);
  const finishes=new Map<MeshStandardMaterial,MeshStandardMaterial>();
  model.traverse(node=>{
    if(!(node instanceof Mesh)||!(node.material instanceof MeshStandardMaterial))return;
    const original=node.material;
    let finish=finishes.get(original);
    if(!finish){
      finish=original.clone();
      finish.metalness=Math.min(original.metalness,.34);
      finish.roughness=Math.max(original.roughness,.38);
      if(original.transparent){finish.color.set('#508b90');finish.opacity=.48;}
      finishes.set(original,finish);
    }
    node.material=finish;
  });
  model.position.sub(part.bounds.getCenter(new Vector3()));
  centred.add(model);rotated.add(centred);
  rotated.rotation.set(part.id==='die'||part.id==='turret'||part.id==='feeder'?.55:.24,-.48,0);
  const bounds=new Box3().setFromObject(rotated,true);
  rotated.position.sub(bounds.getCenter(new Vector3()));
  return {rotated,centred,finishes,extent:bounds.getSize(new Vector3())};
}

function DetailModel({part,width,height,motion}:{part:PressAssembly;width:number;height:number;motion:number}){
  const detail=useMemo(()=>detailModel(part),[part]);
  const time=useRef(3);
  useEffect(()=>()=>detail.finishes.forEach(material=>material.dispose()),[detail]);
  useLayoutEffect(()=>{time.current=motion?0:3;detail.centred.position.y=0;},[motion,detail]);
  useFrame((_,delta)=>{
    if(!motion||time.current>=2.6)return;
    time.current=Math.min(2.6,time.current+delta);
    const cycle=(1-Math.cos(2*Math.PI*time.current/2.6))/2;
    detail.centred.position.y=(part.id==='upper'?-1:1)*detail.extent.y*.16*cycle;
  });
  const scale=Math.min(width/Math.max(.001,detail.extent.x),height/Math.max(.001,detail.extent.y));
  return <group name={'Detail.'+part.id} scale={scale}><primitive object={detail.rotated} dispose={null}/></group>;
}

/** The single canvas shows a model-only scene on flat screens. The operator camera stays in the room. */
function FlatDetail({part,motion}:{part:PressAssembly;motion:number}){
  const {size}=useThree();
  const stage=useMemo(()=>{const scene=new Scene();scene.name='PressExplorer.Detail';scene.background=new Color(backdrop);return scene;},[]);
  const camera=useMemo(()=>new OrthographicCamera(-1,1,1,-1,.1,10000),[]);
  const {width,height}=size;
  const portrait=width<=650&&height>450&&height>width;
  const sheetOnLeft=height<=450||width>=700;
  const sheetWidth=height<=450?Math.min(280,width*.38)+12:365;
  const left=portrait?0:sheetOnLeft?sheetWidth:0;
  const right=portrait||sheetOnLeft?width:width-sheetWidth;
  const top=Math.min(85,height*.13),bottom=portrait?height*.52:height-34;
  useLayoutEffect(()=>{
    camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;
    camera.position.z=3000;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  },[camera,width,height]);
  useFrame(({gl})=>{gl.render(stage,camera);},2);
  return createPortal(<>
    <hemisphereLight args={['#ffffff','#687c79',1.65]}/>
    <directionalLight position={[3,6,5]} intensity={2.1}/><directionalLight position={[-5,2,-4]} intensity={1.4}/>
    <group position={[(left+right-width)/2,(height-top-bottom)/2,0]}>
      <DetailModel part={part} motion={motion} width={Math.max(20,(right-left)*.73)} height={Math.max(20,(bottom-top)*.72)}/>
    </group>
  </>,stage);
}

export function PartDetail({part,motion,spatial}:{part:PressAssembly;motion:number;spatial:boolean}){
  if(!spatial)return <FlatDetail part={part} motion={motion}/>;
  // In stereo, the isolated part occupies the operator-facing side of the now hidden press.
  return <group name="PressExplorer.Close" position={[.14,1.43,.23]} userData={{part:part.id}}>
    <mesh position={[0,0,-.47]} raycast={()=>{}}><planeGeometry args={[1.15,.96]}/><meshBasicMaterial color={backdrop}/></mesh>
    <DetailModel part={part} motion={motion} width={.73} height={.65}/>
  </group>;
}
