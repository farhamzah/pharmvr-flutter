import {createContext,useContext,type ReactNode} from 'react';
const MotionContext=createContext({enabled:false,playing:false});
export const useLobbyExhibitMotion=()=>useContext(MotionContext);
export function visualDelta(delta:number,playing:boolean,visible:boolean){
 return playing&&visible&&Number.isFinite(delta)?Math.max(0,Math.min(delta,.05)):0;
}
/** Presentation only: the existing authenticated route owns all authorization. */
export function LobbyExhibitMotion({enabled,playing,children}:{enabled:boolean;playing:boolean;children:ReactNode}){
 return <MotionContext.Provider value={{enabled,playing}}>{children}</MotionContext.Provider>;
}
