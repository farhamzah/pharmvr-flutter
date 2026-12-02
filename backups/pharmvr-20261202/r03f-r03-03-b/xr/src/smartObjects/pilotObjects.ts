import { captureSmartObject } from './contracts';
import type { SmartObjectDescriptor } from './contracts';

export const HYGIENE_SINK_ID = 'hygiene.handwash_sink.main';
export const AIRLOCK_PRESSURE_ID = 'airlock.pressure_indicator.main';

/** Anchors reflect existing scene components; radii are interaction configuration only. */
export function hygieneSinkDescriptor(): SmartObjectDescriptor {
  return captureSmartObject({
    objectId:HYGIENE_SINK_ID,objectType:'LEARNING_STATION',sceneSlug:'hygiene',displayName:'Wastafel cuci tangan',
    capabilities:['INTERACTABLE','INSPECTABLE','FOCUSABLE','PROXIMITY_DISCOVERABLE'],state:'AVAILABLE',
    availableActions:['INTERACT'],
    affordances:[{id:'hygiene-legacy-action',actionId:'hygiene.sink.interact',action:'INTERACT',
      label:'Gunakan wastafel',accessibilityLabel:'Gunakan wastafel',priority:10,context:'WORLD'}],
    interactionProfile:{anchor:{x:-2.7,y:1.2,z:0},radiusMeters:1.65,exitBufferMeters:0.2},
    metadataRef:null,contentRef:null,versionRef:null,tags:['handwash','hygiene'],
  });
}

/** Read-only status pilot: pressure-check handler and evidence are not rebound. */
export function airlockPressureDescriptor(): SmartObjectDescriptor {
  return captureSmartObject({
    objectId:AIRLOCK_PRESSURE_ID,objectType:'CONTROL',sceneSlug:'airlock',displayName:'Indikator tekanan airlock',
    capabilities:['STATUS_PROVIDER','PROXIMITY_DISCOVERABLE'],state:'INACTIVE',
    availableActions:[],affordances:[],
    interactionProfile:{anchor:{x:0.7,y:1.7,z:1.75},radiusMeters:1.6,exitBufferMeters:0.2},
    metadataRef:null,contentRef:null,versionRef:null,tags:['airlock','pressure-display'],
  });
}
