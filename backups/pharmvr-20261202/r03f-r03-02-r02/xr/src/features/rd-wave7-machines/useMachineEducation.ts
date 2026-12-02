import {useEffect,useState} from 'react';

export type MachineEducation = {
  title?:string;
  componentPurpose:Record<string,string>;
  cutawayFocus?:string[];
  hmi:{readout:string;unitPolicy:string}[];
  vira:string;
  observe:string[];
  practice:string[];
  references?:{title:string;url:string;scope:string}[];
};

let packet:Promise<Record<string,MachineEducation>>|undefined;
function readEducation(){
  if(!packet)packet=fetch('/rnd-learning/machines/education.json',{redirect:'error',credentials:'same-origin'}).then(response=>{
    if(!response.ok)throw Error('Materi alat belum tersedia.');
    return response.json() as Promise<Record<string,MachineEducation>>;
  }).catch(()=>({}));
  return packet;
}

export function useMachineEducationCatalog(active:boolean){
  const [all,setAll]=useState<Record<string,MachineEducation>>({});
  useEffect(()=>{
    if(!active)return;
    let live=true;
    void readEducation().then(data=>{if(live)setAll(data);});
    return()=>{live=false;};
  },[active]);
  return all;
}

export function useMachineEducation(id:string|null){
  const all=useMachineEducationCatalog(Boolean(id));
  return id?all[id]:undefined;
}
