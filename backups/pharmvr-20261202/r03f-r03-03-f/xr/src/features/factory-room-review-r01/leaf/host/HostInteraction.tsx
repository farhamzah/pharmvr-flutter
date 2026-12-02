import {createContext,useContext,type ReactNode} from 'react';
const noop=(_locked:boolean)=>{};
const Interaction=createContext<(locked:boolean)=>void>(noop);
const Assets=createContext({dracoBase:'/assets/draco/'});
export const useHostInteraction=()=>useContext(Interaction);
export const useHostAssets=()=>useContext(Assets);
export function HostBoundary({onGestureLock=noop,dracoBase='/assets/draco/',children}:{onGestureLock?:(locked:boolean)=>void;dracoBase?:string;children:ReactNode}) {
 return <Interaction.Provider value={onGestureLock}><Assets.Provider value={{dracoBase}}>{children}</Assets.Provider></Interaction.Provider>;
}
