import*as THREE from'three';
type V={id:string;p:number[];n:number[];uv:number[]};
const lerp=(a:V,b:V,t:number):V=>({id:[a.id,b.id].sort().join(':'),p:a.p.map((x,i)=>x+(b.p[i]-x)*t),n:a.n.map((x,i)=>x+(b.n[i]-x)*t),uv:a.uv.map((x,i)=>x+(b.uv[i]-x)*t)});
/** Keep the approved Vira head/coat texture; replace only the visibly damaged lower scan.
 * The source geometry/texture is read-only. Each output is owned by one Fiber mesh.
 */
export class GowningViraUpperGeometry extends THREE.BufferGeometry{
 constructor(source:THREE.BufferGeometry,cutY:number){super();const p=source.getAttribute('position'),n=source.getAttribute('normal'),u=source.getAttribute('uv'),index=source.index,positions:number[]=[],normals:number[]=[],uvs:number[]=[],indices:number[]=[],vertices=new Map<string,number>();
 const vertex=(i:number):V=>({id:String(i),p:[p.getX(i),p.getY(i),p.getZ(i)],n:n?[n.getX(i),n.getY(i),n.getZ(i)]:[0,0,1],uv:u?[u.getX(i),u.getY(i)]:[0,0]});
 const push=(v:V)=>{
   let index=vertices.get(v.id);
   if(index===undefined){index=positions.length/3;vertices.set(v.id,index);positions.push(...v.p);normals.push(...v.n);uvs.push(...v.uv);}
   indices.push(index);
 };
 for(let i=0;i<(index?.count??p.count);i+=3){const tri=[0,1,2].map(k=>vertex(index?index.getX(i+k):i+k)),poly:V[]=[];
  for(let k=0;k<3;k++){const a=tri[k],b=tri[(k+1)%3],insideA=a.p[1]>=cutY,insideB=b.p[1]>=cutY;if(insideA)poly.push(a);if(insideA!==insideB)poly.push(lerp(a,b,(cutY-a.p[1])/(b.p[1]-a.p[1])));}
  for(let k=1;k+1<poly.length;k++){push(poly[0]);push(poly[k]);push(poly[k+1]);}
 }
 this.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));this.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));this.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));this.setIndex(indices);this.normalizeNormals();this.computeBoundingBox();this.computeBoundingSphere();
 }
}
function surface(target:THREE.BufferGeometry,rows:number[][],sides:number,kind:'leg'|'shoe'|'sole'){
 const p:number[]=[],uv:number[]=[],ix:number[]=[];
 for(const sign of[-1,1]){const first=p.length/3;
 for(let j=0;j<rows.length;j++){const[y,z,rx,rz]=rows[j];for(let i=0;i<=sides;i++){const a=i/sides*Math.PI*2,fold=kind==='leg'?.0013*Math.cos(a*6+y*42):0;
  if(kind==='leg')p.push(sign*.084+(rx+fold)*Math.cos(a),y,z+(rz+fold)*Math.sin(a));
  else p.push(sign*.084+rx*Math.cos(a),y+rz*Math.sin(a)-(kind==='sole'?.011:0),z);
  uv.push(i/sides,j/(rows.length-1));
  if(j&&i){const q=first+j*(sides+1)+i;if(kind==='leg')ix.push(q-sides-2,q-1,q-sides-1,q-1,q,q-sides-1);else ix.push(q-sides-2,q-sides-1,q-1,q-1,q-sides-1,q);}
 }}
 }
 target.setAttribute('position',new THREE.Float32BufferAttribute(p,3));target.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));target.setIndex(ix);target.computeVertexNormals();target.computeBoundingBox();target.computeBoundingSphere();
}
export class GowningViraLegGeometry extends THREE.BufferGeometry{
 constructor(){super();surface(this,[[.09,0,.042,.048],[.13,0,.044,.046],[.22,-.006,.049,.05],[.33,-.009,.055,.057],[.43,-.012,.061,.067],[.57,-.009,.07,.079],[.68,0,.08,.086]],32,'leg');}
}
export class GowningViraShoeGeometry extends THREE.BufferGeometry{
 constructor(sole=false){super();surface(this,sole?[[.025,-.07,.015,.014],[.025,-.06,.049,.014],[.025,.03,.057,.014],[.025,.13,.058,.013],[.025,.18,.041,.010],[.025,.193,.008,.004]]:[[.055,-.068,.01,.015],[.065,-.06,.045,.040],[.069,-.015,.052,.043],[.061,.04,.056,.030],[.054,.13,.055,.022],[.049,.18,.037,.016],[.045,.192,.006,.004]],32,sole?'sole':'shoe');}
}

