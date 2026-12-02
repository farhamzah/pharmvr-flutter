import {memo, useEffect, useMemo} from 'react';
import {BufferGeometry,Float32BufferAttribute,DoubleSide} from 'three';
import {Geometry,Kit,notebook,vial} from './DGeometry';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';

type Room='reception'|'receiving'|'design'|'preform'|'formula'|'pilot'|'testing'|'stability'|'review';
type Pad=readonly [x:number,z:number,width:number,depth:number,y:number];
type Tag={text:string;sub:string;at:[number,number,number];width:number;yaw?:number};

// Fit-out on existing worktops, within casework or wall-mounted above operator clearance.
// No running setpoints, lot IDs or results are depicted by these stationary fixtures.
function wallShelf(k:Kit,x:number,y:number,z:number,width:number,depth:number,face=1){
  k.box('steel',[x,y,z+face*depth/2],[width,.034,depth]);
  k.box('graphite',[x,y-.025,z+face*(depth-.011)],[width,.045,.020]);
  for(const offset of [-.39,.39]){
    const cx=x+offset*width;
    k.box('steel',[cx,y-.124,z+face*.032],[.038,.26,.045]);
    k.pipe('steel',[cx,y-.232,z+face*.044],[cx,y-.03,z+face*depth*.81],.012);
  }
}
function liddedBin(k:Kit,x:number,y:number,z:number,width:number,depth:number,height:number){
  k.box('sage',[x,y+height/2,z],[width,height,depth]);
  k.box('shell',[x,y+height+.014,z],[width+.014,.028,depth+.014]);
  k.box('graphite',[x,y+height*.62,z+depth/2+.005],[width*.34,.030,.010]);
  k.box('paper',[x,y+height*.36,z+depth/2+.010],[width*.32,height*.24,.008]);
}
function recess(k:Kit,x:number,y:number,z:number,width:number,height:number){
  k.box('graphite',[x,y,z],[width,height,.048]);
  k.box('sage',[x,y,z+.032],[width-.09,height-.10,.018]);
  for(const side of [-1,1])k.box('steel',[x+side*(width/2-.019),y,z+.039],[.027,height,.030]);
}
function flatLight(k:Kit,x:number,y:number,z:number,width:number){
  for(const side of [-1,1])k.pipe('steel',[x+side*width*.36,3.70,z],[x+side*width*.36,y+.035,z],.011);
  k.box('graphite',[x,y,z],[width,.075,.268]);
  k.box('task',[x,y-.040,z],[width-.085,.010,.205]);
}
function tubeRack(k:Kit,x:number,y:number,z:number,count:number){
  k.box('trim',[x,y+.012,z],[count*.058+.052,.022,.171]);
  for(const s of [-1,1])k.box('steel',[x+s*(count*.029+.013),y+.057,z],[.012,.103,.15]);
  k.box('steel',[x,y+.093,z],[count*.058+.051,.013,.131]);
  for(let i=0;i<count;i++){const cx=x+(i-(count-1)/2)*.058;
    k.cylinder('glass',[cx,y+.095,z],.017,.015,.137,undefined,12);
    k.cylinder(i%2?'amber':'teal',[cx,y+.170,z],.018,.018,.012,undefined,12);
  }
}
function equipmentGrid(k:Kit,x:number,y:number,z:number,w:number,h:number){
  recess(k,x,y,z,w,h);
  for(const xoff of [-.33,-.166,0,.166,.33])k.box('steel',[x+xoff*w,y,z+.049],[.005,h*.86,.008]);
  for(const yoff of [-.35,-.175,0,.175,.35])k.box('steel',[x,y+yoff*h,z+.050],[w*.93,.006,.008]);
}
function pilot(k:Kit){
  // Wet-zone clean utility drop: branch lines, unions, valved and capped use points stay against the wall.
  const z=-14.316;
  for(const [i,x] of [-16.21,-15.84].entries()){
    k.cylinder('steel',[x,2.24,z],.037,.037,2.49,undefined,14);
    for(const y of [1.47,2.44,3.26]){
      k.cylinder('graphite',[x,y,z],.052,.052,.036,undefined,14);
      k.box('steel',[x,y,z+.078],[.123,.059,.150]);
    }
    k.pipe('steel',[x,1.095,z],[x,1.095,z-.16],.045);
    k.cylinder('dark',[x,1.095,z-.195],.053,.053,.063,[Math.PI/2,0,0],14);
    k.box(i?'amber':'teal',[x+.075,1.225,z-.052],[.169,.030,.036],[0,0,.20]);
  }
  // Removable clean tooling is turned down on a wall rack over the cleaning footprint.
  k.box('steel',[-18.51,1.755,-14.264],[1.55,.093,.067]);
  for(const [i,x] of [-19.03,-18.81,-18.58,-18.33,-18.10].entries()){
    k.pipe('trim',[x,1.765,-14.292],[x,1.833,-14.431],.016);
    k.pipe('steel',[x,1.806,-14.42],[x,1.39,-14.515],.014);
    if(i%2)k.oval('steel',[x,1.30,-14.526],[.054,.081,.025]);
    else k.cylinder('steel',[x,1.343,-14.526],.060,.037,.110,[.14,0,0],16);
  }
  // Closed engineering-sample transfer case nests on the actual trolley lower shelf.
  liddedBin(k,-11.80,.265,-21.51,.48,.53,.26);
  flatLight(k,-17.46,2.73,-21.91,1.79);
  // Materials lift platform at the marked loading bay with a low rim, not a new floor obstruction.
  k.box('graphite',[-7.97,.224,-20.04],[.50,.025,.62]);
}
function testing(k:Kit){
  // Facing the dissolution bench: stainless service panel and capped media manifolds off the instrument footprint.
  recess(k,22.87,1.53,-13.824,6.03,.56);
  for(const x of [20.45,21.62,22.84,24.04,25.27]){
    k.box('graphite',[x,1.50,-13.767],[.26,.23,.035]);
    for(const dx of [-.059,.059]){
      k.cylinder('steel',[x+dx,1.505,-13.735],.034,.034,.041,[Math.PI/2,0,0],12);
      k.cylinder('trim',[x+dx,1.505,-13.707],.023,.023,.019,[Math.PI/2,0,0],12);
    }
  }
  flatLight(k,21.96,2.851,-12.06,3.46);
  // Removable aliquot rack and capped containers on separate ledges at the wet bench.
  wallShelf(k,22.13,1.222,-13.792,.94,.34);
  tubeRack(k,22.11,1.243,-13.607,7);
  wallShelf(k,25.08,1.268,-13.791,.68,.31);
  for(const x of [24.91,25.10,25.25])vial(k,x,1.285,-13.625,x!==25.10,.83);
  // Shutoff/service access below the bench top; kept clear of the clearance in front.
  for(const x of [20.10,24.67]){
    k.box('graphite',[x,.534,-12.241],[.394,.289,.035]);
    for(let i=0;i<4;i++)k.box('steel',[x,.457+i*.043,-12.218],[.322,.017,.019]);
  }
}
function reception(k:Kit){
  // Model-scale development samples are displayed on stepped, edge-lit plinths beneath the existing glass case.
  k.box('graphite',[3.39,1.244,6.49],[1.81,.067,.463]);
  for(const [i,x] of [2.80,3.36,3.91].entries()){
    k.box('timber',[x,1.301+i*.013,6.48],[.44,.038,.35]);
    if(!i){for(const dx of [-.085,.085])for(const dz of [-.06,.06])k.cylinder('paper',[x+dx,1.342,6.48+dz],.052,.052,.043,undefined,16);}
    else if(i===1){for(const j of [-1,0,1]){k.oval('shell',[x+j*.108,1.373,6.48],[.034,.034,.077]);k.oval('teal',[x+j*.108,1.373,6.512],[.034,.034,.045]);}}
    else {k.box('steel',[x,1.357,6.49],[.330,.016,.218]);for(const dx of [-.087,0,.087])for(const dz of [-.050,.050])k.oval('glass',[x+dx,1.38,6.49+dz],[.033,.028,.042]);}
  }
  k.box('trim',[-2.99,.703,7.887],[2.68,.66,.032]);
  for(let i=0;i<19;i++)k.box('timber',[-4.215+i*.137,.704,7.917],[.088,.60,.028]);
  k.box('graphite',[-2.97,.328,7.889],[2.58,.048,.050]);
  k.box('timber',[-3.00,1.967,6.125],[3.15,1.61,.029]);
  for(const x of [-4.61,-1.41])k.box('steel',[x,1.97,6.144],[.020,1.62,.037]);
}
function receiving(k:Kit){
  // The actual sample registration worktop gains a hooded reader cradle and label stock beside the printer.
  const x=6.36,z=6.61;
  k.box('graphite',[x,.967,z],[.31,.048,.253]);
  k.pipe('steel',[x-.14,.985,z-.093],[x-.14,1.287,z-.093],.018);
  k.pipe('steel',[x-.14,1.287,z-.093],[x+.071,1.287,z-.093],.018);
  wallShelf(k,8.62,1.53,6.127,1.95,.36);
  for(const [i,px] of [8.05,8.52,9.04].entries()){
    if(i===0)liddedBin(k,px,1.549,6.331,.31,.23,.123);
    else {k.cylinder('paper',[px,1.647,6.34],.082,.082,.143,[0,0,Math.PI/2],16);k.cylinder('timber',[px+.074,1.647,6.34],.034,.034,.014,[0,0,Math.PI/2],14);}
  }
  // Small insulated shipper at the existing service dock. Sealed lid, edge guards and label envelope.
  liddedBin(k,10.31,.725,8.73,.49,.71,.33);
  for(const dz of [-.262,.262])k.box('dark',[10.31,1.087,8.73+dz],[.469,.006,.025]);
  k.box('paper',[10.31,1.089,8.73],[.215,.004,.153]);
}
function design(k:Kit){
  // Translating monitor arms keep the collaborative worksurface free for material comparators.
  for(const x of [-8.64,-6.64,-4.46]){
    const z=-3.30;k.box('graphite',[x+.27,.786,z],[.20,.042,.137]);
    k.pipe('steel',[x+.27,.79,z],[x+.27,1.213,z],.019);
    k.pipe('graphite',[x+.27,1.186,z],[x+.09,1.251,z+.033],.018);
    k.pipe('steel',[x+.09,1.251,z+.033],[x,1.20,z+.145],.014);
  }
  flatLight(k,-7.7,2.76,1.16,2.16);
  k.box('graphite',[-7.63,.789,1.22],[.90,.048,.471]);
  for(const [i,x] of [-7.93,-7.64,-7.36].entries()){
    k.box('paper',[x,.817,1.22],[.245,.006,.382]);
    for(const dz of [-.066,.016,.091])k.cylinder(i===1?'amber':'shell',[x,.836,1.22+dz],.028,.030,.031,undefined,14);
    k.box('trim',[x,.822,1.077],[.147,.007,.016]);
  }
  wallShelf(k,-6.77,1.806,-3.813,5.58,.225);
  for(const [i,x] of [-9.00,-8.68,-8.36,-5.13,-4.80].entries())liddedBin(k,x,1.825,-3.689,.247,.177,.129+i%2*.055);
}
function preform(k:Kit){
  // Shallow service bridge behind the DSC and ATR benches; removable shields clip to the rails.
  recess(k,6.62,1.49,-3.825,6.71,.535);
  for(const [i,x] of [4.10,5.74,6.57,8.02,9.69].entries()){
    k.box('graphite',[x,1.49,-3.773],[.26,.207,.028]);
    k.cylinder('steel',[x-.046,1.492,-3.745],.039,.039,.024,[Math.PI/2,0,0],14);
    k.cylinder(i%2?'blue':'trim',[x-.046,1.492,-3.721],.025,.025,.023,[Math.PI/2,0,0],12);
    k.box('paper',[x+.064,1.49,-3.747],[.066,.045,.008]);
  }
  flatLight(k,6.47,2.82,-2.42,3.40);
  wallShelf(k,9.31,1.143,-3.786,1.01,.31);tubeRack(k,9.30,1.162,-3.60,8);
}
function formula(k:Kit){
  // Local three-sided bench hood around the weighing station. The front remains open to the real scale.
  const x=-9.15,z=-12.96;
  for(const s of [-1,1]){
    k.box('steel',[x+s*.52,1.341,z],[.023,.817,.65]);
    k.box('glass',[x+s*.496,1.34,z+.075],[.010,.69,.397]);
  }
  k.box('graphite',[x,1.770,z],[1.07,.066,.71]);k.box('task',[x,1.733,z+.05],[.93,.010,.10]);
  k.box('graphite',[x,1.397,z-.352],[.95,.304,.041]);
  for(let n=0;n<8;n++)k.box('steel',[x,1.283+n*.032,z-.324],[.87,.011,.013]);
  wallShelf(k,-4.37,1.60,-13.804,2.27,.327);
  for(const [i,px] of [-5.09,-4.62,-4.13,-3.66].entries()){
    if(i<2)liddedBin(k,px,1.620,-13.625,.374,.240,.125);
    else {k.cylinder('steel',[px,1.694,-13.626],.078,.060,.142,undefined,16);k.box('steel',[px+.088,1.70,-13.627],[.075,.021,.024]);}
  }
}
function stability(k:Kit){
  // Pass-off tray at the real pull desk. Separators keep the outer presentation packs traceable.
  k.box('steel',[9.33,.936,-17.54],[.72,.037,.29]);
  for(const [i,x] of [9.07,9.29,9.53].entries()){
    k.box(i===1?'sage':'paper',[x,1.044,-17.53],[.166,.185,.185]);
    k.box('trim',[x,1.045,-17.432],[.113,.031,.009]);
  }
  flatLight(k,8.74,2.66,-17.31,1.92);
  // Wall-mounted chart-recorder enclosure and alarm repeater, behind the existing monitoring desk.
  k.box('steel',[7.96,1.92,-23.794],[.397,.44,.116]);k.box('graphite',[7.96,1.929,-23.725],[.303,.233,.018]);
  k.box('paper',[7.96,1.939,-23.712],[.244,.176,.009]);
  for(const y of [1.897,1.941,1.983])k.box('sage',[7.96,y,-23.704],[.197,.003,.004]);
  k.pipe('steel',[7.96,2.143,-23.782],[7.96,2.763,-23.782],.014);
}
function review(k:Kit){
  // Three physical indexed sample compartments on the meeting table, away from the live review panel.
  k.box('graphite',[-.85,.792,-30.43],[.996,.049,.48]);
  for(const [i,x] of [-1.166,-.852,-.542].entries()){
    k.box('paper',[x,.823,-30.43],[.275,.013,.385]);
    k.box('trim',[x,.835,-30.562],[.195,.013,.038]);
    for(const dx of [-.058,.058]){k.cylinder(i===1?'amber':'shell',[x+dx,.869,-30.41],.033,.033,.059,undefined,14);}
  }
  flatLight(k,.21,2.715,-30.32,3.78);
  equipmentGrid(k,-3.32,2.04,-33.838,1.47,1.06);
  for(const [i,x] of [-3.73,-3.32,-2.91].entries())k.box(i===1?'paper':'timber',[x,2.07,-33.772],[.288,.494,.010]);
}
// Pre-finished washable wall modules behind occupied benches. Vertical returns and toe coves meet
// the actual wall and avoid door glazing. Pigment variation is baked into vertices, not scene lights.
type WallModule=readonly [cx:number,z:number,width:number,bottom:number,top:number,facing:1|-1];
const walls:Record<Room,WallModule[]>={
  reception:[[-3.15,6.112,3.06,.13,3.01,1]],receiving:[[7.62,6.104,5.39,.12,2.95,1]],
  design:[[-6.61,-3.852,7.39,.10,2.93,1]],preform:[[6.56,-3.851,7.53,.10,2.91,1]],
  formula:[[-6.43,-13.848,7.72,.10,2.91,1]],
  pilot:[[-15.21,-14.205,4.20,.14,1.54,-1],[-18.56,-14.205,2.30,.14,1.54,-1]],
  testing:[[22.29,-13.855,6.62,.13,2.91,1]],
  stability:[[6.64,-23.865,7.64,.11,2.63,1]],review:[[.10,-33.852,10.12,.10,3.35,1]],
};
function WallModules({room}:{room:Room}){
  const geo=useMemo(()=>{
    const pos:number[]=[],col:number[]=[];
    const skins=room==='design'||room==='review'||room==='reception'?[.55,.58,.48]:[.45,.54,.51];
    for(const [x,z,width,lo,hi,face] of walls[room]){
      const n=Math.ceil(width/1.37),w=width/n;
      for(let j=0;j<n;j++){
        const left=x-width/2+j*w+.003;
        const xs=[0,.035,.37,.88,1],ys=[0,.063,.29,.78,.963,1];
        const tonalX=[.76,.92,1.07,.99,.88],tonalY=[.70,.79,.95,1.08,.99,.80];
        const vertex=(i:number,h:number)=>{
          pos.push(left+xs[i]*(w-.006),lo+ys[h]*(hi-lo),z);
          const lum=tonalX[i]*tonalY[h]*(j%2?.99:1.015);
          col.push(skins[0]*lum,skins[1]*lum,skins[2]*lum);
        };
        for(let h=0;h<ys.length-1;h++)for(let i=0;i<xs.length-1;i++){
          if(face===1){vertex(i,h);vertex(i+1,h);vertex(i+1,h+1);vertex(i,h);vertex(i+1,h+1);vertex(i,h+1);}
          else {vertex(i,h);vertex(i+1,h+1);vertex(i+1,h);vertex(i,h);vertex(i,h+1);vertex(i+1,h+1);}
        }
      }
    }
    const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));
    g.setAttribute('color',new Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
  },[room]);
  useEffect(()=>()=>geo.dispose(),[geo]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors roughness={.66} metalness={.09}/></mesh>;
}
const builders:Record<Room,(k:Kit)=>void>={pilot,testing,reception,receiving,design,preform,formula,stability,review};
const tags:Partial<Record<Room,Tag[]>>={
  pilot:[{text:'UTILITAS',sub:'Titik sambung tertutup',at:[-15.96,1.71,-14.407],width:.695,yaw:Math.PI}],
  testing:[{text:'MEDIA & SAMPEL',sub:'Rak alikuot',at:[22.13,1.198,-13.431],width:.68}],
  receiving:[{text:'STOK LABEL',sub:'Registrasi bahan',at:[8.58,1.488,6.505],width:.61}],
};
const pads:Record<Room,Pad[]>={
  reception:[[-3,7.43,2.90,1.08,.017]],receiving:[[7.70,6.62,4.88,.96,.017],[9.84,10.22,.80,1.10,.018]],
  design:[[-7.7,1.14,2.79,1.49,.021]],preform:[[8.66,.89,2.52,1.28,.021]],
  formula:[[-8.35,-9.65,2.77,1.35,.021]],pilot:[[-14.17,-18.2,1.99,1.40,.058],[-9.00,-16,1.49,1.70,.058],[-11.80,-21.45,1.07,1.27,.058]],
  testing:[[22.00,-12.85,5.87,1.72,.040]],stability:[[5.02,-22.53,1.24,1.14,.026],[8.79,-17.21,2.78,1.21,.026]],review:[[.22,-30.31,4.36,1.63,.021]],
};
// One vertex-coloured contact-shadow mesh per fit-out. No new lights, shadow maps or draw loop.
function Contact({items}:{items:Pad[]}){
  const geometry=useMemo(()=>{
    const pos:number[]=[],cols:number[]=[];
    for(const [x,z,w,d,y] of items){
      const ring=(scale:number)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w*.5*scale,y,z+b*d*.5*scale]);
      const inner=ring(.75),outer=ring(1.06);
      const put=(v:number[],a:number)=>{pos.push(...v);cols.push(.13,.18,.17,a);};
      for(let i=0;i<4;i++){const j=(i+1)%4;
        put([x,y,z],.20);put(inner[i],.13);put(inner[j],.13);
        put(inner[i],.13);put(outer[i],0);put(outer[j],0);put(inner[i],.13);put(outer[j],0);put(inner[j],.13);
      }
    }
    const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('color',new Float32BufferAttribute(cols,4));return g;
  },[items]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} renderOrder={1}><meshBasicMaterial vertexColors transparent depthWrite={false} side={DoubleSide} polygonOffset polygonOffsetFactor={-1}/></mesh>;
}
export const InteriorPolish=memo(function InteriorPolish({room}:{room:Room}){
  return <group name={'R02.Fitout.'+room}>
    <WallModules room={room}/><Geometry build={builders[room]}/><Contact items={pads[room]}/>
    {tags[room]?.map(t=><CanvasSign key={t.text} text={t.text} sub={t.sub} position={t.at} width={t.width} height={.126} rotation={[0,t.yaw??0,0]} bg="#3c524f" fg="#f2efe0"/>)}
  </group>;
});
