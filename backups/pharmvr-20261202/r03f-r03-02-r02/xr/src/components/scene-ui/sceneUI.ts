import type {ReturnTypeOfSceneXR} from './types';
export type SceneUIPanel=null|'menu'|'task'|'help'|'settings'|'modes'|'vira'|'monitor'|'exhibit'|'gallery';
export type SceneUIAction={id:string;label:string;detail?:string;disabled?:boolean;pressed?:boolean;primary?:boolean};
export type SceneUIPage={id:string;title:string;body:string[];actions:SceneUIAction[];status?:{kind:'loading'|'error'|'unavailable'|'success';text:string}};
export type SceneUIModel={
 id:string;location:string;mode:string;task:string;caption:string;panel:SceneUIPanel;modal:boolean;paused:boolean;immersive:boolean;stereo:boolean;
 busy:boolean;dwellMs:number;pageIndex:number;revision:string;toolbar:SceneUIAction[];page:SceneUIPage;
 context?:SceneUIAction;dispatch:(id:string)=>void;setPage:(page:number)=>void;clearInput:()=>void;
 askVira:(question:string)=>void;session:ReturnTypeOfSceneXR;
 xrPage:{index:number;count:number;text:string;actions:SceneUIAction[];previous:SceneUIAction;next:SceneUIAction};
 deviceStatus?:{phase:string;label:string;detail:string};
 externalModal?:boolean;
 compactSpatial?:boolean;
};
export const xrPhaseLabel={checking:'Memeriksa',ready:'Siap masuk VR',starting:'Memulai',active:'VR aktif',unsupported:'Tidak didukung',failed:'Gagal'};
/** Shared presentation paging; all paging actions still enter the same dispatcher. */
export function sceneUIPaging(page:SceneUIPage,index:number){
 const words=[page.status?.text,...page.body].filter(Boolean).join('\n').split(/\s+/),body:string[]=[];let line='';
 for(const word of words){if(line.length+word.length>205){body.push(line);line='';}line+=(line?' ':'')+word;}if(line)body.push(line);
 const count=Math.max(1,body.length,Math.ceil(page.actions.length/4)),current=Math.min(index,count-1);
 return {index:current,count,text:body[current]??'',actions:page.actions.slice(current*4,current*4+4),
  previous:{id:'page:prev',label:'Sebelumnya',disabled:current===0},next:{id:'page:next',label:`Berikutnya ${current+1}/${count}`,disabled:current===count-1}};
}
