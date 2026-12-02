import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, type Group } from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import { densityReading, moistureReading, powderReading, rollReading, sieveReading, sugarReading,
  type CandidateId, type Point, type Run } from './model';

const metal='#bec9ce',dark='#264752',black='#15282e',polymer='#7baeb2',amber='#dbb876';
export const CANDIDATE_LAYER=12;
type Props={ id:CandidateId; at:Point; run:Run; part:string|null; onPart:(part:string)=>void; suspended:boolean; inspected:boolean; spatial?:boolean };
type Shape={at:Point;color?:string; children?:ReactNode};
const Body=({at,size,color=metal,children}:Shape&{size:Point})=><mesh position={at}>
  <boxGeometry args={size}/><meshStandardMaterial color={color} metalness={color===metal?.68:.24} roughness={.32}/>{children}
</mesh>;
const Round=({at,top,bottom=top,height,color=metal,turn,glass=false}:Shape&{top:number;bottom?:number;height:number;turn?:Point;glass?:boolean})=><mesh position={at} rotation={turn}>
  <cylinderGeometry args={[top,bottom,height,24]}/><meshStandardMaterial color={color} metalness={glass?.02:.53} roughness={.3} transparent={glass} opacity={glass?.38:1}/>
</mesh>;
const horizontal:Point=[0,0,Math.PI/2], depth:Point=[Math.PI/2,0,0];
const flat:Point=[-Math.PI/2,0,0];
const steel='#e2e6e4', seal='#435354', sample='#d4a965', fines='#ddb987';

function Ring({at,radius,tube,color=steel,turn=flat}:{at:Point;radius:number;tube:number;color?:string;turn?:Point}) {
  return <mesh position={at} rotation={turn}>
    <torusGeometry args={[radius,tube,8,36]}/><meshStandardMaterial color={color} metalness={.62} roughness={.32}/>
  </mesh>;
}

function Shell({at,top,bottom=top,height,color=metal,turn,start=Math.PI*.48,arc=Math.PI*1.04,clear=false}:{
  at:Point;top:number;bottom?:number;height:number;color?:string;turn?:Point;start?:number;arc?:number;clear?:boolean;
}) {
  return <mesh position={at} rotation={turn}>
    <cylinderGeometry args={[top,bottom,height,36,1,true,start,arc]}/>
    <meshStandardMaterial color={color} side={DoubleSide} metalness={clear?.04:.66} roughness={.31}
      transparent={clear} opacity={clear?.3:1} depthWrite={!clear}/>
  </mesh>;
}

function MeshGrid({at,radius,spacing,name}:{at:Point;radius:number;spacing:number;name:string}) {
  const positions=useMemo(()=>{
    const coordinates:number[]=[];
    for(let index=-Math.floor(radius/spacing);index<=Math.floor(radius/spacing);index++){
      const offset=index*spacing;
      const half=Math.sqrt(radius*radius-offset*offset);
      coordinates.push(-half,0,offset,half,0,offset,offset,0,-half,offset,0,half);
    }
    return new Float32Array(coordinates);
  },[radius,spacing]);
  return <lineSegments name={name} position={at}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry>
    <lineBasicMaterial color="#283c42" transparent opacity={.8}/>
  </lineSegments>;
}

function HelicalFlight({name}:{name:string}) {
  const geometry=useMemo(()=>{
    const vertices:number[]=[];
    const indexes:number[]=[];
    const segments=64;
    for(let i=0;i<=segments;i++){
      const turn=i/segments*8*Math.PI;
      const y=-.22+i/segments*.44;
      for(const radius of [.036,.093])vertices.push(Math.cos(turn)*radius,y,Math.sin(turn)*radius);
      if(i>0){const j=i*2;indexes.push(j-2,j-1,j,j-1,j+1,j);}
    }
    return {vertices:new Float32Array(vertices),indexes:new Uint16Array(indexes)};
  },[]);
  return <mesh name={name}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[geometry.vertices,3]}/>
      <bufferAttribute attach="index" args={[geometry.indexes,1]}/></bufferGeometry>
    <meshStandardMaterial color={steel} metalness={.6} roughness={.32} side={DoubleSide} flatShading/>
  </mesh>;
}

function MaterialStream({name,from,to,elapsed,color=sample,width=.032}:{name:string;from:Point;to:Point;elapsed:number;color?:string;width?:number}) {
  return <group name={name} userData={{ignorePick:true}}>
    {Array.from({length:8},(_,index)=>{
      const f=(index*.137+elapsed*1.15)%1;
      const jitter=Math.sin(index*6.19)*width;
      const at:Point=[from[0]+(to[0]-from[0])*f+jitter,from[1]+(to[1]-from[1])*f,from[2]+(to[2]-from[2])*f];
      return <mesh key={index} position={at} userData={{ignorePick:true}}>
        <sphereGeometry args={[width*.29,7,5]}/><meshStandardMaterial color={color} roughness={.63}/>
      </mesh>;
    })}
  </group>;
}

function Fasteners({at,offset=.22}:{at:Point;offset?:number}) {
  return <group position={at} userData={{ignorePick:true}}>
    {[-offset,offset].map(x=><Round key={x} at={[x,0,0]} turn={depth} top={.018} height={.012} color={steel}/>)}
  </group>;
}

export function CandidateMachine({id,at,run,part,onPart,suspended,inspected,spatial=false}:Props) {
  const group=useRef<Group>(null),motion=useRef<Group>(null);
  const screw=useRef<Group>(null),mill=useRef<Group>(null);
  const motionClock=useRef(0);
  useLayoutEffect(()=>{
    group.current?.traverse(obj=>{
      if(inspected)obj.layers.enable(CANDIDATE_LAYER);
      else obj.layers.disable(CANDIDATE_LAYER);
    });
  },[inspected,part,run]);
  useLayoutEffect(()=>{
    if(run.phase!=='empty')return;
    motionClock.current=0;
    const object=motion.current;
    if(!object)return;
    if(id==='analytical_sieve'||id==='bulk_tap_density')object.position.y=0;
    if(id==='sugar_pan')object.rotation.z=0;
    if(id==='roller_compactor'){
      object.children.forEach(roll=>{roll.rotation.z=0;});
      if(screw.current)screw.current.rotation.y=0;
      if(mill.current)mill.current.rotation.z=0;
    }
  },[id,run.phase]);
  useFrame((_,dt)=>{
    if(suspended||run.phase!=='running'||!motion.current)return;
    const object=motion.current;
    motionClock.current+=Math.min(dt,.05);
    const seconds=motionClock.current;
    const values=run.values;
    if(id==='analytical_sieve')object.position.y=Math.sin(seconds*24)*values.amplitude_mm*.012;
    if(id==='bulk_tap_density'){
      const phase=seconds*values.tap_rate_per_min/60%1;
      object.position.y=Math.sin(Math.PI*phase)*values.stroke_height_mm*.008;
    }
    if(id==='roller_compactor'){
      object.children.forEach((roll,index)=>{roll.rotation.z=(index?-1:1)*seconds*values.roll_speed_rpm*Math.PI/30;});
      if(screw.current)screw.current.rotation.y=seconds*values.feed_screw_rpm*Math.PI/30;
      if(mill.current)mill.current.rotation.z=seconds*values.roll_speed_rpm*Math.PI/17;
    }
    if(id==='sugar_pan')object.rotation.z=seconds*values.pan_speed_rpm*Math.PI/30;
  });
  const partOf=(name:string,point:Point,children:ReactNode)=>{
    const visual=<group name={id+'-'+name} userData={{candidatePart:name}}>
      <group name={'candidate-anchor-'+name} position={point}/>
      {children}
      {part===name&&<mesh position={point} userData={{ignorePick:true}} raycast={()=>{}}><sphereGeometry args={[.075,12,10]}/>
        <meshBasicMaterial color="#38e6d3" wireframe depthTest={false}/></mesh>}
    </group>;
    return spatial&&inspected
      ? <UnifiedInteractable ui id={'w9-candidate-part-'+id+'-'+name} label={name} disabled={suspended} onSelect={()=>onPart(name)}>{visual}</UnifiedInteractable>
      : <group onClick={event=>{event.stopPropagation();onPart(name);}}>{visual}</group>;
  };
  const bench=id!=='roller_compactor'&&id!=='sugar_pan';
  const deck=bench?.83:0;
  const loaded=!['empty','prepared'].includes(run.phase);
  const closed=loaded&&run.phase!=='loaded';
  const inCycle=run.phase==='running'||run.phase==='paused';
  const sieve=id==='analytical_sieve'?sieveReading(run):null;
  const rolls=id==='roller_compactor'?rollReading(run):null;
  const powder=id==='powder_flow'?powderReading(run):null;
  const density=id==='bulk_tap_density'?densityReading(run):null;
  const moisture=id==='moisture_loss'?moistureReading(run):null;
  const coating=id==='sugar_pan'?sugarReading(run):null;
  return <group ref={group} position={at} name={'W5-machine-'+id}>
    {bench&&<>
      <Body at={[0,.8,0]} size={[1.25,.08,.8]}/>
      {[-.52,.52].map(x=><Body key={x} at={[x,.4,0]} size={[.08,.8,.66]} color={dark}/>)}
      <Body at={[0,.23,0]} size={[1.09,.045,.61]}/>
    </>}
    <group position={[0,deck,0]}>
    {sieve&&<>
      {partOf('drive',[0,.21,.16],<>
        <Body at={[0,.14,0]} size={[.77,.24,.61]} color={dark}/>
        <Round at={[0,.29,0]} top={.24} height={.07} color={seal}/>
        <Fasteners at={[0,.20,.312]}/>
      </>)}
      <group ref={motion}>
        {partOf('receiver_pan',[0,.4,.27],<>
          <Round at={[0,.353,0]} top={.287} height={.04}/>
          <Shell at={[0,.414,0]} top={.284} height={.10}/>
          <Ring at={[0,.45,0]} radius={.28} tube={.013}/>
          {loaded&&sieve.fine>0&&<Round at={[0,.389,0]} top={.22} height={sieve.fine/run.values.initial_mass_g*.094} color={fines}/>}
        </>)}
        {partOf('sieve_stack',[0,.62,.24],<>
          {([['w6-sieve-fine-mesh',.511,.020,sieve.middle,sample],['w6-sieve-coarse-mesh',.684,.035,sieve.coarse,'#bc8a56']] as const)
            .map(([name,y,spacing,mass,color])=><group key={name}>
              <Shell at={[0,y+.046,0]} top={.277} height={.11}/>
              <Ring at={[0,y,0]} radius={.282} tube={.013} color={seal}/>
              <Ring at={[0,y+.093,0]} radius={.282} tube={.014}/>
              <MeshGrid at={[0,y+.012,0]} radius={.264} spacing={spacing} name={name}/>
              {loaded&&mass>0&&<Round at={[0,y+.026,0]} top={.20} bottom={.229} height={mass/run.values.initial_mass_g*.067} color={color}/>}
            </group>)}
          {inCycle&&sieve.fine>0&&<MaterialStream name="w6-sieve-fines" from={[0,.67,.035]} to={[0,.39,.035]} elapsed={run.cycleTime} width={.085}/>}
        </>)}
      </group>
      {partOf('lid_clamp',[.32,.85,.15],<>
        <Round at={[0,closed?.824:.902,closed?0:-.08]} top={.29} height={.042} color={steel} turn={closed?undefined:[.23,0,0]}/>
        {[-.34,.34].map(x=><group key={x}><Round at={[x,.58,0]} top={.019} height={.56} color={dark}/>
          <Body at={[x,closed?.838:.89,0]} size={[.095,.038,.135]}/>
          <Body at={[x,.347,0]} size={[.087,.04,.12]} color={seal}/></group>)}
      </>)}
    </>}
    {rolls&&<>
      <Body at={[0,.61,-.18]} size={[1.11,1.13,.67]}/>
      <Body at={[0,.23,.24]} size={[1.11,.43,.36]} color={dark}/>
      <Body at={[0,1.06,.06]} size={[.88,.47,.34]} color={seal}/>
      <Fasteners at={[0,.39,.431]} offset={.42}/>
      <Fasteners at={[0,1.21,.237]} offset={.405}/>
      {partOf('hopper',[0,1.86,.27],<>
        <Shell at={[0,1.907,.18]} top={.31} bottom={.104} height={.49}/>
        <Ring at={[0,2.147,.18]} radius={.30} tube={.024}/>
        <Round at={[0,1.65,.18]} top={.10} height={.065}/>
        {loaded&&rolls.hopper>0&&<Round at={[0,1.782+rolls.hopper/run.values.initial_mass_g*.07,.18]}
          top={.11+rolls.hopper/run.values.initial_mass_g*.10} bottom={.10} height={.08+rolls.hopper/run.values.initial_mass_g*.09} color={sample}/>}
      </>)}
      {partOf('feed_screw',[0,1.44,.33],<>
        <Shell at={[0,1.443,.18]} top={.115} height={.43}/>
        <Ring at={[0,1.63,.18]} radius={.114} tube={.012}/>
        <Ring at={[0,1.231,.18]} radius={.114} tube={.012}/>
        <group ref={screw} position={[0,1.44,.18]}>
          <Round at={[0,0,0]} top={.04} height={.49} color={seal}/>
          <HelicalFlight name="w6-compactor-helical-flight"/>
        </group>
        {inCycle&&rolls.screw>0&&<MaterialStream name="w6-compactor-screw-feed" from={[0,1.64,.26]} to={[0,1.19,.26]} elapsed={run.cycleTime} width={.065}/>}
      </>)}
      {partOf('roll_pair',[0,1.059,.46],<group ref={motion} position={[0,1.065,.25]}>
        {[-1,1].map(side=><group key={side} name={side<0?'w6-compactor-roll-left':'w6-compactor-roll-right'}
          position={[side*(.152+run.values.roll_gap_mm*.003),0,0]}>
          <Round at={[0,0,0]} top={.149} height={.39} turn={depth}/>
          <Ring at={[0,0,.20]} radius={.134} tube={.012} color={seal} turn={[0,0,0]}/>
          <Round at={[0,0,.19]} top={.079} height={.081} turn={depth} color={steel}/>
          <Body at={[0,.090,.225]} size={[.018,.085,.006]} color={seal}/>
          <Body at={[.145,0,0]} size={[.007,.023,.38]} color={seal}/>
        </group>)}
      </group>)}
      {partOf('roll_gap',[0,1.061,.48],<>
        <Body at={[0,1.076,.461]} size={[run.values.roll_gap_mm*.005,.05,.007]} color={black}/>
        {rolls.ribbon>0&&<Body at={[0,.824,.26]} size={[.021,.34,.266]} color={sample}/>}
      </>)}
      {partOf('guard',[.44,1.31,.48],<>
        <Body at={[.445,1.24,.43]} size={[.065,.61,.055]} color={closed?seal:amber}/>
        <Body at={[closed?.409:.65,1.31,.48]} size={[.15,.067,.035]} color={black}/>
      </>)}
      {partOf('ribbon_outlet',[0,.70,.54],<>
        <Body at={[0,.727,.254]} size={[.59,.22,.31]} color={seal}/>
        <Shell at={[0,.737,.426]} top={.108} height={.093} turn={depth}/>
        <group ref={mill} position={[0,.742,.455]} name="w6-compactor-mill">
          <Round at={[0,0,0]} top={.043} height={.04} turn={depth}/>
          <Body at={[0,0,0]} size={[.179,.018,.029]} color={steel}/>
          <Body at={[0,0,0]} size={[.018,.179,.029]} color={steel}/>
        </group>
        <MeshGrid at={[0,.641,.364]} radius={.12} spacing={.021} name="w6-compactor-mill-screen"/>
        <Round at={[0,.527,.354]} top={.141} bottom={.099} height={.142}/>
        <Body at={[0,.352,.412]} size={[.40,.07,.32]} color={steel}/>
        {rolls.milled>0&&<Round at={[0,.39,.43]} top={.122} height={.018+rolls.milled/run.values.initial_mass_g*.073} color={fines}/>}
        {inCycle&&rolls.milled>0&&rolls.ribbon>0&&<MaterialStream name="w6-compactor-granule-fall"
          from={[0,.461,.42]} to={[0,.37,.43]} elapsed={run.cycleTime} width={.055}/>}
      </>)}
    </>}
    {powder&&<>
      <Body at={[0,.055,0]} size={[.73,.09,.55]} color={seal}/>
      <Round at={[-.29,.54,-.08]} top={.024} height={.95}/>
      <Body at={[-.12,.88,-.043]} size={[.34,.046,.101]} color={dark}/>
      <Round at={[-.29,.88,-.08]} top={.052} height={.072} color={dark}/>
      <Fasteners at={[0,.063,.28]} offset={.285}/>
      {partOf('hopper',[.13,.79,.18],<>
        <Shell at={[.13,.767,0]} top={.245} bottom={.051} height={.37}/>
        <Ring at={[.13,.95,0]} radius={.24} tube={.013}/>
        {loaded&&powder.collected<run.values.sample_mass_g&&<Round at={[.13,.756,0]}
          top={.172-powder.collected/run.values.sample_mass_g*.095} bottom={.05}
          height={.22-powder.collected/run.values.sample_mass_g*.12} color={sample}/>}
      </>)}
      {partOf('outlet_insert',[.13,.548,.105],<>
        <Round at={[.13,.55,0]} top={.054} height={.081}/>
        <Ring at={[.13,.507,0]} radius={run.method==='repose'?.024:run.values.outlet_mm*.002} tube={.006} color={seal}/>
      </>)}
      {partOf('shutter',[.30,.482,.061],<>
        <Body at={[run.cycleTime>0?.345:.25,.486,0]} size={[.27,.027,.145]} color={dark}/>
        <Body at={[run.cycleTime>0?.475:.376,.49,0]} size={[.026,.052,.093]} color={steel}/>
      </>)}
      {partOf('receiver',[.13,.22,.15],run.method==='repose'?<>
        <Round at={[.13,.102,0]} top={.212} height={.025} color={steel}/>
        <MeshGrid at={[.13,.116,0]} radius={.205} spacing={.031} name="w6-powder-repose-plate"/>
        {powder.height>0&&<group name="w6-powder-repose-heap">
          <Round at={[.13,.116+powder.height*.003,0]} top={0} bottom={powder.radius*.006} height={powder.height*.006} color={sample}/>
          <Body at={[.305,.119+powder.height*.003,.035]} size={[.012,powder.height*.006,.013]} color={polymer}/>
          <Body at={[.13+powder.radius*.003,.12,.192]} size={[powder.radius*.006,.011,.013]} color={polymer}/>
        </group>}
      </>:<>
        <Round at={[.13,.11,0]} top={.132} height={.028} color={steel}/>
        <Shell at={[.13,.212,0]} top={.145} bottom={.131} height={.212} color={polymer} clear/>
        <Ring at={[.13,.317,0]} radius={.145} tube={.006}/>
        {powder.collected>0&&<Round at={[.13,.121+powder.collected/run.values.sample_mass_g*.052,0]}
          top={.118} height={powder.collected/run.values.sample_mass_g*.104} color={sample}/>}
      </>)}
      {inCycle&&powder.collected>0&&!powder.noFlow&&<MaterialStream name="w6-powder-flow" from={[.13,.471,0]} to={[.13,.219,0]} elapsed={run.cycleTime}/>}
      {partOf('timing_sensor',[-.128,.44,.073],<>
        <Body at={[-.13,.438,.07]} size={[.104,.077,.086]} color={seal}/>
        <Round at={[-.082,.44,.07]} top={.021} height={.015} turn={horizontal} color={inCycle?'#82d4b7':metal}/>
      </>)}
    </>}
    {density&&<>
      {partOf('tap_drive',[0,.24,.14],<>
        <Body at={[0,.13,0]} size={[.72,.24,.60]} color={dark}/>
        <Round at={[0,.255,0]} top={.103} height={.07} color={seal}/>
        <Fasteners at={[0,.13,.305]}/>
      </>)}
      <group ref={motion}>
        {partOf('cylinder_holder',[0,.35,.15],<>
          <Round at={[0,.304,0]} top={.064} height={.12} color={steel}/>
          <Round at={[0,.344,0]} top={.158} height={.045}/>
          <Ring at={[0,.378,0]} radius={.101} tube={.012} color={closed?seal:amber}/>
          <Body at={[closed?.11:.19,.371,.012]} size={[.115,.034,.064]} color={dark}/>
        </>)}
        {partOf('graduated_cylinder',[0,.76,.11],<>
          <Shell at={[0,.685,0]} top={.106} height={.63} color={polymer} clear start={0} arc={Math.PI*2}/>
          <Ring at={[0,1.004,0]} radius={.106} tube={.007} color={polymer}/>
          {loaded&&<Round at={[0,.376+density.tapped*.0035/2,0]} top={.09} height={density.tapped*.0035} color={sample}/>}
          {Array.from({length:12},(_,index)=><Body key={index} at={[.048,.41+index*.048,.092]}
            size={[index%2?.028:.054,.006,.009]} color={dark}/>)}
        </>)}
      </group>
      {partOf('tap_counter',[.25,.29,.22],<>
        <Body at={[.257,.273,.18]} size={[.128,.076,.064]} color={seal}/>
        <Body at={[.257,.277,.217]} size={[.091,.039,.009]} color={density.count?'#82d4b7':polymer}/>
      </>)}
    </>}
    {moisture&&<>
      <Body at={[0,.159,0]} size={[.89,.29,.68]} color={dark}/>
      <Body at={[0,.31,0]} size={[.82,.044,.62]} color={steel}/>
      {partOf('balance_cell',[0,.34,.20],<>
        <Round at={[0,.332,.047]} top={.20} height={.039} color={seal}/>
        <Round at={[0,.355,.045]} top={.121} height={.021} color={steel}/>
      </>)}
      {partOf('sample_pan',[0,.389,.21],<>
        <Round at={[0,.376,.047]} top={.226} bottom={.213} height={.026}/>
        <Ring at={[0,.391,.047]} radius={.223} tube={.006}/>
        {loaded&&<Round at={[0,.393,.047]} top={.185} height={.014}
          color={moisture.loss>3?'#be9464':sample}/>}
      </>)}
      <group position={[0,.44,-.277]} rotation={[closed?0:-.91,0,0]}>
        {partOf('lid_guard',[.30,.218,.37],<>
          <Body at={[0,.243,.241]} size={[.80,.096,.58]} color={steel}/>
          <Body at={[0,.195,.511]} size={[.71,.035,.068]} color={seal}/>
          {[-.245,-.154,-.063,.028,.119,.21].map(x=><Body key={x} at={[x,.293,.286]} size={[.034,.009,.255]} color={seal}/>)}
        </>)}
        {partOf('heater',[0,.161,.42],<>
          <Round at={[0,.177,.255]} top={.269} height={.037}/>
          <mesh name="w6-moisture-halogen" position={[0,.146,.254]} rotation={flat}>
            <torusGeometry args={[.188,.017,10,38]}/><meshStandardMaterial color={inCycle?'#f2a960':steel}
              emissive={inCycle?'#ee7531':'#000000'} emissiveIntensity={run.phase==='running'?Math.max(.12,(moisture.temperature-24)*.034):.08}/>
          </mesh>
        </>)}
      </group>
    </>}
    {coating&&<>
      <Body at={[0,.54,-.05]} size={[1.21,1.06,.87]} color={dark}/>
      <Body at={[0,.45,.39]} size={[1.06,.74,.045]} color={steel}/>
      <Fasteners at={[0,.22,.417]} offset={.48}/>
      {partOf('drive',[-.52,1.23,.09],<>
        <Round at={[-.50,1.22,-.04]} top={.132} height={.405} turn={depth} color={seal}/>
        {[-.149,-.084,-.019,.046,.111].map(z=><Ring key={z} at={[-.5,1.22,z]} radius={.132} tube={.013} turn={[0,0,0]}/>)}
        <Round at={[-.50,1.22,.178]} top={.071} height={.116} turn={depth} color={steel}/>
      </>)}
      {partOf('pan',[0,1.41,.48],<group position={[0,1.38,.225]} rotation={[-.24,0,0]}>
        <Shell at={[0,0,0]} top={.43} bottom={.37} height={.46} turn={[-Math.PI/2,0,0]} start={Math.PI*.32} arc={Math.PI*1.39}/>
        <Round at={[0,0,-.222]} top={.36} height={.028} turn={depth} color={seal}/>
        <Ring at={[0,0,.216]} radius={.407} tube={.036} turn={[0,0,0]}/>
        <group ref={motion} name="w6-sugar-pan-rotating-wall">
          {[0,1,2,3,4,5].map(index=><group key={index} rotation={[0,0,index*Math.PI/3]}>
            <Body at={[.325,0,.025]} size={[.039,.054,.274]} color={steel}/>
          </group>)}
        </group>
        {loaded&&Array.from({length:18},(_,index)=>{
          const clock=inCycle?run.elapsed*run.values.pan_speed_rpm*.026:run.elapsed*.26;
          const offset=clock+index*.73;
          const x=(index%6-2.5)*.066+Math.cos(offset)*.014;
          const y=-.209+Math.floor(index/6)*.052+Math.sin(offset)*.035;
          return <Round key={index} at={[x,y,index%2?.154:.069]} top={.033} height={.026}
            turn={[Math.sin(offset),0,offset*.46]} color={run.outcomes.length||coating.spray>0?coating.step.color:amber}/>;
        })}
      </group>)}
      {partOf('syrup_delivery',[.238,1.65,.477],<>
        <Body at={[.27,1.688,.35]} size={[.083,.093,.108]} color={seal}/>
        <Round at={[.235,1.624,.416]} top={.020} height={.181} turn={[-.31,0,-.60]} color={steel}/>
        {inCycle&&coating.step.gain>0&&coating.operation==='Aplikasi sirup'&&<MaterialStream name="w6-sugar-syrup"
          from={[.19,1.555,.439]} to={[.04,1.28,.44]} elapsed={run.cycleTime} width={.058} color="#d5ad70"/>}
      </>)}
      {partOf('air_hood',[0,1.821,.252],<>
        <Body at={[0,1.831,.134]} size={[.81,.137,.58]} color={steel}/>
        <Body at={[0,1.754,.263]} size={[.63,.032,.29]} color={seal}/>
        {[-.219,-.132,-.045,.042,.129,.216].map(x=><Body key={x} at={[x,1.733,.275]} size={[.032,.009,.24]} color={metal}/>)}
        {inCycle&&coating.operation==='Pengeringan'&&<MaterialStream name="w6-sugar-drying-air"
          from={[0,1.712,.303]} to={[0,1.387,.39]} elapsed={run.cycleTime} width={.084} color="#9fc9d0"/>}
      </>)}
      {partOf('exhaust',[.315,2.02,.16],<>
        <Round at={[.32,1.982,.137]} top={.099} height={.239}/>
        <Ring at={[.32,2.101,.137]} radius={.098} tube={.011}/>
      </>)}
      {partOf('guard',[-.47,1.47,.475],<>
        <Body at={[-.473,1.38,.447]} size={[.076,.49,.057]} color={closed?seal:amber}/>
        <Body at={[closed?-.42:-.56,1.43,.489]} size={[.16,.043,.061]} color={steel}/>
      </>)}
    </>}
    {partOf('hmi',[bench?.26:.52,bench?.18:.98,.41],<>
      <Body at={[bench?.26:.52,bench?.18:.98,.34]} size={[.26,.17,.085]} color={black}/>
      <Body at={[bench?.26:.52,bench?.18:.98,.39]} size={[.16,.074,.016]} color={run.phase==='running'?'#6fd6ad':polymer}/>
    </>)}
    </group>
  </group>;
}
