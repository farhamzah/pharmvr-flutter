import { createContext,useContext,useMemo } from 'react';
import type { StoreApi,UseBoundStore } from 'zustand';

type VisualProjection = {running:boolean;powered:boolean;guardClosed:boolean;sample:boolean;tared:boolean;device:string};
type Controls = {visual:VisualProjection;stores:ReadonlyMap<object,unknown>};
export const RoomEquipmentPreview = createContext<Controls|null>(null);
export const useEquipmentPreview=()=>useContext(RoomEquipmentPreview)?.visual;

/** Room instances continue to read their live store. An exhibit receives a neutral visual projection. */
export function useRoomEquipment<T extends object>(store:UseBoundStore<StoreApi<T>>):T {
 const preview=useContext(RoomEquipmentPreview);
 const previewing=preview!==null;
 const live=store(value=>previewing?null:value);
 const initial=useMemo(()=>previewing?inertEquipmentState(store):null,[store,previewing]);
 return preview?(preview.stores.get(store) as T|undefined)??initial!:live!;
}

/** Keep defaults and copy data only. Never carry bound room actions into a public exhibit. */
export function inertEquipmentState<T extends object>(store:UseBoundStore<StoreApi<T>>,visual:Partial<T>={}):T {
 const state={...store.getInitialState()};
 for(const key of Object.keys(state) as Array<keyof T>){
  if(typeof state[key]==='function')state[key]=(()=>undefined) as T[keyof T];
 }
 return {...state,...visual};
}
