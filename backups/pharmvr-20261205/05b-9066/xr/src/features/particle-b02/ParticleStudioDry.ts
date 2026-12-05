import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TAU,add,colors,deposit,dots,flowDots,lerp,ramp,seeds,steel,tools3D,wave,wrap,type ParticleMotion,type StudioTools} from './ParticleStudioGeometry';

const ribbonColor='#ba8b48';
type Point=[number,number,number];

function merged(parent:T.Group,parts:T.BufferGeometry[],material:T.Material){
  const geometry=mergeGeometries(parts);
  for(const part of parts)part.dispose();
  if(geometry)add(parent,geometry,material);
}

function labelNode(parent:T.Group,name:string){
  const group=new T.Group();group.name=name;parent.add(group);return group;
}

// A single moving sheet follows the nip, then bends down under its own weight.
function ribbonSheet(parent:T.Group){
  const length=32,vertices:number[]=[],indices:number[]=[],shades:number[]=[];
  const base=new T.Color(ribbonColor),tint=new T.Color();
  for(let i=0;i<=length;i++){
    const u=i/length,x=.13+.86*u,y=.013-.135*u*u,halfWidth=.145*(.95+.04*Math.sin(i*2.18));
    tint.copy(base).multiplyScalar(i%4===0?.77:1.0);
    for(const [dy,z] of [[.023,halfWidth],[.023,-halfWidth],[-.023,-halfWidth],[-.023,halfWidth]]){
      vertices.push(x,y+dy,z);shades.push(tint.r,tint.g,tint.b);
    }
    if(i<length)for(let side=0;side<4;side++){
      const j=i*4+side,k=i*4+(side+1)%4;
      indices.push(j,k,j+4,k,k+4,j+4);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  const sheet=add(parent,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82}));
  sheet.name='Pita sesudah celah rol';
  return (u:number)=>geo.setDrawRange(0,Math.floor(length*u)*24);
}

function roller(cut:boolean):ParticleMotion{
  const kit=tools3D(),{root,surface,box,cyl,wall,ring,receiver}=kit;
  const amber=steel(ribbonColor,.02,.80);
  box(root,surface.dark,-.15,.02,-.30,1.62,.91,.065);
  wall(root,-.89,.80,0,.37,.128,.65,cut);ring(root,-.89,1.125,0,.37);
  wall(root,-.89,.27,0,.128,.125,.41,cut);
  const feedBar=labelNode(root,'Pengumpan horizontal');
  feedBar.position.set(-.49,.012,0);feedBar.rotation.z=-Math.PI/2;
  wall(feedBar,0,0,0,.177,.177,.94,cut);
  const screw=labelNode(feedBar,'Ulir pengumpan');
  cyl(screw,surface.bright,0,0,0,.035,.91);
  const flight:T.Vector3[]=[];
  for(let i=0;i<76;i++){
    const u=i/75,a=u*TAU*3.5;
    flight.push(new T.Vector3(Math.sin(a)*.110,-.445+.89*u,Math.cos(a)*.110));
  }
  add(screw,new T.TubeGeometry(new T.CatmullRomCurve3(flight),75,.022,6,false),surface.bright);
  const rolls:T.Group[]=[];
  for(const side of [1,-1]){
    const roll=labelNode(root,side>0?'Rol atas':'Rol bawah');roll.position.set(.13,.012+side*.252,0);
    cyl(roll,surface.steel,0,0,0,.231,.47).rotation.x=Math.PI/2;
    cyl(roll,surface.bright,0,0,.237,.221,.016).rotation.x=Math.PI/2;
    cyl(roll,surface.dark,0,0,.251,.060,.029).rotation.x=Math.PI/2;
    for(let j=0;j<3;j++){
      const a=TAU*j/3;box(roll,surface.dark,.127*Math.cos(a),.127*Math.sin(a),.250,.087,.020,.009).rotation.z=a;
    }
    rolls.push(roll);
  }
  if(!cut)box(root,surface.steel,.15,.013,.281,.59,1.04,.038);
  box(root,surface.steel,.78,-.202,-.01,.53,.030,.37).rotation.z=-.22;
  receiver(1.03,-1.02,0,.385,.40,cut);
  const incoming=dots(root,'Serbuk ke pengumpan',58,colors.powder,false);
  const inScrew=dots(root,'Pengumpanan serbuk ke nip',88,colors.powder,false);
  const showSheet=ribbonSheet(root),fall=labelNode(root,'Pecahan pita ke wadah');
  const flakes=seeds(6).map(()=>box(fall,amber,0,0,0,.20,.041,.23));
  const stack=seeds(7).map((s,i)=>{
    const piece=box(root,amber,1.03+.11*(s.b-.5),-.949+.033*i,.14*(s.c-.5),.31,.039,.225);
    piece.rotation.set(.10*(s.b-.5),s.a*2.3,.10*(s.c-.5));return piece;
  });
  return {root,focus:[.08,.02,0],update(t){
    const moving=Math.min(t,.92),running=ramp(t,.14,.23)*(1-ramp(t,.82,.94));
    screw.rotation.y=-moving*TAU*5.6;
    rolls[0].rotation.z=moving*TAU*2.5;rolls[1].rotation.z=-moving*TAU*2.5;
    flowDots(incoming,t,1-ramp(t,.55,.75),[[-.96,1.18,.02],[-.92,.75,.02],[-.90,.40,.02],[-.89,.06,.02]],.032,.195);
    inScrew.mesh.count=Math.floor(inScrew.seeds.length*running);
    for(let i=0;i<inScrew.mesh.count;i++){
      const s=inScrew.seeds[i],u=wrap(t*1.85+s.a),a=s.b*TAU+t*6,local=.082*(1-ramp(u,.73,1));
      inScrew.put(i,lerp(-.90,.119,u),.014+Math.sin(a)*local,Math.cos(a)*local+.085*(s.c-.5),.025*(.70+.56*s.d),.87,1.05,a);
    }
    inScrew.finish();showSheet(ramp(t,.25,.49)*(1-ramp(t,.91,.98)));
    for(let i=0;i<flakes.length;i++){
      const f=flakes[i],u=wrap(t*2.7+i/flakes.length);
      f.visible=t>.43&&t<.96&&i<2;
      f.position.set(1.00+.07*u,-.13-.68*u*u,.035*wave(i+.2));f.rotation.set(.18*u,.26*i,-.20-u*.92);
    }
    for(let i=0;i<stack.length;i++)stack[i].visible=i<Math.ceil(stack.length*ramp(t,.51,.97));
  }};
}

function hammerScreen(kit:StudioTools){
  const pieces:T.BufferGeometry[]=[],r=.59,arc=Math.PI*.90,start=-Math.PI*.95;
  for(let i=0;i<8;i++)pieces.push(new T.TorusGeometry(r,.013,5,38,arc).rotateZ(start).translate(0,.065,-.23+i*.066));
  for(let i=0;i<=18;i++){
    const a=start+arc*i/18;
    pieces.push(new T.CylinderGeometry(.016,.016,.47,6).rotateX(Math.PI/2).translate(r*Math.cos(a),.065+r*Math.sin(a),0));
  }
  merged(kit.root,pieces,kit.surface.bright);
}

function hammer(cut:boolean):ParticleMotion{
  const kit=tools3D(),{root,surface,box,cyl,wall,ring,receiver}=kit;
  const amber=steel(ribbonColor,.025,.80);
  wall(root,-.25,.865,-.025,.43,.16,.53,cut);ring(root,-.25,1.13,-.025,.43);
  wall(root,-.25,.51,-.025,.16,.16,.18,cut);
  cyl(root,surface.dark,0,.065,-.28,.64,.072).rotation.x=Math.PI/2;
  const housing=add(root,new T.CylinderGeometry(.655,.655,.54,60,1,true,Math.PI*.55,Math.PI*1.15),surface.steel,0,.065,0);
  housing.rotation.x=Math.PI/2;
  if(!cut)cyl(root,surface.steel,0,.065,.29,.65,.054).rotation.x=Math.PI/2;
  hammerScreen(kit);
  wall(root,0,-.690,0,.61,.148,.42,cut);ring(root,0,-.91,0,.15,.019);
  receiver(0,-1.40,0,.43,.34,cut);
  const rotor=labelNode(root,'Rotor dengan pemukul');rotor.position.y=.065;
  cyl(rotor,surface.dark,0,0,0,.17,.37).rotation.x=Math.PI/2;
  for(let i=0;i<4;i++){
    const spoke=labelNode(rotor,'Lengan rotor');spoke.rotation.z=TAU*i/4;
    box(spoke,surface.steel,.19,0,0,.33,.081,.20);
    cyl(spoke,surface.dark,.32,0,.108,.043,.041).rotation.x=Math.PI/2;
    const head=box(spoke,surface.bright,.425,-.032,0,.177,.104,.235);head.rotation.z=-.21;
  }
  const marks=seeds(11),chips=marks.map(()=>box(root,amber,0,0,0,.165,.046,.101));
  const breakage=dots(root,'Fragmen tumbukan',40,colors.coarse),through=dots(root,'Butir lolos screen',75,colors.sized);
  const bin=dots(root,'Granul hasil hammer mill',80,colors.coarse);
  return {root,focus:[0,.008,0],update(t){
    rotor.rotation.z=-TAU*Math.min(.945,t)*5.1;
    for(let i=0;i<chips.length;i++){
      const s=marks[i],p=wrap(t*1.47+s.a),chip=chips[i];
      chip.visible=p<ramp(t,0,.17)&&t<.80;
      chip.position.set(-.25+(s.c-.5)*.17+.16*ramp(p,.74,1),1.20-1.03*p,.13*(s.b-.5));
      chip.rotation.set(.3*s.a,p+s.b,-.48+s.d*1.12+p);
    }
    breakage.mesh.count=Math.floor(breakage.seeds.length*ramp(t,.15,.32)*(1-ramp(t,.78,.91)));
    for(let i=0;i<breakage.mesh.count;i++){
      const s=breakage.seeds[i],p=wrap(t*2.8+s.a),a=2.52-p*(3.70+.49*s.b),r=.32+.22*p+.03*s.c;
      breakage.put(i,Math.cos(a)*r,.065+Math.sin(a)*r,.30*(s.d-.5),lerp(.065,.043,p)*(.78+.47*s.r),.85,1.10,a);
    }
    breakage.finish();
    through.mesh.count=Math.floor(through.seeds.length*ramp(t,.28,.43)*(1-ramp(t,.86,.975)));
    for(let i=0;i<through.mesh.count;i++){
      const s=through.seeds[i],u=wrap(t*2.2+s.b),a=-.49-s.a*2.12;
      const x0=.57*Math.cos(a),y0=.065+.57*Math.sin(a),x=lerp(x0,.11*(s.c-.5),ramp(u,.13,.78));
      through.put(i,x,lerp(y0,-1.22,u),(.20-.08*u)*(s.d-.5),.037*(.68+.62*s.r),.79,1.13,a+u);
    }
    through.finish();deposit(bin,ramp(t,.33,.99),0,-1.37,0,.344,.23,.053);
  }};
}

function meshDeck(parent:T.Group,r:number,spacing:number,surface:T.Material){
  const wires:T.BufferGeometry[]=[];
  for(let j=-Math.floor(r/spacing);j<=Math.floor(r/spacing);j++){
    const offset=j*spacing,length=2*Math.sqrt(r*r-offset*offset);
    wires.push(new T.BoxGeometry(length,.017,.015).translate(0,0,offset));
    wires.push(new T.BoxGeometry(.015,.017,length).translate(offset,.008,0));
  }
  merged(parent,wires,surface);
}

function sieve(cut:boolean):ParticleMotion{
  const kit=tools3D(),{root,surface,box,wall,cyl,ring,rod}=kit;
  box(root,surface.accent,0,-1.04,0,1.64,.23,1.05);
  box(root,surface.dark,0,-.877,0,1.39,.07,.83);
  const assembly=labelNode(root,'Susunan dua ayakan dan pan');
  const upper=.35,lower=-.09,pan=-.51,radius=.64;
  const decks=[upper,lower,pan].map((y,i)=>{
    const deck=labelNode(assembly,['Ayakan atas','Ayakan bawah','Pan penampung'][i]);deck.position.y=y;
    wall(deck,0,.141,0,radius,radius,.30,cut);ring(deck,0,.298,0,radius);ring(deck,0,-.01,0,radius,.021);
    if(i===2)cyl(deck,surface.bright,0,-.017,0,radius,.039);
    else meshDeck(deck,radius-.018,i===0?.168:.096,surface.steel);
    return deck;
  });
  cyl(assembly,surface.dark,0,-.686,0,.555,.25);
  for(const side of [-1,1]){
    rod(root,surface.bright,[side*.745,-.91,-.1],[side*.745,.783,-.1],.031);
    cyl(root,surface.dark,side*.745,.76,-.1,.080,.073);
  }
  const cap=labelNode(assembly,'Tutup dan penjepit ayakan');
  wall(cap,0,.048,0,radius,.657,.073,cut);
  add(cap,new T.CylinderGeometry(.64,.64,.022,46,1,false,cut?1.11:0,cut?TAU-2.22:TAU),surface.bright,0,.084,0);
  box(cap,surface.dark,0,.13,-.11,1.52,.065,.078);
  const classes=[
    {pool:dots(assembly,'Fraksi tertahan ayakan atas',34,colors.coarse),grain:.081},
    {pool:dots(assembly,'Fraksi tertahan ayakan bawah',57,colors.sized),grain:.053},
    {pool:dots(assembly,'Fraksi lolos ke pan',80,colors.fine,false),grain:.031},
  ];
  return {root,focus:[0,-.015,0],update(t){
    const shake=ramp(t,.22,.29)*(1-ramp(t,.77,.85)),openEarly=1-ramp(t,.14,.21),lift=ramp(t,.84,.97);
    assembly.position.set(.025*wave(t*16)*shake,.020*wave(t*26)*shake,0);
    cap.position.set(-.42*openEarly,.651+.48*(openEarly+lift),-.18*openEarly);
    decks[0].position.y=upper+.16*lift;decks[1].position.y=lower+.06*lift;
    for(let k=0;k<classes.length;k++){
      const {pool,grain}=classes[k];
      for(let i=0;i<pool.seeds.length;i++){
        const s=pool.seeds[i],arrival=.05+.15*s.a,r=.50*Math.sqrt(s.c),a=TAU*s.b+t*.46*shake;
        const upperPass=k>0?ramp(t,.31+.13*s.a,.43+.14*s.a):0;
        const lowerPass=k===2?ramp(t,.53+.11*s.b,.66+.12*s.b):0;
        const level=lerp(lerp(decks[0].position.y,decks[1].position.y,upperPass),pan,lowerPass);
        const loaded=ramp(t,arrival-.065,arrival+.08);
        const y=level+grain*.72+.073*s.d+shake*.028*Math.abs(wave(t*9+s.a));
        const spiralX=Math.cos(a)*r,spiralZ=Math.sin(a)*r;
        pool.put(i,lerp(-.23+.18*(s.c-.5),spiralX,loaded),lerp(1.03+.18*s.r,y,loaded),lerp(.12*(s.d-.5),spiralZ,loaded),
          grain*ramp(t,arrival-.09,arrival-.052)*(.81+.35*s.d),.82,1.12,a);
      }
      pool.finish();
    }
  }};
}

export function dryMotion(station:'bt'|'hw'|'as',cut:boolean):ParticleMotion{
  if(station==='bt')return roller(cut);
  if(station==='hw')return hammer(cut);
  return sieve(cut);
}
