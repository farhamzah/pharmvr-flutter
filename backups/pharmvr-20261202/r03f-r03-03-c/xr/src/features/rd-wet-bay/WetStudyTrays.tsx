import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {type StudyVial,useWetBayOptional} from './WetBayContext';

function Vial({label,cap}:{label:string;cap:string}){
  return <group>
    <mesh position={[0,.068,0]}><cylinderGeometry args={[.046,.045,.128,20]}/><meshStandardMaterial color="#afc8bf" roughness={.28}/></mesh>
    <mesh position={[0,.144,0]}><cylinderGeometry args={[.044,.044,.027,20]}/><meshStandardMaterial color={cap} roughness={.48}/></mesh>
    <CanvasSign text={label.slice(-6)} bg="#e4eadf" fg="#1c3538" position={[0,.071,.044]} width={.069} height={.040}/>
  </group>;
}
function Tray({x,title,vial,retain}:{x:number;title:string;vial:StudyVial|null;retain:boolean}){
  const colour=retain?'#bdc0b4':'#7da6a5';
  return <group position={[x,0,0]}>
    <mesh position={[0,.014,0]}><boxGeometry args={[.30,.018,.28]}/><meshStandardMaterial color={colour} metalness={.38} roughness={.35}/></mesh>
    {[-1,1].map(n=><mesh key={n} position={[n*.143,.031,0]}><boxGeometry args={[.014,.051,.28]}/><meshStandardMaterial color={colour}/></mesh>)}
    <mesh position={[0,.034,-.135]}><boxGeometry args={[.30,.052,.012]}/><meshStandardMaterial color={colour}/></mesh>
    <CanvasSign text={title} position={[0,.033,.145]} width={.27} height={.056} bg={retain?'#3e4f53':'#275b5e'}/>
    {vial?.tray&&<group position={[0,.024,0]}><Vial label={vial.id} cap={retain?'#815a39':'#257870'}/></group>}
  </group>;
}
/** Place the group origin on the sampling worktop, facing the +Z aisle. */
export function WetStudyTrays(){
  const wet=useWetBayOptional();
  if(!wet)return null;
  return <group name="B01.FormulationSampleTrays">
    <Tray x={-.165} title="KERJA" vial={wet.study?.work??null} retain={false}/>
    <Tray x={.165} title="RETAIN" vial={wet.study?.retain??null} retain/>
    {wet.source&&<group position={[0,.008,-.172]} scale={1.12}><Vial label={wet.source.lot} cap="#37535a"/></group>}
    {wet.study&&(['work','retain'] as const).map((role,i)=>{
      const vial=wet.study?.[role];
      return vial&&!vial.tray?<group key={role} position={[-.19+i*.38,.009,-.187]}><Vial label={vial.id} cap={role==='work'?'#257870':'#815a39'}/></group>:null;
    })}
  </group>;
}
export default WetStudyTrays;
