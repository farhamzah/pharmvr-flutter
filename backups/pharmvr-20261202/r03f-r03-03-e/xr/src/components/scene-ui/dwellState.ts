export type DwellState={target:object|null;elapsed:number;latched:boolean;reacquire:boolean};
export const newDwellState=():DwellState=>({target:null,elapsed:0,latched:false,reacquire:false});
type GazeTarget=object&{userData?:{interactableId?:string}};
export type GazeTargetIdentity={object:object;id?:string};
/** A deliberate move may reach a new target directly; no empty frame is required. */
export function gazeCanReacquire(active:GazeTarget|null,blocked:GazeTargetIdentity|null,directionMoved:boolean){
 const activeId=active?.userData?.interactableId;
 const same=active!==null&&blocked!==null&&(activeId&&blocked.id?activeId===blocked.id:active===blocked.object);
 return directionMoved&&!same;
}
export function cancelDwell(state:DwellState,requireLeave=false){state.target=null;state.elapsed=0;state.latched=false;state.reacquire=requireLeave;}
/** One activation until a real leave. Large/background frame gaps never complete a dwell. */
export function advanceDwell(state:DwellState,target:object|null,delta:number,dwellMs:number,clampFrame=true){
 if(!target){cancelDwell(state);return {progress:0,activate:false};}
 if(state.reacquire)return {progress:0,activate:false};
 if(target!==state.target){state.target=target;state.elapsed=0;state.latched=false;}
 if(state.latched)return {progress:0,activate:false};
 state.elapsed+=Math.min(clampFrame?.05:Infinity,Math.max(0,Number.isFinite(delta)?delta:0));
 const progress=Math.min(1,state.elapsed/(Math.max(500,dwellMs)/1000));
 if(progress>=1){state.latched=true;return {progress:1,activate:true};}
 return {progress,activate:false};
}
