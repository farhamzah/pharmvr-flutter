import {create} from 'zustand';
/** Local preference, no session/evidence persistence. */
export const useLobbyComfort=create<{teleportOnly:boolean;slow:boolean;setTeleportOnly:(v:boolean)=>void;setSlow:(v:boolean)=>void}>(set=>({teleportOnly:false,slow:true,setTeleportOnly:teleportOnly=>set({teleportOnly}),setSlow:slow=>set({slow})}));
