import {create} from 'zustand';
type Updater=number|null|((previous:number|null)=>number|null);
export const useTablettingPresentationStore=create<{stackLightPreview:string|null;setStackLightPreview:(value:string|null)=>void;anatomyIndex:number|null;setAnatomyIndex:(next:Updater)=>void;contextInfoOpen:boolean;setContextInfoOpen:(open:boolean)=>void}>(set=>({
  stackLightPreview:null,setStackLightPreview:stackLightPreview=>set({stackLightPreview}),
  contextInfoOpen:false,setContextInfoOpen:contextInfoOpen=>set({contextInfoOpen}),
  anatomyIndex:null,setAnatomyIndex:next=>set(state=>({anatomyIndex:typeof next==='function'?next(state.anatomyIndex):next})),
}));
