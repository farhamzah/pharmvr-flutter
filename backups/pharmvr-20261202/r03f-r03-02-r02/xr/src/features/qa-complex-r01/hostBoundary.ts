import {isPresentationPaused} from '../player-resume-r01/presentationPause';
let admission:{token:object;live:()=>boolean}|undefined;
export function bindQaAdmission(live:()=>boolean){const token={};admission={token,live};return()=>{if(admission?.token===token)admission=undefined;};}
export function qaAdmissionLive(){return admission?.live()===true;}
export function qaInteractionAllowed(){return qaAdmissionLive()&&!isPresentationPaused()&&!document.hidden;}
