import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TAU,add,clamp,colors,deposit,direction,dots,flowDots,lerp,palette,ramp,steel,sweptBlade,tools3D,wave,wrap,type ParticleMotion,type ParticleSample,type StudioTools} from './ParticleStudioGeometry';

function bowlProcess(cut:boolean,sample:ParticleSample):ParticleMotion{
  const {root,surface:s,box,cyl,rod,line,ring,wall,receiver}=tools3D(),cx=-.28,floor=-.42,r=.83;
  wall(root,cx,.045,0,r,r,.93,cut);cyl(root,s.steel,cx,floor,0,r,.05);
  ring(root,cx,.51,0,r);ring(root,cx,-.43,0,r,.033);cyl(root,s.dark,cx,-.63,0,.26,.34);
  const lid=add(root,new T.CylinderGeometry(.84,.84,.04,48,1,false,cut?1.11:0,cut?TAU-2.22:TAU),s.bright,cx,.55,0);
  lid.name='Virtual section of bowl lid';
  const impeller=new T.Group();impeller.position.set(cx,floor+.065,0);root.add(impeller);
  cyl(impeller,s.dark,0,.055,0,.12,.15);
  const blade=sweptBlade(0,0,0,.72,.19,.055);
  for(let i=0;i<3;i++)add(impeller,blade,s.bright).rotation.y=i*TAU/3;
  const chopper=new T.Group();chopper.position.set(cx+.59,-.095,0);root.add(chopper);
  const axle=cyl(chopper,s.dark,.12,0,0,.055,.44);axle.rotation.z=Math.PI/2;
  for(let i=0;i<3;i++){
    const a=i*TAU/3;
    const arm=box(chopper,s.bright,-.04,Math.sin(a)*.13,Math.cos(a)*.13,.055,.050,.265);
    arm.rotation.x=-a+.14;
  }
  cyl(root,s.steel,cx+.93,-.09,0,.14,.36).rotation.z=Math.PI/2;
  const topX=-1.02;
  wall(root,topX,1.00,-.12,.33,.073,.48,cut);ring(root,topX,1.24,-.12,.33);
  const feedSpout=wall(root,topX+.048,.655,-.12,.073,.073,.24,cut,s.bright);
  feedSpout.rotation.z=.39;
  line(root,s.dark,[[.55,.56,-.39],[.55,1.07,-.38],[.20,1.21,-.16],[.12,.77,-.07]],.044);
  cyl(root,s.bright,.12,.75,-.07,.060,.10);
  const extension=box(root,s.steel,.78,-.40,.06,.70,.055,.23);extension.rotation.z=-.21;
  const gate=box(root,s.accent,.56,-.30,.07,.044,.22,.22);
  receiver(1.24,-1.04,.08,.40,.39,cut);
  const inlet=dots(root,'Premix entering',40,colors.powder,false),powder=dots(root,'Dry premix',280,colors.powder,false);
  const binder=dots(root,'Binder drops',19,palette.liquid,false),mass=dots(root,'Wet agglomerates',62,colors.wet);
  const damp=dots(root,'Cohesive wetted powder',60,colors.sized);
  const outlet=dots(root,'Wet discharge',27,colors.wet),bin=dots(root,'Receiver wet granules',76,colors.wet);
  return {root,focus:[cx,-.01,0],update(t){
    const charged=ramp(t,.015,.23),wetted=ramp(t,.35,.69),empty=1-ramp(t,.78,.99);
    impeller.rotation.y=-TAU*(t*3.8);chopper.rotation.x=TAU*t*8;
    flowDots(inlet,t,(1-ramp(t,.20,.28)),[[topX,.87,-.12],[topX,.62,-.12],[cx-.32,.39,-.08],[cx-.19,-.24,.02]],.032,.11);
    flowDots(binder,t,ramp(t,.28,.36)*(1-ramp(t,.53,.59)),[[.12,.70,-.07],[.10,.45,-.06],[.035,.13,-.05],[.04,-.10,0]],.025,.056);
    powder.mesh.count=Math.floor(powder.seeds.length*charged*(1-wetted*.95)*empty);
    for(let i=0;i<powder.mesh.count;i++){
      const a=powder.seeds[i],rad=.14+.63*Math.sqrt(a.a),az=a.b*TAU-t*(4.1+a.c);
      powder.put(i,cx+rad*Math.cos(az),floor+.055+(1-rad)*.15+a.c*.14+.035*wave(az/TAU+t*2),rad*Math.sin(az),.037*(.72+.52*a.d),.80,1.06,az);
    }
    powder.finish();
    // Local cohesive masses form where powder is wetted, then redistribute under mixing.
    const cohesive=ramp(t,.32,.45)*(1-ramp(t,.52,.67));
    damp.mesh.count=Math.floor(damp.seeds.length*cohesive);
    for(let i=0;i<damp.mesh.count;i++){
      const a=damp.seeds[i],cluster=i%4,az=TAU*cluster/4-t*3.6;
      damp.put(i,cx+.47*Math.cos(az)+(a.b-.5)*.21,floor+.13+a.c*.11,.47*Math.sin(az)+(a.a-.5)*.19,
        .075*(.70+.65*a.r),.78,1.24,az);
    }
    damp.finish();
    mass.mesh.count=Math.floor(mass.seeds.length*ramp(t,.48,.70)*empty);
    for(let i=0;i<mass.mesh.count;i++){
      const a=mass.seeds[i],az=TAU*a.b-t*4.1,rad=.12+.59*Math.sqrt(a.a),g=(sample==='excess'?.15:.080)*(.77+.74*a.r);
      mass.put(i,cx+rad*Math.cos(az),floor+.10+a.c*.20+.040*wave(az/TAU+t*2),rad*Math.sin(az),g,1.02,1.34,az);
    }
    mass.finish();gate.position.y=-.30+.24*ramp(t,.74,.81);
    flowDots(outlet,t,ramp(t,.75,.81)*(1-ramp(t,.97,1)),[[.43,-.31,.07],[.82,-.34,.07],[1.13,-.42,.07],[1.23,-.83,.08]],.065,.14);
    deposit(bin,ramp(t,.79,.98),1.24,-1.00,.08,.30,.21,.072);
  }};
}

// An open wedge exposes the impeller and the product-facing side of a perforated conical screen.
function coneScreen(kit:StudioTools,cut:boolean){
  const rows:T.BufferGeometry[]=[],bottom=-.38,height=.84,rt=.61,rb=.20,first=cut?1.04:0,arc=TAU-2*first;
  const rad=(y:number)=>lerp(rb,rt,y);
  for(let i=0;i<=10;i++){
    const u=i/10,g=new T.TorusGeometry(rad(u),.0115,6,44,arc);
    g.rotateZ(first-Math.PI/2);g.rotateX(-Math.PI/2);g.translate(0,bottom+u*height,0);rows.push(g);
  }
  const up=new T.Vector3(0,1,0);
  for(let i=0;i<=Math.ceil(arc*4);i++){
    const a=first+arc*i/Math.ceil(arc*4),d=new T.Vector3(Math.sin(a)*(rt-rb),height,Math.cos(a)*(rt-rb));
    const p=new T.Vector3(Math.sin(a)*rb,bottom,Math.cos(a)*rb).addScaledVector(d,.5);
    const g=new T.CylinderGeometry(.011,.011,d.length(),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(p.x,p.y,p.z);rows.push(g);
  }
  const geo=mergeGeometries(rows);rows.forEach(g=>g.dispose());if(geo)add(kit.root,geo,kit.surface.bright);
}
function conical(cut:boolean):ParticleMotion{
  const kit=tools3D(),{root,surface:s,cyl,ring,wall,receiver,rod,box}=kit;
  wall(root,0,.80,0,.88,.59,.66,cut);ring(root,0,1.13,0,.88);ring(root,0,.47,0,.64);
  coneScreen(kit,cut);wall(root,0,-.08,0,.78,.35,1.15,cut,s.steel);
  wall(root,0,-.76,0,.35,.15,.23,cut);ring(root,0,-.88,0,.15,.017);
  box(root,s.dark,0,1.18,-.42,.20,.13,.93);
  const rotor=new T.Group();rotor.name='Conical mill impeller';root.add(rotor);cyl(rotor,s.dark,0,.53,0,.070,1.15);
  for(let i=0;i<3;i++){
    const blade=new T.Group();blade.rotation.y=i*TAU/3;rotor.add(blade);
    rod(blade,s.steel,[.035,.38,0],[.50,.34,.03],.035);
    rod(blade,s.bright,[.50,.34,.03],[.15,-.29,.065],.042);
    rod(blade,s.steel,[.15,-.29,.065],[0,-.22,0],.028);
  }
  receiver(0,-1.38,0,.43,.32,cut);
  const inlet=dots(root,'Wet feed lumps',48,colors.wet),feed=dots(root,'Impeller and screen passage',49,colors.wet);
  const out=dots(root,'Sized wet granules',125,colors.sized),collected=dots(root,'Receiver sized granules',98,colors.sized);
  return {root,focus:[0,.02,0],update(t){
    rotor.rotation.y=-TAU*t*4;
    const entering=1-ramp(t,.76,.94),working=ramp(t,.13,.35)*(1-ramp(t,.86,.995));
    flowDots(inlet,t,entering,[[-.23,1.26,.02],[-.16,.88,.01],[-.18,.67,.02],[-.18,.38,.04]],.080,.33);
    feed.mesh.count=Math.floor(feed.seeds.length*ramp(t,.045,.22)*(1-ramp(t,.78,.96)));
    for(let i=0;i<feed.mesh.count;i++){
      const a=feed.seeds[i],pass=wrap(t*1.9+a.b),az=a.a*TAU-pass*3.15;
      const y=.41-pass*(.27+.42*a.r),wallR=.20+.41*(y+.38)/.84;
      const r=lerp(.12,wallR-.05,ramp(pass,0,.65));
      feed.put(i,r*Math.sin(az),y,r*Math.cos(az),lerp(.094,.061,pass)*(.66+.67*a.d),.85,1.20,az);
    }
    feed.finish();out.mesh.count=Math.floor(out.seeds.length*working);
    for(let i=0;i<out.mesh.count;i++){
      const a=out.seeds[i],p=wrap(t*2.1+a.a),az=TAU*a.b,start=.25-.47*a.r,screenR=.20+.41*(start+.38)/.84;
      const y=lerp(start,-1.11,p),r=p<.18?lerp(screenR-.015,screenR+.073,p/.18):lerp(screenR+.073,.08+.07*a.r,ramp(p,.18,.83));
      out.put(i,r*Math.sin(az),y,r*Math.cos(az),.040*(.76+.59*a.c),.82,1.07,az+p);
    }
    out.finish();deposit(collected,ramp(t,.20,.96),0,-1.35,0,.35,.18,.048);
  }};
}

function drying(cut:boolean,sample:ParticleSample):ParticleMotion{
  const {root,surface:s,cyl,box,ring,wall,line,receiver}=tools3D(),x=-.17;
  const bowl=new T.Group();bowl.name='Removable product bowl';root.add(bowl);
  wall(bowl,x,-.33,0,.65,.40,.70,cut);ring(bowl,x,.02,0,.65);ring(bowl,x,-.68,0,.40,.023);
  wall(root,x,.48,0,.69,.65,.91,cut);wall(root,x,1.04,0,.26,.69,.22,cut);
  cyl(bowl,s.dark,x,-.72,0,.42,.055);
  for(const side of [-1,1]){
    box(bowl,s.steel,x+side*.445,-.58,-.18,.21,.045,.05);box(bowl,s.steel,x+side*.53,-.82,-.18,.04,.54,.05);
    const wheel=cyl(bowl,s.dark,x+side*.53,-1.09,-.18,.074,.047);wheel.rotation.x=Math.PI/2;
  }
  for(const dx of [-.28,0,.28]){
    const mat=steel('#bccac3',.03,.88),bag=cyl(root,mat,x+dx,.73,-.09,.095,.36);
    bag.name='Retention filter';ring(root,x+dx,.902,-.09,.098,.013,s.dark);
  }
  line(root,s.dark,[[-1.18,-1.15,-.09],[x-.17,-1.10,-.09],[x,-.93,0],[x,-.73,0]],.102);
  line(root,s.steel,[[x,1.12,0],[x,1.29,0],[.29,1.32,0],[.73,1.32,0]],.108);
  const dist=new T.InstancedMesh(new T.CylinderGeometry(.023,.023,.014,8),s.bright,24),m=new T.Matrix4();
  for(let i=0;i<24;i++){const a=i*2.39996,r=.33*Math.sqrt((i+.5)/24);m.makeTranslation(x+r*Math.cos(a),-.684,r*Math.sin(a));dist.setMatrixAt(i,m);}
  bowl.add(dist);
  const arrows=new T.Group();arrows.name='Inlet air direction';root.add(arrows);
  for(const dx of [-.235,0,.235])direction(arrows,[x+dx,-.58,.38],[x+dx,-.13,.46],palette.air);
  direction(arrows,[-1.16,-1.02,.11],[x-.43,-1.02,.11],palette.air);
  direction(arrows,[.26,1.33,.125],[.72,1.33,.125],palette.air);
  const bed=dots(bowl,'Fluidized product bed',190,colors.wet),vap=dots(root,'Solvent leaving in exhaust air',29,palette.air,false);
  const inlet=dots(bowl,'Wet granule charge',34,colors.sized),product=dots(root,'Scoop sample transfer',17,colors.dry),collected=dots(root,'Representative sample',40,colors.dry);
  receiver(1.11,-.77,.03,.24,.31,cut);
  const scoop=new T.Group();scoop.name='Sample scoop';root.add(scoop);
  const scoopPan=add(scoop,new T.SphereGeometry(.13,20,8,0,TAU,Math.PI/2,Math.PI/2),s.bright);scoopPan.scale.set(1,.52,.72);
  line(scoop,s.dark,[[.09,0,0],[.21,.05,0],[.38,.12,0]],.026);
  const temp=new T.Color(),wet=new T.Color(colors.wet),partial=new T.Color(palette.partial),dry=new T.Color(colors.dry);
  return {root,focus:[x,.01,0],update(t){
    const drying=ramp(t,.36,.79)*(sample==='endpoint'?1:sample==='initial'?0:.62);
    const air=ramp(t,.22,.34)*(1-ramp(t,.74,.82)),fill=ramp(t,0,.18);
    const shift=(1-ramp(t,.14,.22))+ramp(t,.81,.92);bowl.position.set(.44*shift,-.11*shift,.20*shift);
    arrows.visible=air>.08;
    flowDots(inlet,t,1-ramp(t,.09,.18),[[x+.24,.51,.18],[x+.15,.24,.12],[x,.02,.06],[x-.12,-.38,.02]],.055,.14);
    bed.mesh.count=Math.floor(bed.seeds.length*fill);
    for(let i=0;i<bed.mesh.count;i++){
      const a=bed.seeds[i],az=TAU*a.b+t*(.4+air*2),cycle=wrap(t*(1.8+.55*a.c)+a.a),h=Math.sin(Math.PI*cycle);
      const y=-.61+.18*a.c+air*(.05+(.21+.65*a.r)*h*h);
      const radiusAtY=Math.min(.63,.40+.25*(y+.68)/.70);
      const r=(.11+.82*Math.sqrt(a.d))*radiusAtY*(.88+.08*Math.cos(TAU*cycle));
      bed.put(i,x+r*Math.sin(az),y,r*Math.cos(az),.046*(.75+.67*a.c),.80,1.15,az+cycle*2.5);
    }
    bed.finish();
    if(drying<=.62)temp.copy(wet).lerp(partial,drying/.62);else temp.copy(partial).lerp(dry,(drying-.62)/.38);
    (bed.mesh.material as T.MeshStandardMaterial).color.copy(temp);(product.mesh.material as T.MeshStandardMaterial).color.copy(temp);(collected.mesh.material as T.MeshStandardMaterial).color.copy(temp);
    flowDots(vap,t,ramp(t,.36,.52)*(1-ramp(t,.72,.84)),[[x,-.06,.10],[x+.10,.51,.09],[x+.08,1.09,.075],[x,1.28,0],[.72,1.32,0]],.020,.105);
    const pick=ramp(t,.88,.97);scoop.visible=t>.875;
    scoop.position.set(lerp(x+.46,1.10,pick),-.41+Math.sin(pick*Math.PI)*.55+.30*pick,.23-.20*pick);scoop.rotation.z=-.70*ramp(t,.965,.995);
    flowDots(product,t,ramp(t,.960,.975)*(1-ramp(t,.994,1)),[[1.05,-.15,.03],[1.07,-.36,.03],[1.11,-.65,.03]],.039,.10);
    deposit(collected,ramp(t,.97,.999),1.11,-.74,.03,.18,.073,.040);
  }};
}
export function wetMotion(station:'hsg'|'cw'|'fbd',cut:boolean,sample:ParticleSample){
  return station==='hsg'?bowlProcess(cut,sample):station==='cw'?conical(cut):drying(cut,sample);
}
