/** Reserved screen regions correspond to the scoped Hygiene dock CSS. No room scaling. */
export function hygieneUsableViewport(width:number,height:number){
  const portrait=width<700 && height>width;
  const left=portrait?12:Math.min(320,Math.max(240,width*.30))+24;
  const top=portrait?136:76;
  const bottom=portrait?Math.min(290,height*.34)+72:76;
  return {x:left,y:top,width:Math.max(140,width-left-12),height:Math.max(180,height-top-bottom),portrait};
}
