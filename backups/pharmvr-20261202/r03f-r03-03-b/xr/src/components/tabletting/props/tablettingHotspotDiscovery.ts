import {captureSmartObject} from '../../../smartObjects/contracts';
import type {tablettingHotspots} from '../../../data/sceneLayouts/tablettingLayout';
export const hotspotObjectId=(id:string)=>'tabletting.discovery.'+id;
export function createTablettingHotspotDescriptor(h:typeof tablettingHotspots[number]){
 return captureSmartObject({objectId:hotspotObjectId(h.id),objectType:'COMPONENT',sceneSlug:'tabletting',displayName:h.title,
 capabilities:['PROXIMITY_DISCOVERABLE','INTERACTABLE'],state:'AVAILABLE',availableActions:['INTERACT'],
 affordances:[{id:h.id+'.info',actionId:h.id+'.info',action:'INTERACT',label:'Informasi '+h.title,accessibilityLabel:'Informasi '+h.title,priority:1,context:'WORLD'}],
 interactionProfile:{anchor:{x:h.position[0],y:h.position[1],z:h.position[2]},radiusMeters:2.4,exitBufferMeters:.15},
 metadataRef:null,contentRef:null,versionRef:null,tags:['tabletting','information']});
}
