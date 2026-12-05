import * as T from 'three';
import type {Motion} from '../mechanism-05c/types';
import {clamp, ramp, steel, tools3D, type StudioTools} from '../particle-b02/ParticleStudioGeometry';

type V = [number,number,number];

// Use the same material lifecycle as the rest of the studio, including the texture made for each title.
function caption(parent:T.Group, text:string, position:V, width:number, color='#234e51'){
  const material = new T.MeshBasicMaterial({color});
  if(typeof document !== 'undefined'){
    const canvas = document.createElement('canvas');
    canvas.width = 640; canvas.height = 112;
    const context = canvas.getContext('2d');
    if(context){
      context.fillStyle=color; context.fillRect(0,0,640,112);
      context.fillStyle='#ffffff'; context.font='600 54px system-ui'; context.textAlign='center'; context.textBaseline='middle';
      context.fillText(text,320,57,609);
      const texture=new T.CanvasTexture(canvas); texture.colorSpace=T.SRGBColorSpace;
      material.color.set('#ffffff'); material.map=texture;
      material.addEventListener('dispose',()=>texture.dispose());
    }
  }
  const label = new T.Mesh(new T.PlaneGeometry(width,width*112/640),material);
  label.position.set(...position); parent.add(label);
}

function card(kit:StudioTools, name:string, label:string, tint:T.Material, width=.69){
  const group=new T.Group(); group.name=name;
  const {box,surface}=kit;
  box(group,surface.bright,0,.28,0,width,.56,.025);
  box(group,tint,-width*.44,.28,.022,.045,.55,.009);
  caption(group,label,[.014,.43,.022],width*.89);
  for(let i=0;i<3;i++){
    box(group,i===0?tint:surface.steel,-.025-.025*(i%2),.30-i*.077,.019,width*(i===2?.49:.68),.018,.009);
  }
  return group;
}

function bottle(kit:StudioTools,name:string,label:string,small=false){
  const g=new T.Group();g.name=name;
  const {cyl,box,surface}=kit,r=small?.11:.19,h=small?.31:.43;
  cyl(g,surface.bright,0,h/2,0,r,h);
  cyl(g,surface.steel,0,h+.024,0,r*.72,.055);
  cyl(g,surface.accent,0,h+.076,0,r*.81,.07);
  box(g,surface.dark,0,h*.52,r*.96,r*1.45,h*.46,.019);
  caption(g,label,[0,h*.58,r*1.036],r*1.54);
  for(let i=0;i<7;i++)box(g,surface.bright,(i-3)*r*.135,h*.40,r*1.035,.008+(i%3)*.003,h*.10,.008);
  return g;
}

function tray(kit:StudioTools,name:string,label:string,tint:T.Material,x:number,y:number,z:number){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);kit.root.add(g);
  const {box,surface}=kit;
  box(g,surface.steel,0,-.015,0,.68,.04,.50);
  for(const side of [-1,1])box(g,tint,side*.32,.06,0,.035,.14,.50);
  box(g,tint,0,.05,.24,.67,.14,.035);
  caption(g,label,[0,.055,.261],.60);
  return g;
}

function intake():Motion{
  const kit=tools3D(),{root,box,surface}=kit;
  root.name='05D.Intake.Demonstration';
  const held=steel('#aa623f'),verified=steel('#36796c'),amber=steel('#e8a442');
  box(root,surface.bright,0,-.11,0,2.92,.13,1.11);
  const source=bottle(kit,'SourceContainer','Asal'),child=bottle(kit,'IssuedPortion','Uji',true);
  root.add(source,child);
  const request=card(kit,'Request','Permintaan',surface.accent);
  request.position.set(-.96,-.04,-.33);root.add(request);
  const scan=new T.Group();scan.name='LabelReader';scan.position.set(-.30,-.05,-.20);root.add(scan);
  box(scan,surface.dark,0,.05,0,.22,.08,.25);
  box(scan,surface.steel,0,.27,0,.075,.39,.08);
  box(scan,surface.dark,0,.48,.10,.28,.14,.26);
  box(scan,surface.accent,0,.435,.245,.23,.04,.024);
  const beam=box(scan,amber,0,.35,.29,.34,.018,.018);
  const accepted=tray(kit,'VerifiedTray','Diterima',verified,.48,-.045,.20);
  const hold=tray(kit,'HoldTray','Ditahan',held,1.17,-.045,.20);
  const scanCard=card(kit,'ReadLabel','Hasil pindai',surface.steel,.64);
  scanCard.position.set(-.24,-.04,-.38);root.add(scanCard);
  const issue=card(kit,'UseRecord','Pengujian',verified,.64);issue.position.set(.51,-.04,-.36);root.add(issue);
  const holdCard=card(kit,'HoldRecord','Alasan tahan',held,.65);holdCard.position.set(1.16,-.04,-.36);root.add(holdCard);
  const ranges:Record<string,[number,number]>={source:[0,.15],scan:[.17,.40],verify:[.42,.62],receive:[.62,.82],issue:[.84,1],result:[1,1]};
  return {root,focus:(stage):V=>{
    if(stage==='scan'||stage==='verify')return [-.28,.25,.13];
    if(stage==='receive'||stage==='issue'||stage==='result')return [.62,.24,.10];
    return [-.34,.25,0];
  },update(stage,phase,_cut,example){
    const [start,end]=ranges[stage]??[0,1],t=start+(end-start)*phase,bad=example==='deviation';
    const toScan=ramp(t,.08,.25),route=ramp(t,.61,.81);
    const finalX=bad?hold.position.x:accepted.position.x;
    source.position.set(T.MathUtils.lerp(T.MathUtils.lerp(-.99,-.30,toScan),finalX,route),-.03+.055*Math.sin(Math.PI*route),.17);
    child.visible=!bad&&t>.82;
    child.position.set(T.MathUtils.lerp(accepted.position.x,-.31,ramp(t,.83,.99)),0,.39);
    beam.visible=t>=.17&&t<=.59;beam.position.y=.29+.095*Math.sin(phase*Math.PI*2);
    scanCard.visible=t>=.32;issue.visible=!bad&&t>=.86;holdCard.visible=bad&&t>=.74;
  }};
}

function lims():Motion{
  const kit=tools3D(),{root,box,surface}=kit;
  root.name='05D.LIMS.Demonstration';
  const teal=steel('#347c73'),ochre=steel('#ae7440');
  box(root,surface.bright,0,-.10,0,2.97,.12,1.05);
  const origin=bottle(kit,'SpecimenArchive','Alikuot');origin.position.set(-1.15,-.035,.23);root.add(origin);
  const source=card(kit,'MethodIdentity','Sampel · metode',surface.dark);
  source.position.set(-1.04,-.02,-.30);root.add(source);
  const raw=card(kit,'RawRecord','Observasi',surface.steel,.60),
    first=card(kit,'FirstResult','Hasil awal',teal,.65),repeat=card(kit,'RepeatResult','Uji ulang',ochre,.65),
    note=card(kit,'ReviewNote','Telaah lokal',surface.accent,.68);
  root.add(raw,first,repeat,note);
  const correction=card(kit,'InstrumentHistory','Jejak alat',ochre,.57);
  correction.position.set(.39,-.019,.40);root.add(correction);
  const monitor=new T.Group();monitor.position.set(.57,-.04,-.36);root.add(monitor);
  box(monitor,surface.steel,0,.06,0,.32,.07,.23);
  box(monitor,surface.steel,0,.22,0,.085,.25,.07);
  box(monitor,surface.dark,0,.68,0,1.25,.62,.07);
  caption(monitor,'Telaah hasil',[0,.86,.040],1.05);
  const rows=[0,1,2].map(i=>box(monitor,i===1?ochre:teal,-.035,.71-i*.095,.045,.93,.039,.011));
  const ranges:Record<string,[number,number]>={trace:[0,.16],raw:[.18,.35],'result-initial':[.38,.54],repeat:[.56,.75],review:[.77,.98],result:[1,1]};
  return {root,focus:(stage):V=>stage==='trace'?[-.95,.25,.2]:stage==='raw'?[-.51,.32,0]:stage==='repeat'?[.30,.32,.12]:[.38,.43,0],
    update(stage,phase,_cut,example){
      const [start,end]=ranges[stage]??[0,1],t=start+(end-start)*clamp(phase);
      const comparison=stage==='repeat'||stage==='overview'||stage==='review'||example==='deviation';
      raw.visible=t>=.17;first.visible=t>=.36;repeat.visible=comparison&&t>=.55;
      note.visible=t>=.76;correction.visible=example==='deviation'&&t>=.77;
      raw.position.set(-.54,-.08+.07*ramp(t,.18,.30),.11);
      first.position.set(-.04,-.12+.11*ramp(t,.37,.51),.18);
      repeat.position.set(.65+.23*(1-ramp(t,.56,.71)),-.13+.12*ramp(t,.56,.71),.18);
      note.position.set(1.14,-.14+.13*ramp(t,.76,.94),-.16);
      rows[0].visible=first.visible;rows[1].visible=repeat.visible;rows[2].visible=note.visible;
    }};
}

export function createWorkflow(station:'intake'|'lims'):Motion{
  return station==='intake'?intake():lims();
}
