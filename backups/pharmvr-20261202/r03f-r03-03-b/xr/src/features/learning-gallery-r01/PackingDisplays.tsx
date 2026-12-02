import {RoundedBox} from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';

type Point=[number,number,number];
const steel={color:'#b5c1c7',metalness:.51,roughness:.37};
const guide='#365369';
function Block({at,size,color=steel.color}:{at:Point;size:Point;color?:string}){
 return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial {...steel} color={color}/></mesh>;
}

function Reel({at,r=.13}:{at:Point;r?:number}){
 return <group position={at} rotation={[Math.PI/2,0,0]}>
  <mesh><cylinderGeometry args={[r,r,.25,15]}/><meshStandardMaterial {...steel}/></mesh>
  <mesh position={[0,.133,0]}><cylinderGeometry args={[r*.34,r*.34,.019,12]}/><meshStandardMaterial color={guide} roughness={.44}/></mesh>
 </group>;
}

function FoilEdge({from,to,color}:{from:[number,number];to:[number,number];color:string}){
 const [x,y]=from,[a,b]=to;
 return <group position={[(x+a)/2,(y+b)/2,.139]} rotation={[0,0,Math.atan2(b-y,a-x)]}>
  <Block at={[0,0,0]} size={[Math.hypot(a-x,b-y),.023,.041]} color={color}/>
 </group>;
}

function MiniSpecimen({strip}:{strip:boolean}){
 return <group position={[.49,.051,.427]} name={strip?'Packing.Mini.StripSpecimen':'Packing.Mini.BlisterSpecimen'}>
  <Block at={[0,0,0]} size={[strip?.315:.39,.016,.20]} color={strip?'#adc3cb':'#729cad'}/>
  {[-.102,0,.102].map(x=><mesh key={x} position={[x,.015,0]} scale={[1,strip?.27:.51,1]}>
   <sphereGeometry args={[.036,10,6]}/><meshStandardMaterial color={strip?'#c2d0d3':'#f3d197'} roughness={.49} metalness={strip?.45:.02}/>
  </mesh>)}
 </group>;
}

export function MiniBlister(){
 return <group name="Packing.Mini.HorizontalBlister">
  <Block at={[0,.163,0]} size={[2.04,.326,.64]}/>
  <Block at={[0,.360,0]} size={[2.055,.061,.46]} color={guide}/>
  <Reel at={[-.853,.467,0]} r={.126}/><Reel at={[.398,.783,0]} r={.118}/>
  <FoilEdge from={[-.76,.475]} to={[.91,.399]} color="#78b8c3"/>
  <FoilEdge from={[.42,.717]} to={[.57,.428]} color="#b2c8ce"/>
  <mesh position={[-.067,.722,0]}><cylinderGeometry args={[.176,.075,.268,14]}/><meshStandardMaterial {...steel}/></mesh>
  {[-.503,.49,.764].map(x=><group key={x}>
   <Block at={[x,.507,-.142]} size={[.20,.24,.046]} color="#7192a1"/>
   <Block at={[x,.557,0]} size={[.24,.052,.372]}/>
  </group>)}
  <Block at={[.82,.583,.215]} size={[.22,.143,.088]} color="#1e4f65"/>
  <MiniSpecimen strip={false}/>
 </group>;
}

export function MiniStrip(){
 return <group name="Packing.Mini.VerticalStrip">
  <Block at={[0,.183,0]} size={[1.43,.366,.64]}/>
  <Block at={[0,.683,-.249]} size={[1.35,.845,.105]}/>
  <Reel at={[-.453,.834,0]} r={.157}/><Reel at={[.389,.693,0]} r={.131}/>
  <FoilEdge from={[-.44,.78]} to={[-.067,.519]} color="#53968f"/>
  <FoilEdge from={[.39,.64]} to={[-.067,.519]} color="#6f9dbd"/>
  <FoilEdge from={[-.067,.519]} to={[-.067,.367]} color="#c4d1d4"/>
  <mesh position={[-.118,1.010,0]}><cylinderGeometry args={[.185,.118,.095,15]}/><meshStandardMaterial {...steel}/></mesh>
  {[-.136,.004].map(x=><Reel key={x} at={[x,.519,0]} r={.065}/>)}
  <Block at={[.237,.382,0]} size={[.716,.056,.318]} color={guide}/>
  <Block at={[.528,.923,.189]} size={[.287,.170,.070]} color="#1e4f65"/>
  <MiniSpecimen strip/>
 </group>;
}

export function GalleryCartonerDisplay({active,open}:{active:boolean;open:()=>void}){
 return <group name="LGTC.Room-model.cartoning">
  <UnifiedInteractable id="gallery-cartoner-model" label="Buka latihan Cartoner" disabled={!active} onSelect={open}>
   <group>
    <RoundedBox args={[4.26,.36,1.36]} position={[0,.19,-.11]} radius={.066} smoothness={3}><meshStandardMaterial {...steel}/></RoundedBox>
    <Block at={[-.19,.57,0]} size={[3.44,.40,.78]}/>
    <Block at={[-.14,.797,0]} size={[3.60,.059,.53]} color={guide}/>
    {[-1.32,.09,1.34].map(x=><Block key={x} at={[x,1.093,-.229]} size={[.047,.55,.058]} color={guide}/>)}
    <Block at={[-.106,1.366,-.218]} size={[2.78,.047,.058]} color={guide}/>
    <group position={[-.93,1.0,0]} rotation={[-.12,0,.32]}>
     {[0,1,2,3,4].map(i=><Block key={i} at={[0,i*.052,0]} size={[.46,.031,.29]} color={i%2?'#d5bc90':'#e6d2a6'}/>)}
    </group>
    <Block at={[-.22,.935,.034]} size={[.33,.18,.29]} color="#dbbf8d"/>
    <Block at={[.357,.981,0]} size={[.13,.242,.423]} color="#7296a7"/>
    <Block at={[1.16,.953,.031]} size={[.35,.22,.301]} color="#e2c89b"/>
    <Block at={[1.599,1.131,.29]} size={[.366,.218,.093]} color="#214f68"/>
    <group position={[.43,.390,.482]} rotation={[0,-.16,0]}>
     <Block at={[0,.084,0]} size={[.44,.163,.31]} color="#ddc59a"/>
     <Block at={[0,.168,.014]} size={[.445,.022,.318]} color="#eedabd"/>
     <Block at={[-.375,.019,.012]} size={[.25,.018,.18]} color="#a8bfc7"/>
     <Block at={[-.64,.013,.012]} size={[.19,.014,.17]} color="#ece5d0"/>
    </group>
    <CanvasSign text="CARTONER" sub="Karton · leaflet · kemasan primer" width={2.12} height={.24} position={[-.15,.225,.579]} bg="#194d62"/>
    <mesh position={[0,.82,.69]}><planeGeometry args={[4.17,1.28]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
   </group>
  </UnifiedInteractable>
 </group>;
}
