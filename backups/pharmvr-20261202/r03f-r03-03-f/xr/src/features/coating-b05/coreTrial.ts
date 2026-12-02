import {replay,sources,target,type Recipe,type Log} from '../tablet-b03/trial';
// One independent teaching trial: each B03 operation must pass the existing mass and capacity checks.
export function coreTrial(lot:string):Log{
 const log:Log={version:1,origin:{route:'langsung',lot,grams:2500,density:.5},events:[]};
 return additionalCoreTrial(log);
}
export function additionalCoreTrial(previous:Log):Log{
 const lot=previous.origin.lot,log={...previous,events:[...previous.events]},state=replay(log);
 const ready=sources(state,'tablet').find(p=>p.grams>=1150);
 const feed=sources(state,'blend').find(p=>p.grams>=1350);
 if(!ready&&!feed)throw Error('Stok belum cukup untuk trial tambahan. Siapkan alikuot baru melalui alur B03.');
 const recipe:Recipe={source:feed?.id??'',stage:'blend',grams:1350,formula:'F-A',weighed:27,excipientLot:lot+'/EX',density:.5,bin:5,rpm:20,minutes:5,sample:3,loss:1,locked:true,clean:true,identity:true,loaded:true,tooling:'B',diameter:9,depth:7,pre:4,force:20,turns:400,ipcs:6,note:'Trial simulasi B03 tersendiri untuk pengembangan salut.'};
 const append=(q:Recipe)=>{log.events.push({kind:'development',id:lot+'/PROSES-'+(log.events.length+1),request:{...q}});return replay(log);};
 let s=state;if(!ready){s=append(recipe);recipe.stage='lubricate';recipe.source=s.lots.at(-1)!.id;recipe.grams=1320;recipe.excipientLot=lot+'/LUB';recipe.weighed=target(s,recipe);recipe.minutes=2;s=append(recipe);}
 recipe.stage='tablet';recipe.source=ready?.id??s.lots.at(-1)!.id;recipe.formula=s.lots.find(p=>p.id===recipe.source)!.formula;recipe.grams=1150;recipe.weighed=0;recipe.sample=0;recipe.rpm=35;append(recipe);return log;
}

