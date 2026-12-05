import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {createPortal,useFrame,useThree} from '@react-three/fiber';
import {CanvasTexture,Color,Group,LinearFilter,OrthographicCamera,Scene,SRGBColorSpace,Vector3,Vector4} from 'three';
import {imageHeight,imageWidth,paintDemo} from './paintDemo';
import type {Visual} from './lessons';

export const boardName='EquipmentMechanism.Board';
type Props={id:string;visual:Visual;stage:number;spatial:boolean;playing:boolean;allowed:()=>boolean};
function FlatBoard({texture}:{texture:CanvasTexture}){
  const {gl,size}=useThree(),group=useRef<Group>(null);
  const stage=useMemo(()=>new Scene(),[]),eye=useMemo(()=>new OrthographicCamera(-1,1,1,-1,.1,10),[]);
  const saved=useMemo(()=>({color:new Color(),scissor:new Vector4()}),[]);
  useLayoutEffect(()=>{
    const panel=document.querySelector<HTMLElement>('[data-equipment-mechanism]');
    let observed=panel;
    const fit=()=>{
      if(!group.current)return;
      const surface=gl.domElement.getBoundingClientRect(),width=surface.width,height=surface.height;
      if(!width||!height)return;
      const narrow=width<=650&&height>width;
      const rect=observed?.getBoundingClientRect(),pad=Math.max(7,Math.min(24,width*.025));
      const left=!narrow?(rect?rect.right-surface.left+pad:width*.38):pad;
      const top=narrow?Math.min(62,height*.12):pad;
      const right=width-pad,bottom=narrow?(rect?rect.top-surface.top-pad:height*.53):height-pad;
      const w=Math.max(1,Math.min(right-left,(bottom-top)*imageWidth/imageHeight,920));
      eye.left=-width/2;eye.right=width/2;eye.top=height/2;eye.bottom=-height/2;eye.position.z=2;eye.updateProjectionMatrix();eye.updateMatrixWorld();
      group.current.position.set((left+right-width)/2,(height-top-bottom)/2,0);group.current.scale.set(w,w*imageHeight/imageWidth,1);
    };
    const observer=new ResizeObserver(fit);observer.observe(gl.domElement);if(observed)observer.observe(observed);
    fit();const raf=requestAnimationFrame(()=>{if(!observed){observed=document.querySelector('[data-equipment-mechanism]');if(observed)observer.observe(observed);}fit();});
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();};
  },[eye,gl,size]);
  useFrame(({gl})=>{
    const scissor=gl.getScissorTest(),alpha=gl.getClearAlpha();gl.getClearColor(saved.color);gl.getScissor(saved.scissor);
    try{gl.setScissorTest(false);gl.setClearColor('#f5f8f5',1);gl.clear();gl.render(stage,eye);}
    finally{gl.setClearColor(saved.color,alpha);gl.setScissor(saved.scissor);gl.setScissorTest(scissor);}
  },2);
  return createPortal(<group ref={group} name={boardName}><mesh raycast={()=>{}}><planeGeometry args={[1,1]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh></group>,stage);
}
function SpatialBoard({texture}:{texture:CanvasTexture}){
  const {camera}=useThree(),board=useRef<Group>(null);
  useLayoutEffect(()=>{
    const group=board.current;if(!group)return;
    const eye=camera.getWorldPosition(new Vector3()),direction=camera.getWorldDirection(new Vector3());direction.y=0;
    if(direction.lengthSq()<.0001)direction.set(0,0,-1);direction.normalize();
    const at=eye.clone().addScaledVector(direction,1.45);at.y-=.10;
    group.position.copy(group.parent?group.parent.worldToLocal(at):at);group.lookAt(eye);group.updateWorldMatrix(true,true);
  },[camera]);
  return <group ref={board} name={boardName}><mesh renderOrder={80} raycast={()=>{}}><planeGeometry args={[1.28,1.28*imageHeight/imageWidth]}/><meshBasicMaterial map={texture} toneMapped={false} depthTest={false} depthWrite={false}/></mesh></group>;
}
export function MechanismBoard({id,visual,stage,spatial,playing,allowed}:Props){
  const board=useMemo(()=>{
    const surface=document.createElement('canvas');surface.width=imageWidth*1.5;surface.height=imageHeight*1.5;
    const context=surface.getContext('2d')!;const texture=new CanvasTexture(surface);
    texture.colorSpace=SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=LinearFilter;
    return {context,texture};
  },[]);
  const clock=useRef({elapsed:0,remainder:0});
  useLayoutEffect(()=>{clock.current={elapsed:0,remainder:0};paintDemo(board.context,visual,id,stage,0);board.texture.needsUpdate=true;},[board,id,visual,stage]);
  useEffect(()=>()=>board.texture.dispose(),[board]);
  useFrame((_,dt)=>{
    if(!playing||!allowed())return;
    const frame=clock.current;frame.elapsed=(frame.elapsed+Math.min(dt,.1))%4;frame.remainder+=dt;
    if(frame.remainder<1/24)return;
    frame.remainder%=1/24;paintDemo(board.context,visual,id,stage,frame.elapsed/4);board.texture.needsUpdate=true;
  });
  return spatial?<SpatialBoard texture={board.texture}/>:<FlatBoard texture={board.texture}/>;
}
