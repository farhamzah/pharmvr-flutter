import * as THREE from 'three';
import {captureComponent} from './componentContracts';
import {captureSmartObject} from '../smartObjects/contracts';
import {TABLET_PRESS_ID} from './tabletPressTurret';
export const DEDUSTER_ID='tabletting.deduster.main',DETECTOR_ID='tabletting.metal_detector.main';
/** Names only. Detailed industrial text is deliberately unapproved, hidden in learner presentation. */
export const TABLETTING_COMPONENTS=Object.freeze([
 {id:'hopper',name:'Hopper / Feed System',file:'press-body.glb',node:'Feed assembly',equipment:TABLET_PRESS_ID,anchor:[-1.10,2.20,-1.34]},
 {id:'turret',name:'Turret',file:'turret.glb',node:null,equipment:TABLET_PRESS_ID,anchor:[-.65,1.43,-1.08]},
 {id:'upper-punch',name:'Upper Punch',file:'turret.glb',node:'Upper punch template',equipment:TABLET_PRESS_ID,anchor:[-.65,1.77,-1.08]},
 {id:'lower-punch',name:'Lower Punch',file:'turret.glb',node:'Lower punch template',equipment:TABLET_PRESS_ID,anchor:[-.65,1.18,-1.08]},
 {id:'pre-compression',name:'Pre-compression Roller',file:'press-body.glb',node:'Pre-compression station',equipment:TABLET_PRESS_ID,anchor:[-.86,1.50,-.56]},
 {id:'main-compression',name:'Main Compression Roller',file:'press-body.glb',node:'Main compression station',equipment:TABLET_PRESS_ID,anchor:[-.44,1.50,-.56]},
 {id:'take-off',name:'Ejection / Take-off Blade',file:'press-body.glb',node:'Take-off blade',equipment:TABLET_PRESS_ID,anchor:[.05,1.49,-1.27]},
 {id:'discharge',name:'Discharge Chute',file:'mounted-press',node:'Tablet discharge',equipment:TABLET_PRESS_ID,anchor:[.30,1.06,-1.01]},
 {id:'deduster',name:'Deduster',file:'process-train.glb',node:'Transparent Tablet Deduster',equipment:DEDUSTER_ID,anchor:[1.3,1.52,-1.02]},
 {id:'metal-detector',name:'Metal Detector',file:'process-train.glb',node:'Pharma Tablet Metal Detector',equipment:DETECTOR_ID,anchor:[2.30,1.62,-1.02]},
 {id:'hmi',name:'HMI',file:'operator-hmi.glb',node:null,equipment:TABLET_PRESS_ID,anchor:[.334,1.16,.232]},
] as const);
TABLETTING_COMPONENTS.forEach(spec=>{Object.freeze(spec.anchor);Object.freeze(spec);});
export type TablettingComponentId=typeof TABLETTING_COMPONENTS[number]['id'];
export function tablettingComponentDescriptor(id:TablettingComponentId){
 const spec=TABLETTING_COMPONENTS.find(s=>s.id===id)!;
 return captureComponent({componentId:spec.id,equipmentId:spec.equipment,sceneSlug:'tabletting',displayName:spec.name,
  shortDescription:'CONTENT_VALIDATION_REQUIRED',functionSummary:null,shortFunction:null,learningFocus:null,
  contentValidationStatus:'VALIDATION_REQUIRED',inspectionAnchor:{x:spec.anchor[0],y:spec.anchor[1],z:spec.anchor[2]},
  inspectionScale:1,capabilities:['INSPECTABLE'],metadataRef:null,contentRef:null,tags:['tabletting','source-supported']});
}
export function downstreamDescriptor(id:typeof DEDUSTER_ID|typeof DETECTOR_ID){
 const spec=TABLETTING_COMPONENTS.find(s=>s.equipment===id)!;
 return captureSmartObject({objectId:id,objectType:'EQUIPMENT',sceneSlug:'tabletting',displayName:spec.name,
  capabilities:['INSPECTABLE','PROXIMITY_DISCOVERABLE'],state:'AVAILABLE',availableActions:['INTERACT'],
  affordances:[{id:id+'.inspect',actionId:id+'.inspect',action:'INTERACT',label:'Periksa '+spec.name,accessibilityLabel:'Periksa '+spec.name,priority:5,context:'WORLD'}],
  interactionProfile:{anchor:{x:spec.anchor[0],y:spec.anchor[1],z:spec.anchor[2]},radiusMeters:2.2,exitBufferMeters:.15},
  metadataRef:null,contentRef:null,versionRef:null,tags:['tabletting','downstream']});
}
export function semanticPart(root:THREE.Object3D,name:string):THREE.Object3D|null{
 let found:THREE.Object3D|null=null;root.traverse(n=>{if(n.name===name||n.userData.semanticName===name)found=n;});return found;
}
/** Snapshot one source island, preserving its actual parent transform. Never clone the entire factory. */
export function captureInspectionPart(source:THREE.Object3D){
 source.updateWorldMatrix(true,true);const root=new THREE.Group(),copy=source.clone(true);
 source.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);copy.updateMatrix();
 copy.traverse(n=>{n.userData={...n.userData,inspectionReadOnly:true};if(n instanceof THREE.Mesh)n.material=Array.isArray(n.material)?n.material.map(m=>m.clone()):n.material.clone();});
 root.add(copy);return root;
}
