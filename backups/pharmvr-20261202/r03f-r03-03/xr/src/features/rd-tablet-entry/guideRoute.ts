import {areaAt, blocked, clearPath, doors, frames} from '../rd-complex-r01/layout';
import {analyticalLayout} from '../rd-complex-r01/analyticalPlan';
import {particleLayout} from '../rd-complex-r01/wetBayPlan';
import {locationName, type Place, type Point} from './places';

const step=.5, width=117, height=95, xmin=-31, zmin=-34;
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(index:number):Point=>({x:xmin+(index%width)*step,z:zmin+Math.floor(index/width)*step});
const gridIndex=(p:Point)=>Math.round((p.z-zmin)/step)*width+Math.round((p.x-xmin)/step);
let cached:{key:string;parents:Int32Array}|undefined;
function nearestCell(p:Point){
  const center=gridIndex(p);
  let best=-1,shortest=Infinity;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const id=center+i+j*width;
    if(id<0||id>=width*height)continue;
    const cell=point(id),d=distance(p,cell);
    if(d<shortest&&clearPath(p,cell)){best=id;shortest=d;}
  }
  return best;
}
// Reverse flood fill uses the navigation collider at real scale. Closed doors remain barriers.
function field(goal:number,key:string){
  if(cached?.key===key)return cached.parents;
  const parents=new Int32Array(width*height).fill(-1);
  const queue=new Int32Array(parents.length);
  const free=new Int8Array(parents.length);
  let begin=0,end=1;
  parents[goal]=goal;queue[0]=goal;
  while(begin<end){
    const index=queue[begin++],here=point(index);
    for(const offset of [-width,1,width,-1]){
      const next=index+offset;
      if(next<0||next>=parents.length||parents[next]!==-1||free[next]<0)continue;
      const cell=point(next);
      if(distance(here,cell)>step+.01)continue;
      if(!free[next])free[next]=blocked(cell)?-1:1;
      if(free[next]<0||!clearPath(here,cell))continue;
      parents[next]=index;queue[end++]=next;
    }
  }
  cached={key,parents};return parents;
}
function walkPath(from:Point,to:Point){
  if(clearPath(from,to))return [from,to];
  const start=nearestCell(from),end=nearestCell(to);
  if(start<0||end<0)return [];
  const mask=doors.map(d=>frames[d.id].progress>=.9?'1':'0').join('');
  const parents=field(end,[end,mask,analyticalLayout.active,particleLayout.active].join(':'));
  if(parents[start]===-1)return [];
  const raw=[from];
  for(let i=start;i!==end;i=parents[i])raw.push(point(i));
  raw.push(point(end),to);
  const path=[from];
  for(let i=0;i<raw.length-1;){
    let j=raw.length-1;
    while(j>i+1&&!clearPath(raw[i],raw[j]))j--;
    path.push(raw[j]);i=j;
  }
  return path;
}
export function guideRoute(pose:Point & {yaw:number},place:Place){
  const area=areaAt(pose);
  let to=place.stop, target=place.name, openDoor=false;
  if(area!==place.area){
    const leaving=doors.find(d=>d.id===area);
    const door=leaving??doors.find(d=>d.id===place.area);
    if(door){
      const sign=door.vertical?(door.x<0?-1:1):-1;
      const open=frames[door.id].progress>=.9;
      const offset=(leaving?-1:1)*sign*(open?1:-1)*.82;
      to={x:door.x+(door.vertical?offset:0),z:door.z+(!door.vertical?offset:0)};
      target='pintu '+locationName(door.id).replace(' · ',' ');
      openDoor=!open&&distance(pose,to)<1.35;
      if(openDoor)target='pintu '+locationName(door.id).split(' · ')[0];
    }
  }
  const path=walkPath(pose,to);
  const near=area===place.area&&distance(pose,place.stop)<1.05;
  const aim=openDoor?(doors.find(d=>d.id===area)??doors.find(d=>d.id===place.area))!:
    near?place.marker:path[1]??to;
  const bearing=Math.atan2(-(aim.x-pose.x),-(aim.z-pose.z));
  const delta=Math.atan2(Math.sin(bearing-pose.yaw),Math.cos(bearing-pose.yaw));
  const direction=Math.abs(delta)<.44?'Terus ke depan':Math.abs(delta)>2.5?'Berbalik':delta>0?'Ke kiri':'Ke kanan';
  const meters=Math.round(path.slice(1).reduce((n,p,i)=>n+distance(path[i],p),0));
  const message=near?(place.id==='xl'?'Anda tiba. Pilih Mesin Cetak Tablet.':'Anda tiba di '+place.name+'.'):
    openDoor?'Hadap dan buka '+target+'.':!path.length?'Kembali ke jalur pejalan kaki untuk melihat arah.':
    direction+' menuju '+target+' · '+Math.max(1,meters)+' m';
  return {path,aim,delta,near,openDoor,message,target};
}
