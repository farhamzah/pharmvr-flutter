export {PPICRoom as HostedPPICRoom} from './ppic/PPICRoom.js';
export {PurchasingRoom as HostedPurchasingRoom} from './purchasing/PurchasingRoom.js';
export {PRAccessiblePanel as HostedPPICPanel} from './ppic/StationPanel.js';
export {PurchasingPanel as HostedPurchasingPanel} from './purchasing/PurchasingPanel.js';
export {HostedPPICProvider,HostedPurchasingProvider,useHostedPPICPanel,useHostedPurchasingPanel} from './providers.js';
export {getRoomContract,toHostWorld,toRoomLocal} from './contracts.js';
export {HostedMotion} from './host/HostMotion.js';
export type {RoomProps,HostMotionPort,MotionProps,RoomFrame} from './host/types.js';
// Per-instance constructors only. No engine is created or initialized at module scope.
export {PPICWorkspace} from './ppic/workspace.js';
export {LocalPreviewPort as PPICDemoPort} from './ppic/localPreview.js';
export {syntheticFixture as ppicDemoFixture} from './ppic/fixture.js';
export {PPICWorkspace as PurchasingWorkspace} from './purchasing-vendor/workspace.js';
export {LocalPreviewPort as PurchasingDemoPort} from './purchasing-vendor/localPreview.js';
export {ProcurementEngine,createFixture as purchasingDemoFixture,projectPPIC} from './purchasing/procurement.js';

export {HostedPPICPanelBridge,HostedPurchasingPanelBridge} from './panelBridges.js';
export type {HostedPanelBridgeProps} from './panelBridges.js';
