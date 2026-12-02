export type PortionReview = {
  version: 'F-MASS-REVIEW/1';
  targetG: number;
  limitPercent: number;
  profile: string;
  action: string;
  assessedAt: string;
  units: {id: string; g: number; deviationPercent: number; outside: boolean}[];
  meanG: number;
  sampleSdG: number;
  rsdPercent: number;
  outsideCount: number;
};

export function reviewPortionMass(units: {id:string; g:number}[], targetG:number, limitPercent:number, profile:string, action:string):PortionReview {
  if (units.length !== 10 || units.some(u => !Number.isFinite(u.g) || u.g <= 0) || new Set(units.map(u=>u.id)).size !== 10)
    throw Error('Diperlukan sepuluh hasil timbang dengan etiket berbeda.');
  if (!Number.isFinite(targetG) || targetG <= 0 || !Number.isFinite(limitPercent) || limitPercent <= 0 || limitPercent >= 100 || profile.trim().length < 4)
    throw Error('Catat target, batas persentase dan dasar profil percobaan.');
  if (action.trim().length < 6) throw Error('Tuliskan tindakan berdasarkan hasil timbang.');
  const meanG = units.reduce((n,u)=>n+u.g,0) / units.length;
  const sampleSdG = Math.sqrt(units.reduce((n,u)=>n+(u.g-meanG)**2,0)/(units.length-1));
  const rows = units.map(u=>{
    const deviationPercent = 100*(u.g-targetG)/targetG;
    return {...u,deviationPercent,outside:Math.abs(deviationPercent)>limitPercent+1e-9};
  });
  return {version:'F-MASS-REVIEW/1',targetG,limitPercent,profile:profile.trim(),action:action.trim(),assessedAt:new Date().toISOString(),
    units:rows,meanG,sampleSdG,rsdPercent:100*sampleSdG/meanG,outsideCount:rows.filter(u=>u.outside).length};
}
