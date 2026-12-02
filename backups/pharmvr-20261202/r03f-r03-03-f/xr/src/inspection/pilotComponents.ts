import { HYGIENE_SINK_ID } from '../smartObjects/pilotObjects';
import { captureComponent } from './componentContracts';

export const HYGIENE_FAUCET_ID = 'sensor_faucet';

/** Names and geometry come from the existing WashStation source; no scientific explanation is invented. */
export const hygieneFaucetDescriptor = () => captureComponent({
  componentId:HYGIENE_FAUCET_ID, equipmentId:HYGIENE_SINK_ID, sceneSlug:'hygiene',
  displayName:'Keran sensor', shortDescription:'Keran sensor pada wastafel Hygiene.',
  functionSummary:null,
  inspectionAnchor:{x:0,y:1.163,z:-0.257}, inspectionScale:1,
  capabilities:['INSPECTABLE'], metadataRef:null, contentRef:null,
  tags:['hygiene','wash-station'],
});
