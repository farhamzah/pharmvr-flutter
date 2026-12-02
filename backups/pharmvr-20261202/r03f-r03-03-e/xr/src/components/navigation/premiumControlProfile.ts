/** Existing Lobby Premium tuning, shared by its adjoining public spaces. */
export const premiumControls = Object.freeze({speed:2.65, turn:1.2, pitch:.8, look:.004, pitchLimit:1.25, stickRadius:36, frameLimit:.045});
export type PremiumInput = {keys:Set<string>;stick:{x:number;y:number};yaw:number;pitch:number};
export const premiumMovementKeys = ['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'];
export function premiumStick(dx:number,dy:number){
 const x=dx/premiumControls.stickRadius,y=dy/premiumControls.stickRadius,length=Math.max(1,Math.hypot(x,y));
 return {x:x/length,y:y/length};
}
export function premiumFrame(input:PremiumInput,delta:number){
 const dt=Math.max(0,Math.min(Number.isFinite(delta)?delta:0,premiumControls.frameLimit)),k=input.keys;
 const yaw=input.yaw+(Number(k.has('arrowleft'))-Number(k.has('arrowright')))*dt*premiumControls.turn;
 const pitch=Math.max(-premiumControls.pitchLimit,Math.min(premiumControls.pitchLimit,input.pitch+(Number(k.has('arrowup'))-Number(k.has('arrowdown')))*dt*premiumControls.pitch));
 const f=Number(k.has('w'))-Number(k.has('s'))-input.stick.y,r=Number(k.has('d'))-Number(k.has('a'))+input.stick.x;
 const speed=premiumControls.speed*dt/Math.max(1,Math.hypot(f,r));
 return {yaw,pitch,dx:(r*Math.cos(yaw)-f*Math.sin(yaw))*speed,dz:(-r*Math.sin(yaw)-f*Math.cos(yaw))*speed};
}
