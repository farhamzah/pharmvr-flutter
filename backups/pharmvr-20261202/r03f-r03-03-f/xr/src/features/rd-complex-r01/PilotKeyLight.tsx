import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {DirectionalLight,Mesh,Object3D,PCFSoftShadowMap} from 'three';

// Bake shadows only when the set of mounted instrument groups changes.
// Equipment animation remains on the normal render loop.
export function PilotKeyLight(){
 const {gl,scene}=useThree(),sun=useRef<DirectionalLight>(null),tick=useRef(0),signature=useRef('');
 const restore=useRef<Mesh[]>([]),resolution=useMemo(()=>matchMedia('(pointer:coarse)').matches?768:1536,[]);
 useEffect(()=>{
  const renderer=gl.shadowMap,enabled=renderer.enabled,type=renderer.type;
  renderer.enabled=true;renderer.type=PCFSoftShadowMap;
  const light=sun.current!;
  light.target.position.set(-20,0,-22);light.target.updateMatrixWorld();
  return ()=>{for(const mesh of restore.current)mesh.castShadow=true;restore.current=[];
   renderer.enabled=enabled;renderer.type=type;light.shadow.map?.dispose();signature.current='';tick.current=0;};
 },[gl]);
 useFrame(()=>{
  const light=sun.current;if(!light)return;
  for(const mesh of restore.current)mesh.castShadow=true;restore.current=[];
  ++tick.current;if(tick.current>240||tick.current%24!==2)return;
  const roots:Object3D[]=[];
  scene.traverse(o=>{if(o.name.startsWith('RND-B02.')||o.name==='Glatt GPCG.Lab'||o.name==='GEA MOBILE MINOR'||o.name==='Préparation et prélèvements')roots.push(o);});
  const key=roots.map(o=>o.uuid).join('.');if(!key||key===signature.current)return;signature.current=key;
  const geometry=new Set<Mesh>();
  for(const root of roots)root.traverseVisible(o=>{if(o instanceof Mesh&&!('isInstancedMesh' in o)){geometry.add(o);o.castShadow=true;o.receiveShadow=true;}});
  scene.traverseVisible(o=>{if(o instanceof Mesh&&o.castShadow&&!geometry.has(o)){restore.current.push(o);o.castShadow=false;}});
  light.shadow.needsUpdate=true;
 });
 return <directionalLight ref={sun} position={[-29,13,-15]} intensity={1.64} color="#fff8ef" castShadow
  shadow-autoUpdate={false} shadow-mapSize-width={resolution} shadow-mapSize-height={resolution}
  shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={10} shadow-camera-bottom={-10}
  shadow-camera-near={.2} shadow-camera-far={42} shadow-bias={-.00018} shadow-normalBias={.012}/>;
}
