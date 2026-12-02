import type {ReactNode} from 'react';
import type {RoomId} from './domain';
import {ROOMS} from './layout';
import {useQCComplexStore} from './store';
/** Mount only the occupied room and the two nearby glazed bays. State lives outside geometry. */
export default function RoomLayer({id,children}:{id:RoomId;children:ReactNode}) {
 const active=useQCComplexStore(s=>s.room), x=useQCComplexStore(s=>s.position.x);
 const room=ROOMS.find(room=>room.id===id);
 const mounted=active===id||(active==='factory'?id==='reception':active==='corridor'&&!!room&&Math.abs(x-room.station.x)<3.2);
 return mounted?<group name={'QC-Interior-'+id}>{children}</group>:null;
}
