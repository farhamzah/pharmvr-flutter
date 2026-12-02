import type {ReactElement,ReactNode} from 'react';
import {useStation as usePPICStation,StationModelBridge as PPICModelBridge} from './ppic/stationModel.js';
import {PRAccessiblePanel} from './ppic/StationPanel.js';
import {useStation as usePurchasingStation,StationModelBridge as PurchasingStationBridge} from './purchasing-vendor/stationModel.js';
import {usePurchasing,PurchasingModelBridge} from './purchasing/PurchasingState.js';
import {PurchasingPanel} from './purchasing/PurchasingPanel.js';
export type HostedPanelBridgeProps={render:(panel:ReactElement)=>ReactNode};
/** Call inside the live room provider; render may return the host's Html/portal. */
export function HostedPPICPanelBridge({render}:HostedPanelBridgeProps){
 const model=usePPICStation();
 return <>{render(<PPICModelBridge value={model}><PRAccessiblePanel/></PPICModelBridge>)}</>;
}
/** Forward both contexts, preserving the exact callbacks and live domain state. */
export function HostedPurchasingPanelBridge({render}:HostedPanelBridgeProps){
 const station=usePurchasingStation(),purchasing=usePurchasing();
 return <>{render(<PurchasingStationBridge value={station}><PurchasingModelBridge value={purchasing}><PurchasingPanel/></PurchasingModelBridge></PurchasingStationBridge>)}</>;
}
