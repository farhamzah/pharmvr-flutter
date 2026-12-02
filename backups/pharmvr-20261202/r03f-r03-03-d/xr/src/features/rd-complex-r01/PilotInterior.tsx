import {memo,useEffect,useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {DataTexture,EquirectangularReflectionMapping,HalfFloatType,DataUtils,PMREMGenerator,RGBAFormat} from 'three';
import {Blocks,type Block,CanvasSign} from '../../components/lobby/AtriumPrimitives';

// A one-time reflection bake. Light slots, the observation glazing and the dark
// floor generate distinct highlights on polished fittings and satin steel.
export function PilotReflections(){
 const {gl,scene}=useThree();
 useEffect(()=>{
  const w=256,h=128,data=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h;
   const floor=v<.46,ceiling=v>.69;
   let l=floor?.18+v*.30:ceiling?.65:.51;
   if(v>.44&&v<.483)l=.14;
   if(v>.73&&v<.89&&((u+.035)% .25)<.135)l=5.4;
   // Vertical reflection cards approximate the large glazed bays. The
   // smooth roll-off keeps cylindrical shells readable from both sides.
   if(v>.40&&v<.78){
    const h=Math.sin(Math.PI*(v-.40)/.38);
    const strip=(center:number,width:number)=>Math.exp(-Math.pow(Math.sin(Math.PI*(u-center))/(Math.PI*width),2));
    l+=h*(2.1*strip(.15,.062)+3.5*strip(.46,.040)+2.8*strip(.79,.072)+1.4*strip(.94,.028));
    l-=h*.29*strip(.61,.032);
   }
   const i=4*(y*w+x);
   for(let j=0;j<3;j++)data[i+j]=DataUtils.toHalfFloat(.86*l*(floor?[1.015,1,.99]:[.995,1,1.016])[j]);
   data[i+3]=DataUtils.toHalfFloat(1);
  }
  const input=new DataTexture(data,w,h,RGBAFormat,HalfFloatType);
  input.mapping=EquirectangularReflectionMapping;input.needsUpdate=true;
  const gen=new PMREMGenerator(gl),rt=gen.fromEquirectangular(input),prev=scene.environment;
  scene.environment=rt.texture;input.dispose();gen.dispose();
  return ()=>{if(scene.environment===rt.texture)scene.environment=prev;rt.dispose();};
 },[gl,scene]);
 return null;
}
const b=(x:number,y:number,z:number,w:number,h:number,d:number):Block=>({p:[x,y,z],s:[w,h,d]});
const apertures=[-26.85,-22.8,-17.5],width=3.05,wallZ=-29;
const cladding:Block[]=[b(-21,.54,wallZ,20,1.08,.16),b(-21,3.24,wallZ,20,1.5,.16)];
let start=-31;
for(const x of apertures){const left=x-width/2;cladding.push(b((start+left)/2,1.785,wallZ,left-start,1.41,.16));start=x+width/2;}
cladding.push(b((start-11)/2,1.785,wallZ,-11-start,1.41,.16));
const jambs=apertures.flatMap(x=>[b(x,1.074,wallZ,width+.085,.064,.218),b(x,2.485,wallZ,width+.085,.064,.218),
 ...[-1,1].map(s=>b(x+s*width/2,1.784,wallZ,.049,1.405,.218)),b(x+.51,1.78,wallZ,.03,1.40,.15)]);
const facing:Block[]=[],frames:Block[]=[],handles:Block[]=[],counter:Block[]=[],slots:Block[]=[], containers:Block[]=[], caps:Block[]=[],paper:Block[]=[];
for(const x of apertures){
 for(const dx of [-.87,0,.87]){
  const cx=x+dx;frames.push(b(cx,.51,-30.93,.86,.79,.53),b(cx,.135,-30.94,.78,.13,.44));
  for(const dy of [.41,.72]){facing.push(b(cx,dy,-30.65,.831,.28,.027));handles.push(b(cx,dy+.085,-30.622,.27,.016,.027));}
 }
 counter.push(b(x,.94,-30.93,2.68,.048,.63),b(x,1.03,-31.22,2.68,.18,.035));
 // Recessed wall cabinets and retained sample trays in the adjacent preparation room.
 for(const dx of [-.83,.04,.91]){
  const px=x+dx;
  frames.push(b(px,2.19,-31.11,.85,.59,.28));
  facing.push(b(px,2.19,-30.955,.817,.55,.028));
  handles.push(b(px+.31,2.04,-30.932,.016,.12,.024));
 }
 counter.push(b(x,1.66,-30.99,2.45,.033,.41));
 for(const dx of [-.87,-.70,-.53,.39,.56,.73]){
  containers.push(b(x+dx,1.788,-30.91,.108,.218,.106));
  caps.push(b(x+dx,1.910,-30.91,.10,.031,.103));
  paper.push(b(x+dx,1.774,-30.852,.081,.082,.006));
 }
 slots.push(b(x-.38,1.123,-30.91,.34,.298,.28),b(x+.53,1.022,-30.86,.52,.12,.32));
 handles.push(b(x-.38,1.16,-30.762,.239,.116,.012));

}
const rails:Block[]=[],inserts:Block[]=[],diffusers:Block[]=[];
for(const x of [-29,-25,-21,-17,-13])for(const z of [-26.3,-17.9]){
 rails.push(b(x,3.858,z,1.24,.07,.67));inserts.push(b(x,3.816,z,1.185,.013,.614));
 for(let i=0;i<10;i++)diffusers.push(b(x,3.804,z-.253+i*.056,1.10,.014,.017));
}
for(const x of [-30.36,-19.84,-12.04]){
 rails.push(b(x,.57,-28.90,1.16,.60,.052));inserts.push(b(x,.57,-28.864,1.092,.544,.022));
 for(let i=0;i<12;i++)diffusers.push(b(x,.328+i*.043,-28.843,1.045,.020,.024));
}
const wallSeals=Array.from({length:15},(_,i)=>-30.85+i*1.35).flatMap(x=>[
 b(x,.56,-28.916,.008,.99,.011),b(x,3.19,-28.916,.008,1.35,.011),
 ...(apertures.some(k=>Math.abs(k-x)<width/2+.04)?[]:[b(x,1.78,-28.916,.008,1.42,.011)])
]);
const roofGrid=[...[-28,-25,-22,-19,-16,-13].map(x=>b(x,3.882,-21.5,.018,.012,14.9)),...[-27.5,-24.5,-21.5,-18.5,-15.5].map(z=>b(-21,3.882,z,19.9,.012,.018))];
export const PilotInterior=memo(function PilotInterior(){
 const glass=useMemo(()=>apertures.map(x=>b(x,1.78,-29.01,width-.045,1.35,.012)),[]);
 return <group name="Pilot 04 · cloison vitrée et préparation">
  <Blocks items={cladding} color="#dbd8d0" roughness={.59}/>
  <Blocks items={wallSeals} color="#b0aaa1"/>
  <Blocks items={jambs} color="#929396" metalness={.71} roughness={.28}/>
  {glass.map(q=><mesh key={q.p[0]} position={q.p}><boxGeometry args={q.s}/><meshStandardMaterial transparent opacity={.085} color="#dbe4ec" metalness={.13} roughness={.17} depthWrite={false}/></mesh>)}
  <Blocks items={[b(-21,2,-31.36,20,4,.16),b(-21,.01,-30.21,20,.12,2.45),b(-21,3.88,-30.20,20,.12,2.4),b(-30.95,2,-30.25,.14,4,2.57),b(-11.05,2,-30.25,.14,4,2.57)]} color="#bab8b1"/>
  <Blocks items={frames} color="#54575b"/><Blocks items={facing} color="#afb3b6" metalness={.16}/>
  <Blocks items={counter} color="#dbd9d3" roughness={.35}/><Blocks items={handles} color="#5c5c5d" metalness={.7}/>
  <Blocks items={slots} color="#b9b7af" roughness={.42}/>
  <Blocks items={containers} color="#805538" roughness={.31}/><Blocks items={caps} color="#42444b"/>
  <Blocks items={paper} color="#e6dfce"/>
  <Blocks items={roofGrid} color="#b6b3ac" roughness={.8}/>
  <Blocks items={rails} color="#b4b2aa" metalness={.57} roughness={.32}/>
  <Blocks items={inserts} color="#414248"/><Blocks items={diffusers} color="#c2c1ba" metalness={.57}/>
  <CanvasSign text="PILOT PLANT   /   04" sub="Preparasi dan pengembangan formulasi" position={[-24.81,1.86,-28.895]} width={.77} height={.32} bg="#29394c"/>
 </group>;
});
