import {sampleTabletEjection} from '../props/tabletEjection';
import * as THREE from 'three';
import {PRESS_VISUAL,advanceTurretVisual,punchPose} from '../props/goldenTurret';
import {BRIDGE_PATH,ACCEPT_PATH,samplePolyline,sampleDeduster} from '../props/processTrainPaths';

/** Cached GLB geometry/textures are immutable. Each mounted model owns pooled material clones. */
export function cloneHeroScene(source:THREE.Object3D) {
  const root=source.clone(true);const materials=new Map<THREE.Material,THREE.Material>();
  root.traverse(node=>{
    if(typeof node.userData.semanticName==='string')node.name=node.userData.semanticName;
    if(!(node instanceof THREE.Mesh))return;
    const clone=(m:THREE.Material)=>{
      if(!materials.has(m)){
        const copy=m.clone();
        if(copy instanceof THREE.MeshStandardMaterial){copy.envMapIntensity=.9;if(copy.transparent){copy.depthWrite=false;copy.side=THREE.DoubleSide;}}
        materials.set(m,copy);
      }
      return materials.get(m)!;
    };
    node.material=Array.isArray(node.material)?node.material.map(clone):clone(node.material);
    const ms=Array.isArray(node.material)?node.material:[node.material];node.castShadow=!ms.some(m=>m.transparent);node.receiveShadow=true;
  });
  return {root,dispose:()=>materials.forEach(m=>m.dispose())};
}

function toolingTemplate(root:THREE.Object3D,name:string){
  const group=root.getObjectByName(name);if(!group)throw Error(`Missing hero semantic node: ${name}`);
  root.updateWorldMatrix(true,true);const meshes:THREE.Mesh[]=[];group.traverse(n=>{if(n instanceof THREE.Mesh)meshes.push(n);});
  if(meshes.length!==1)throw Error(`Tooling template must be a single joined mesh: ${name}`);
  const mesh=meshes[0],geometry=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  group.removeFromParent();return {geometry,material:mesh.material};
}

export function createHeroTurret(source:THREE.Object3D){
  const clone=cloneHeroScene(source);const root=clone.root as THREE.Group;root.name='Turret';
  const upper=toolingTemplate(root,'Upper punch template'),lower=toolingTemplate(root,'Lower punch template');
  const upperBatch=new THREE.InstancedMesh(upper.geometry,upper.material,PRESS_VISUAL.punchCount);
  const lowerBatch=new THREE.InstancedMesh(lower.geometry,lower.material,PRESS_VISUAL.punchCount);
  upperBatch.name='Upper punch';lowerBatch.name='Lower punch';
  for(const batch of [upperBatch,lowerBatch]){batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.castShadow=true;batch.receiveShadow=true;root.add(batch);}
  const uppers=Array.from({length:PRESS_VISUAL.punchCount},()=>new THREE.Group());
  const lowers=Array.from({length:PRESS_VISUAL.punchCount},()=>new THREE.Group());
  uppers.forEach((punch,i)=>{
    const pose=punchPose(i*Math.PI*2/PRESS_VISUAL.punchCount,0);
    punch.position.y=pose.upper;lowers[i].position.y=pose.lower;
  });
  const pose=new THREE.Object3D();
  function sync(){
    uppers.forEach((p,i)=>{
      const angle=i*Math.PI*2/PRESS_VISUAL.punchCount;
      pose.position.set(Math.cos(angle)*PRESS_VISUAL.punchRadius,p.position.y,Math.sin(angle)*PRESS_VISUAL.punchRadius);
      pose.updateMatrix();upperBatch.setMatrixAt(i,pose.matrix);pose.position.y=lowers[i].position.y;pose.updateMatrix();lowerBatch.setMatrixAt(i,pose.matrix);
    });
    for(const batch of [upperBatch,lowerBatch]){batch.instanceMatrix.needsUpdate=true;batch.computeBoundingBox();batch.computeBoundingSphere();}
    root.userData.visualUpperY=uppers[0].position.y;
  }
  sync();root.userData.contentValidation='CONTENT_VALIDATION_REQUIRED';
  return {root,uppers,lowers,upperBatch,lowerBatch,sync,
    dispose:()=>{upperBatch.dispose();lowerBatch.dispose();upper.geometry.dispose();lower.geometry.dispose();clone.dispose();}};
}
export function advanceHeroTurret(model:ReturnType<typeof createHeroTurret>,delta:number,state:Readonly<{status:string;params:Readonly<{turretSpeed:number}>}>){
  const moved=advanceTurretVisual(model,delta,state);if(moved)model.sync();return moved;
}

export function createHeroProcessTrain(source:THREE.Object3D){
  const clone=cloneHeroScene(source),root=clone.root as THREE.Group;root.name='Golden process train';
  const diverter=root.getObjectByName('Read-only diverter gate');if(!diverter)throw Error('Missing asset diverter');
  diverter.userData={...diverter.userData,visualOnly:true,officialDecision:false};
  const geometry=new THREE.CylinderGeometry(.024,.024,.009,12),material=new THREE.MeshStandardMaterial({color:'#eeeae0',roughness:.6});
  const tablets=new THREE.InstancedMesh(geometry,material,30);tablets.name='Visual process tablet samples';tablets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(tablets);
  const ejection=new THREE.InstancedMesh(geometry,material,6);ejection.name='Ejection tablet samples';ejection.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(ejection);
  const pose=new THREE.Object3D();let phase=0;
  const update=()=>{
    for(let i=0;i<30;i++){
      const t=(phase+(i%10)/10)%1,p=i<10?samplePolyline(BRIDGE_PATH,t):i<20?sampleDeduster(t):samplePolyline(ACCEPT_PATH,t);
      pose.position.set(...p);pose.updateMatrix();tablets.setMatrixAt(i,pose.matrix);
    }
    for(let i=0;i<6;i++){pose.position.set(...sampleTabletEjection((phase+i/6)%1));pose.updateMatrix();ejection.setMatrixAt(i,pose.matrix);}
    ejection.instanceMatrix.needsUpdate=true;ejection.computeBoundingSphere();
    tablets.instanceMatrix.needsUpdate=true;tablets.computeBoundingSphere();
  };update();
  return {root,tablets,ejection,diverter,updatePhase:(delta:number)=>{phase=(phase+delta*.12)%1;update();},get phase(){return phase;},
    dispose:()=>{ejection.dispose();tablets.dispose();geometry.dispose();material.dispose();clone.dispose();}};
}
