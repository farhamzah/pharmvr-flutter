export const TABLETTING_ANATOMY=Object.freeze([
  Object.freeze({id:'feed',label:'Hopper / Feed',targets:['Feed assembly','Closed granule transfer']}),
  Object.freeze({id:'turret',label:'Turret',targets:['Turret static']}),
  Object.freeze({id:'upper',label:'Upper Punch',targets:['Upper punch']}),
  Object.freeze({id:'lower',label:'Lower Punch',targets:['Lower punch']}),
  Object.freeze({id:'pre',label:'Pre-compression',targets:['Pre-compression station']}),
  Object.freeze({id:'main',label:'Main compression',targets:['Main compression station']}),
  Object.freeze({id:'discharge',label:'Ejection / discharge',targets:['Ejection guide','Tablet discharge','Sloped ejection transfer']}),
  Object.freeze({id:'deduster',label:'Deduster',targets:['Transparent Tablet Deduster']}),
  Object.freeze({id:'detector',label:'Metal Detector',targets:['Pharma Tablet Metal Detector']}),
  Object.freeze({id:'take-off',label:'Ejection & Take-off',targets:['Take-off blade','Ejection tablet samples','Lower punch','Tablet discharge']}),
]);
export function nextAnatomyIndex(current:number,direction:number){return Math.max(0,Math.min(TABLETTING_ANATOMY.length-1,current+direction));}
