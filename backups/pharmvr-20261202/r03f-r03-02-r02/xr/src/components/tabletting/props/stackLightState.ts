export type StackLightPreview='OFF'|'READY'|'WARNING'|'FAULT';
/** Simulation state indicator, not a certified alarm or manufacturer mapping. */
export const stackLightState=(status:string)=>Object.freeze({green:status==='READY'||status==='RUNNING',amber:status==='WARNING',red:status==='FAULT'});
