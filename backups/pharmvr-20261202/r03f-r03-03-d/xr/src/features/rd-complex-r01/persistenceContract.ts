import type {Evidence,Study} from './model';
/** Transport is deliberately unbound until F supplies verified admission, idempotency and demo isolation. */
export type RdServerCapabilities={schema_version:'RD_EVENTS_V1';scene_slug:string;session_id:number;subject_id:number;demo_isolated:true;idempotent_events:true;readback_supported:true};
export function rdEventEnvelope(study:Study,event:Evidence){
 if(!study.events.some(e=>e.id===event.id))throw Error('Event is not part of this synthetic study.');
 return {event_type:event.type,event_category:'telemetry' as const,timestamp:event.timestamp,payload:{schema_version:'RD_EVENTS_V1',event_id:event.id,study_id:study.id,trial_id:event.trial_id,formula_version:event.formula_version,fixture_version:event.fixture_version,mode:event.mode,sequence:event.sequence,review_status:event.status,learning_only:true,fixture_validation_status:'DRAFT_UNVALIDATED',production_release:false,evidence:event.payload}};
}
export const recordingStatus={kind:'LOCAL_DRAFT_NOT_SENT',message:'Belum tersimpan di Laravel/MySQL',capabilities:null} as const;
