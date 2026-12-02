import {useEffect,useMemo} from 'react';
import {CanvasTexture,SRGBColorSpace} from 'three';
type Props={kind:string;position:[number,number,number];size:[number,number];rotation?:[number,number,number];headline?:string;lines?:string[]};
const themes:Record<string,[string,string,string[]]>={
 brief:['Formulation dossier','Version de travail',['Brief du projet','Profil cible QTPP','CQA / justification']],
 risk:['Analisis risiko','Peta kerja QbD',['CMA','CPP','CQA']],
 doe:['Desain percobaan','Matriks rancangan',['4 titik faktorial','3 titik pusat','1 konfirmasi terpisah']],
 preform:['Karakterisasi bahan','Preparasi perbandingan',['Blanko dan kontrol','Identitas lot','Riwayat spesimen']],
 stability:['Studi stabilitas','ELN / ruang 06',['Lot dan kemasan','Kondisi dan histori','Jadwal penarikan']],
 sender:['Unit pengirim','Tinjauan paket transfer',['Versi formula','Metode dan proses','Strategi kontrol']],
 receiver:['Unit penerima','Penilaian kesiapan',['Kesiapan fasilitas','Peralatan dan metode','Gap dan tindak lanjut']],
 review:['Comparison dossier','Tinjauan pengembangan',['Formula dan risiko','Pilot / LIMS','Stabilitas dan keputusan']],
};
themes.brief=['Dossier formula','Catatan kerja ilmuwan',['Brief proyek','Profil target QTPP','CQA dan justifikasi']];
export function StudyDisplay({kind,position,size,rotation,headline,lines}:Props){
 const rows=lines?.join('|')??'';
 const tex=useMemo(()=>{const [defaultTitle,subtitle,items]=themes[kind]??themes.brief;
  const c=document.createElement('canvas');c.width=800;c.height=440;const g=c.getContext('2d')!;
  g.fillStyle='#dfe6df';g.fillRect(0,0,800,440);g.fillStyle='#173938';g.fillRect(0,0,800,85);
  g.fillStyle='#c4d7cb';g.font='18px Arial';g.fillText('PHARMVR     /     DEVELOPMENT RECORD',28,28);g.font='bold 30px Arial';g.fillStyle='#fff';g.fillText(headline??defaultTitle,28,66,740);
  const data=rows?rows.split('|'):items;g.fillStyle='#365451';g.font='bold 20px Arial';g.fillText(subtitle,29,124);
  if(kind==='doe'){const xy=[[0,0],[1,0],[0,1],[1,1],[.5,.5]],ox=532,oy=172,w=168,h=140;
    g.strokeStyle='#688a80';g.lineWidth=3;g.strokeRect(ox,oy,w,h);for(const [x,y] of xy){g.beginPath();g.arc(ox+x*w,oy+y*h,7,0,Math.PI*2);g.fillStyle='#a66644';g.fill();}g.font='16px Arial';g.fillText('Plan faktorial',ox,oy+h+35);
  }else if(kind==='risk'){for(let i=0;i<3;i++)for(let j=0;j<3;j++){g.fillStyle=['#adc4b2','#d9c799','#c4977e'][Math.min(2,Math.floor((i+j)/2))];g.fillRect(526+i*59,168+j*51,54,46);}g.font='16px Arial';g.fillStyle='#395752';g.fillText('Matriks kerja',526,351);
  }else{g.strokeStyle='#a1b4ab';g.lineWidth=3;for(let i=0;i<3;i++){g.strokeRect(521,166+i*52,190,39);g.fillStyle='#688a7b';g.fillRect(533,177+i*52,16,15);}g.fillStyle='#4e675e';g.font='16px Arial';g.fillText('Register kerja',525,344);}
  data.slice(0,4).forEach((row,i)=>{g.fillStyle=i%2?'#e8ebe2':'#f2f4eb';g.fillRect(29,157+i*54,460,47);g.fillStyle='#41675f';g.font='16px Arial';g.fillText(String(i+1).padStart(2,'0'),39,187+i*54);g.fillStyle='#263e39';g.font='20px Arial';g.fillText(row,82,187+i*54,389);});
  g.fillStyle='#36554e';g.fillRect(0,391,800,49);g.fillStyle='#e9f1de';g.font='16px Arial';g.fillText('Buka buku kerja untuk data dan keputusan percobaan',28,422);
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=2;return t;},[kind,headline,rows]);
 useEffect(()=>()=>tex.dispose(),[tex]);return <mesh position={position} rotation={rotation}><planeGeometry args={size}/><meshBasicMaterial map={tex} toneMapped={false}/></mesh>;
}

