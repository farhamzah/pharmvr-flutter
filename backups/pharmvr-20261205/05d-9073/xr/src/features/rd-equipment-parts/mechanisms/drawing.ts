export const paint = {
  ink: '#244b49', line: '#647f7d', shell: '#e0ece9', paper: '#ffffff', powder: '#ba7528',
  light: '#edc788', water: '#65a9bc', signal: '#167260', accent: '#97618c', pale: '#f5f8f5',
};
export const tau = 2 * Math.PI;
export type Point = readonly [number, number];
export function drawing(ctx: CanvasRenderingContext2D) {
  function stroke(points: readonly Point[], color=paint.ink, width=4) {
    ctx.beginPath(); points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function shape(points: readonly Point[], fill=paint.shell, outline=paint.ink) {
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=outline;ctx.stroke();
  }
  function box(x:number,y:number,w:number,h:number,fill=paint.shell,r=6) {
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=paint.ink;ctx.lineWidth=3;ctx.stroke();
  }
  function oval(x:number,y:number,rx:number,ry:number,fill=paint.powder,outline='') {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fillStyle=fill;ctx.fill();
    if(outline){ctx.strokeStyle=outline;ctx.lineWidth=3;ctx.stroke();}
  }
  function label(text:string,x:number,y:number,size=18,color=paint.ink) {
    ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y);
  }
  function arrow(x:number,y:number,toX:number,toY:number,color=paint.signal) {
    const a=Math.atan2(toY-y,toX-x);stroke([[x,y],[toX,toY]],color,3);
    stroke([[toX-10*Math.cos(a-.52),toY-10*Math.sin(a-.52)],[toX,toY],[toX-10*Math.cos(a+.52),toY-10*Math.sin(a+.52)]],color,3);
  }
  function vessel(x:number,y:number,w:number,h:number,level:number) {
    if(level>0){ctx.fillStyle='#d6ebef';ctx.fillRect(x+3,y+h*(1-level),w-6,h*level);}
    stroke([[x,y],[x,y+h],[x+w,y+h],[x+w,y]],paint.line);
  }
  function grains(x:number,y:number,w:number,h:number,n:number,color=paint.powder,r=4) {
    for(let i=0;i<n;i++)oval(x+((i*47%101)/101)*w,y+((i*61%97)/97)*h,r,r,color);
  }
  function vial(x:number,y:number,fill=paint.water) {box(x-13,y-28,26,44,paint.paper,5);box(x-7,y-35,14,7,paint.shell,2);box(x-10,y-4,20,17,fill,2);}
  function page(x:number,y:number,w:number,h:number,active=false){box(x,y,w,h,active?'#d4ebe1':paint.paper);for(let i=0;i<3;i++)stroke([[x+9,y+13+10*i],[x+w-10-i*3,y+13+10*i]],active?paint.signal:'#8aa29d',2);}
  return {ctx,stroke,shape,box,oval,label,arrow,vessel,grains,vial,page};
}
export type Drawing = ReturnType<typeof drawing>;
