import {useCallback,type ReactNode} from 'react';
import {PRStationProvider,useStation as usePPICStation} from './ppic/stationModel.js';
import type {PPICWorkspace} from './ppic/workspace.js';
import {PRStationProvider as PurchasingStationProvider,useStation} from './purchasing-vendor/stationModel.js';
import type {PPICWorkspace as PurchasingWorkspace} from './purchasing-vendor/workspace.js';
import {PurchasingProvider,usePurchasing} from './purchasing/PurchasingState.js';
import type {ProcurementEngine,State} from './purchasing/procurement.js';
export const HostedPPICProvider=PRStationProvider;
function PurchasingBridge({engine,onChange,onPanel,children}:{engine:ProcurementEngine;onChange:(state:State)=>void;onPanel?:(open:boolean)=>void;children:ReactNode}){
 const station=useStation();
 return <PurchasingProvider engine={engine} onChange={onChange} onPanel={open=>{station.setPanel(open);onPanel?.(open);}}>{children}</PurchasingProvider>;
}
/** Caller owns per-instance demo workspace/engine lifetime across Canvas and HTML panel. */
export function HostedPurchasingProvider({workspace,...props}:{workspace:PurchasingWorkspace;engine:ProcurementEngine;onChange:(state:State)=>void;onPanel?:(open:boolean)=>void;children:ReactNode}){
 return <PurchasingStationProvider workspace={workspace}><PurchasingBridge {...props}/></PurchasingStationProvider>;
}
export type {PPICWorkspace,PurchasingWorkspace};

/** Mount host close/return affordance outside leaf controls, which are disabled by panel lock. */
export function useHostedPPICPanel(){
 const m=usePPICStation();const close=useCallback(()=>m.setPanel(false),[m.setPanel]);
 return {isOpen:m.panel,close,content:'HTML_PANEL' as const};
}
export function useHostedPurchasingPanel(){
 const m=usePurchasing();const close=useCallback(()=>m.open(null),[m.open]);
 return {isOpen:m.zone!==null,zone:m.zone,close,content:'HTML_PANEL' as const};
}
