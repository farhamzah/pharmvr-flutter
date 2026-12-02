import {entryDoors} from './prototype/arrivalLayout';
import {connectorInnerZ,corridorPose,type LobbyPose} from './factory/factoryLayout';

/** One rigid translation for the two existing connector door planes. */
export const factoryConnectionZ=connectorInnerZ-entryDoors.factoryEntry.z;
export function factoryConnectionPose(value:unknown,toFactory:boolean):LobbyPose|undefined{
 if(!value||typeof value!=='object')return;
 const z=(value as Partial<LobbyPose>).z;
 if(typeof z!=='number'||!Number.isFinite(z))return;
 const mapped=z+(toFactory?factoryConnectionZ:-factoryConnectionZ);
 if(toFactory?(mapped<10.2||mapped>11.3):(mapped<-8.6||mapped>-7.9))return;
 return corridorPose(value,mapped);
}
