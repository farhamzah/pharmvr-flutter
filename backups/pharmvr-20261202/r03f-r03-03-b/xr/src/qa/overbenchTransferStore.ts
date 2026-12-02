import { create } from 'zustand';
import type { TransferAction, TransferPhase } from './overbenchTransferModel';
export const useTransferPreview=create<{phase:TransferPhase;near:boolean;busy:boolean;relocating:boolean;immersive:boolean;error:string;act:(action:TransferAction)=>void}>(()=>({phase:'IDLE',near:false,busy:false,relocating:false,immersive:false,error:'',act:()=>{}}));
