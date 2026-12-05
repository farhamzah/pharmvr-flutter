import {drawing,paint} from './drawing';
import {blender,bathOrMould,capsules,coating,particleColumn} from './production';
import {liquids,optics,powders,tabletTests,weighing} from './analytical';
import {support,workflow} from './workflow';
import type {Visual} from './lessons';

export const imageWidth=600, imageHeight=274;
export function paintDemo(ctx:CanvasRenderingContext2D,visual:Visual,key:string,stage:number,phase:number){
  ctx.save();ctx.scale(ctx.canvas.width/imageWidth,ctx.canvas.height/imageHeight);
  ctx.fillStyle=paint.pale;ctx.fillRect(0,0,imageWidth,imageHeight);
  ctx.lineCap='round';ctx.lineJoin='round';const d=drawing(ctx);
  switch(visual){
    case 'tumble':blender(d,key,stage,phase);break;
    case 'capsule':capsules(d,key,stage,phase);break;
    case 'coat':coating(d,key,stage,phase);break;
    case 'wurster':case 'spray':particleColumn(d,key,stage,phase);break;
    case 'bath':case 'mould':bathOrMould(d,key,stage,phase);break;
    case 'weigh':case 'lod':weighing(d,key,stage,phase);break;
    case 'flow':case 'tap':case 'sieve':powders(d,key,stage,phase);break;
    case 'inspect':case 'caliper':case 'breaking':case 'friability':case 'capsuleMass':tabletTests(d,key,stage,phase);break;
    case 'disintegrate':case 'dissolve':liquids(d,key,stage,phase);break;
    case 'hplc':case 'uv':case 'dsc':case 'atr':optics(d,key,stage,phase);break;
    case 'workflow':case 'handoff':workflow(d,key,stage,phase);break;
    case 'chill':case 'climate':case 'storage':case 'transfer':case 'divide':case 'compare':support(d,key,stage,phase);break;
    default:{const missing:never=visual;throw new Error('Ilustrasi belum terdaftar: '+missing);}
  }
  ctx.restore();
}
