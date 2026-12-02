import {useTablettingStore} from '../../../stores/useTablettingStore';
import {TablettingScreenOverlay} from './TablettingScreenOverlay';
import {useTablettingPresentationStore} from './tablettingPresentationStore';
import {useEffect,useRef} from 'react';
import {useThree,useFrame} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {TABLETTING_ANATOMY,nextAnatomyIndex} from './anatomyPresentation';
import './tablettingAnatomy.css';

/** Local guided presentation only: selection is not evidence, achievement or machine state. */
export function TablettingAnatomy(){
  const guard=useTablettingStore(s=>s.guardDoorState),status=useTablettingStore(s=>s.status);
  const index=useTablettingPresentationStore(s=>s.anatomyIndex);
  const setIndex=useTablettingPresentationStore(s=>s.setAnatomyIndex);
  const {scene}=useThree();const {isPresenting}=useXR();
  const emphasis=useRef<{roots:THREE.Object3D[];bounds:THREE.Box3;outline:THREE.Box3Helper;at:number}|null>(null);
  useFrame(({clock})=>{
    const current=emphasis.current;
    if(!current||clock.elapsedTime-current.at<.1)return;
    current.at=clock.elapsedTime;current.bounds.makeEmpty();
    current.roots.forEach(root=>current.bounds.expandByObject(root));
    current.outline.visible=!current.bounds.isEmpty();
  }); // Bounded 10 Hz only while active; one pooled outline, no React frame updates.

  useEffect(()=>{
    if(index===null||isPresenting)return;
    const helperRoot=new THREE.Group();helperRoot.name='Learning anatomy emphasis';scene.add(helperRoot);
    const selected=TABLETTING_ANATOMY[index];
    const roots:THREE.Object3D[]=[];
    scene.traverse(n=>{if(selected.targets.some(name=>name===n.name))roots.push(n);});
    const bounds=new THREE.Box3();roots.forEach(node=>bounds.expandByObject(node));
    const outline=new THREE.Box3Helper(bounds,0x788f91);helperRoot.add(outline);
    emphasis.current={roots,bounds,outline,at:0};
    // Anatomy-only cutaway of the opaque top cover; this is a visual view, not opening a safety door.
    const cover=scene.getObjectByName('Press top cover');const original=cover?.visible;
    if(cover)cover.visible=false;
    return ()=>{if(cover&&original!==undefined)cover.visible=original;
      emphasis.current=null;outline.geometry.dispose();(outline.material as THREE.Material).dispose();scene.remove(helperRoot);};
  },[index,scene,isPresenting]);
  // Desktop HTML never mounted in immersive XR; future spatial presentation uses the same semantic list.
  if(isPresenting)return null;
  return <TablettingScreenOverlay zIndex={9}>
    <div className="phvr-anatomy-layout"><section className="phvr-anatomy" aria-label="Pelajari bagian mesin" data-anatomy-active={index!==null}>
      {index===null?<button type="button" data-anatomy-action="open" onClick={()=>setIndex(0)}>{status==='OFF'&&guard==='OPEN'?'Pelajari bagian dalam mesin':'Pelajari Bagian Mesin'}</button>:<>
        <span className="phvr-anatomy-label">Bagian {index+1} / {TABLETTING_ANATOMY.length}</span>
        <strong aria-live="polite">{TABLETTING_ANATOMY[index].label}</strong>
        <div className="phvr-anatomy-controls">
          <button type="button" aria-label="Bagian sebelumnya" disabled={index===0} onClick={()=>setIndex(i=>nextAnatomyIndex(i!, -1))}>←</button>
          <button type="button" data-anatomy-action="next" disabled={index===TABLETTING_ANATOMY.length-1} onClick={()=>setIndex(i=>nextAnatomyIndex(i!,1))}>Berikutnya →</button>
          <button type="button" data-anatomy-action="close" onClick={()=>setIndex(null)}>Tutup Anatomi</button>
        </div>
      </>}
    </section></div>
  </TablettingScreenOverlay>;
}
