
import type {EntryAction} from './entryModel';
export type Vec3=[number,number,number];
export type MotionCue={action:EntryAction;at:number;duration:number;from:Vec3;to:Vec3|null};
/** Presentation durations only. Never evidence, an SOP minimum, or a measured learning duration. */
export const REVIEW_MOTION_MS:Record<EntryAction,number>={
  openShoes:750,sit:1050,storeShoes:2200,swing:1900,wear:1700,stand:1000,
  openItems:750,storeItems:2200,closeItems:750,
  tap:2600,soap:3000,rub:7600,rinse:3300,tapOff:1150,dry:4200,inspectExit:1500,
};
const clamp=(x:number)=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
export const ease=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*clamp(t);
export type MotionTiming=Pick<MotionCue,'at'|'duration'>;
export const phase=(m:MotionTiming|null,now:number)=>m?clamp((now-m.at)/Math.max(1,m.duration)):1;
const travel=(t:number)=>t<.34?ease(t/.34):t<.62?1:1-ease((t-.62)/.36);
export type HandPose={p:Vec3;r:Vec3;curl:number;thumb:number;spread:number};
function hand(x:number,y=1.004,z=.235):HandPose{return{p:[x,y,z],r:[.05,0,0],curl:.16,thumb:.15,spread:.04};}
const rubbing=[
 {offset:.035,height:0,roll:1.32,curl:.15,thumb:.22,spread:.037},
 {offset:.019,height:.031,roll:.10,curl:.26,thumb:.31,spread:.022},
 {offset:.019,height:-.031,roll:.10,curl:.26,thumb:.31,spread:.022},
 {offset:.027,height:0,roll:1.12,curl:.43,thumb:.48,spread:.010},
 {offset:.044,height:.014,roll:.65,curl:.56,thumb:.54,spread:.008},
 {offset:.047,height:0,roll:.17,curl:.19,thumb:.21,spread:.037},
] as const;
export function washPresentation(index:number,m:MotionTiming|null,now:number) {
  const t=phase(m,now),wave=Math.sin(t*Math.PI*8),left=hand(-.052),right=hand(.052);
  let foam=0,soap=0,air=0,part:'wet'|'soap'|'palms'|'back-left'|'back-right'|'fingers'|'rinse'|'withdraw'|'dry'='wet';
  const visible=index>=10&&index<=15&&(index!==15||t<1);
  if(index===10||index===13){
    part=index===13?'rinse':'wet';
    const approach=index===10?ease(t/.32):1, turning=Math.sin(t*Math.PI*2);
    left.p=[-.051+.027*wave,1.002,.255-.042*approach+.012*wave];
    right.p=[.055+.027*wave,1.004,.255-.042*approach-.012*wave];
    left.r=[.08,-.095,.24*turning];right.r=[.09,.095,-.25*turning];
    left.curl=.13+.12*ease((turning+1)*.5);right.curl=.13+.12*ease((1-turning)*.5);
    if(index===13)foam=1-ease(t/.82);
  }else if(index===11){
    part='soap';const reach=travel(t);
    right.p=[mix(.052,-.55,reach),mix(1.015,1.246,reach),mix(.235,.005,reach)];
    right.r=[mix(.05,.26,reach),0,mix(0,-.10,reach)];right.curl=.10;
    soap=t>.35&&t<.59?Math.sin((t-.35)/.24*Math.PI):0;foam=t>.57?ease((t-.57)/.20):0;
    left.r=[.06,.1,.18];
  }else if(index===12){
    const location=t*(rubbing.length-1),stage=Math.min(rubbing.length-2,Math.floor(location)),fraction=location-stage;
    const a=rubbing[stage],b=rubbing[stage+1],blend=ease((fraction-.45)/.46);
    const separation=mix(a.offset,b.offset,blend),height=mix(a.height,b.height,blend),roll=mix(a.roll,b.roll,blend);
    const stroke=.019*Math.sin(t*Math.PI*32),center=.013*Math.sin(t*Math.PI*6);
    foam=1;part=(['palms','back-left','back-right','fingers','fingers'] as const)[stage];
    left.p=[center-separation,1.014+height*.5,.236+stroke];right.p=[center+separation,1.014-height*.5,.236-stroke];
    left.r=[.08,-.12,roll];right.r=[.09,.12,-roll];
    left.curl=mix(a.curl,b.curl,blend);right.curl=left.curl+.023*Math.sin(t*22);
    left.thumb=mix(a.thumb,b.thumb,blend);right.thumb=left.thumb;
    left.spread=right.spread=mix(a.spread,b.spread,blend);
  }else if(index===14){
    part='withdraw';const away=ease(t);left.p[2]+=.21*away;right.p[2]+=.21*away;
    left.p[1]-=.08*away;right.p[1]-=.08*away;
  }else if(index===15){
    part='dry';const reach=ease(t/.20),away=t>.88?ease((t-.88)/.12):0;
    left.p=[mix(-.052,.505,reach)+.013*wave,mix(1.015,.998,reach)-.12*away,mix(.235,.012,reach)+.21*away];
    right.p=[mix(.052,.621,reach)-.013*wave,mix(1.015,.998,reach)-.12*away,mix(.235,.012,reach)+.21*away];
    const turn=.46*Math.sin(t*15);left.r=[.15,0,turn];right.r=[.15,0,-turn];air=Math.sin(t*Math.PI);
  }
  return{visible,left,right,foam,soap,air,part,t};
}
export function footwearPresentation(index:number,m:MotionCue|null,now:number) {
  const t=ease(phase(m,now)),swing=index===4?t:index>=5?1:0;
  return{visible:index>=2&&index<=6&&(index!==6||t<.8),
    feet:[-2.02,.018+(index===4?.56*Math.sin(Math.PI*t):index===5?.075*Math.sin(Math.PI*t):0),(index>=5?mix(.265,.105,index===5?t:1):mix(1.40,.265,swing))]as Vec3,
    yaw:Math.PI*(1-swing),shoeTravel:index===3?t:index>3?1:0,t,
    wearing:index>=5&&(index!==5||t>.88)};
}

