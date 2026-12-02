import {clear,closedDoors} from '../../components/lobby/prototype/arrivalLayout';
import {canStand,closedFactoryDoors} from '../../components/lobby/factory/factoryLayout';
import {freePosition} from '../learning-gallery-r01/layout';
import {readBookmark,writeBookmark,type Bookmark,type NormalRoom,type ResumePose} from './checkpoint';

export const learningRoom = (p:{x:number;z:number}):'gallery'|'training'|'lab' => p.x>14?'lab':p.z<-22?'training':'gallery';
export function normalPoseSafe(room:NormalRoom,pose:ResumePose):boolean {
  if(room==='lobby')return clear(pose.x,pose.z,closedDoors);
  if(room==='factory')return canStand(pose,pose,closedFactoryDoors(),()=>false);
  return learningRoom(pose)===room&&freePosition(pose,{});
}
export function normalBookmark(subject:string):Bookmark|undefined {
  const value=readBookmark(subject);
  if(value&&['lobby','factory','gallery','training','lab'].includes(value.room)
    &&normalPoseSafe(value.room as NormalRoom,value.pose))return value;
}
export function saveNormalBookmark(subject:string,room:NormalRoom,pose:ResumePose,draftStep?:number) {
  if(normalPoseSafe(room,pose))return writeBookmark(subject,room,pose,draftStep);
  return false;
}
