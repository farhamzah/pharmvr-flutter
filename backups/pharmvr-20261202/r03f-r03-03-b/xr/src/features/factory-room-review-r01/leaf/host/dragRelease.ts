/** Release-only listeners. No keyboard, look, movement or scene ownership. */
export function bindDragRelease(canvas:EventTarget,windowTarget:EventTarget,documentTarget:EventTarget&{hidden:boolean},release:()=>void){
 const lost=()=>release(),visibility=()=>{if(documentTarget.hidden)release();};
 canvas.addEventListener('lostpointercapture',lost);canvas.addEventListener('pointercancel',lost);
 windowTarget.addEventListener('blur',lost);windowTarget.addEventListener('pointerup',lost);
 documentTarget.addEventListener('visibilitychange',visibility);
 return()=>{canvas.removeEventListener('lostpointercapture',lost);canvas.removeEventListener('pointercancel',lost);windowTarget.removeEventListener('blur',lost);windowTarget.removeEventListener('pointerup',lost);documentTarget.removeEventListener('visibilitychange',visibility);release();};
}
