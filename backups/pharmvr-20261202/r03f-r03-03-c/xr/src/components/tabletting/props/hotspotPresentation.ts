export const HOTSPOT_SIZE=Object.freeze({min:.008,default:.035,max:.045,hover:1.15,maxPixels:12,minDistance:.3});
/** Near camera shrinks the marker; it never enlarges unboundedly. Visual configuration only. */
export function hotspotRadius(distance:number,fov:number,height:number,hover=false){
  if(![distance,fov,height].every(Number.isFinite)||distance<HOTSPOT_SIZE.minDistance||height<=0||fov<=0||fov>=180)return 0;
  const limit=distance*2*Math.tan(fov*Math.PI/360)/height*HOTSPOT_SIZE.maxPixels;
  const size=Math.min(HOTSPOT_SIZE.max,HOTSPOT_SIZE.default*(hover?HOTSPOT_SIZE.hover:1),limit);
  return size<HOTSPOT_SIZE.min?0:size;
}
export function hotspotOccluded(hitDistance:number,targetDistance:number,transparent=false){
  return !transparent&&Number.isFinite(hitDistance)&&hitDistance<targetDistance-.08;
}
export function hotspotInView(point:{x:number;y:number;z:number}){
  return [point.x,point.y,point.z].every(Number.isFinite)&&Math.abs(point.x)<.95&&Math.abs(point.y)<.95&&point.z>=-1&&point.z<=1;
}
export function chooseHotspot<T extends {id:string;distance:number}>(items:T[],visible:(item:T)=>boolean,maxDistance=3.5){
  return items.filter(i=>Number.isFinite(i.distance)&&i.distance>=HOTSPOT_SIZE.minDistance&&i.distance<=maxDistance)
    .sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id)).slice(0,6).find(visible)??null;
}
