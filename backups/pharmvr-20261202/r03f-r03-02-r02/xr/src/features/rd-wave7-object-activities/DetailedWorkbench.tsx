import {useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Line} from '@react-three/drei';
import type {Group} from 'three';
import type {ActivityId} from '../rd-wave6-activities/catalog';
import type {PracticeRun} from '../rd-wave6-activities/practiceRun';
import type {Readings} from '../rd-wave6-activities/activityTypes';
import type {PressDemonstration} from '../rd-wave7-machines/pressLesson';
import type {ToolKind} from './scenePlans';
import {Round,Solid,ToolModel,ToolTag,type Point} from './ToolModels';
import {FluidBedBench, SprayDryerBench} from './AirProcessModels';
import {AutomaticCapsuleBench, CoatingBench, SemiCapsuleBench} from './DosageMachineBenches';
import {CastingChiller, CastingKettle, CastingMold, DisintegrationBench, DissolutionBench, DissolutionPlot, DoeRack, DoeResponsePlot, FriabilityBench, HardnessThicknessBench} from './LabWorkbench';
import {Cutaway, Fastener, Flange, Panel, frame, metalShadow} from './IndustrialParts';

const front:Point=[Math.PI/2,0,0];
const steel='#a9c0c8';
const dark='#233e49';
const teal='#2d938f';
const granule='#ddbc77';
const glass='#85c8ce';
const angles=Array.from({length:6},(_,index)=>index*Math.PI/3);
const samplePoints=[-.16,.16] as const;
const pressDies = Array.from({length:12}, (_, index) => index * Math.PI / 6);

function metric(facts:Readings,key:string){
  const value=facts[key];
  return typeof value==='number'?value:undefined;
}

function MaterialVessel({sample,label,filled}:{sample:boolean;label:string;filled:boolean}){
  return <group name={'W9.Vessel.'+label}>
    <Round at={[0,.155,0]} radius={.112} height={.26} color={sample?'#bbaa8f':'#b4d2d5'} glass/>
    <Round at={[0,.104,0]} radius={.106} height={filled?.145:.107} color={sample?'#e1c7a3':'#dde5dc'}/>
    <Round at={[0,.308,0]} radius={.115} height={.054} color={sample?'#486675':teal}/>
    <Round at={[0,.278,0]} radius={.115} height={.012} color={steel}/>
    <ToolTag text={label} at={[0,.164,.117]} width={.21}/>
  </group>;
}

function PairVials(){
  return <group name="W9.Compatibility.Rack">
    <Solid at={[0,.072,0]} size={[.54,.082,.32]} color={dark}/>
    {samplePoints.map((x,index)=><group key={x} position={[x,0,0]}>
      <Round at={[0,.204,0]} radius={.063} height={.24} color={glass} glass/>
      <Round at={[0,.152,0]} radius={.059} height={.125} color={index?'#d8b87a':'#4baaa3'}/>
      <Round at={[0,.341,0]} radius={.068} height={.043}/>
      <ToolTag text={index?'Uji':'Acuan'} at={[0,.182,.072]} width={.14}/>
    </group>)}
  </group>;
}

function SignalInstrument({facts}:{facts:Readings}){
  const traces=[metric(facts,'Sinyal pembanding (indeks)'),metric(facts,'Sinyal campuran (indeks)')];
  return <group name="W9.Compatibility.Comparator">
    <Solid at={[0,.075,0]} size={[.58,.078,.34]} color={dark}/>
    <Solid at={[0,.256,-.035]} size={[.54,.31,.24]} color={steel}/>
    <Solid at={[0,.276,.092]} size={[.45,.206,.014]} color="#103646"/>
    <Line points={[[-.196,.196,.104],[.195,.196,.104]]} color="#557785" lineWidth={1} raycast={()=>{}}/>
    {traces.map((value,index)=>value!==undefined&&<Line key={index}
      points={Array.from({length:21},(_,i)=>{
        const t=i/20,center=index?.58:.48;
        return [-.188+t*.372,.205+index*.012+(value/100)*.155*Math.exp(-Math.pow((t-center)*10,2)),.106] as Point;
      })} color={index?'#f9c988':'#56e0d7'} lineWidth={1.5} raycast={()=>{}}/>)}
    <ToolTag text={traces[0]===undefined?'HPLC / UV':'Sinyal model'} at={[0,.432,.065]} width={.33}/>
  </group>;
}

function MotionRig({step,paused,speed=1,onFrame}:{step:number;paused:boolean;speed?:number;onFrame:(phase:number)=>void}){
  const time=useRef(0);
  useEffect(()=>{time.current=0;if(step===0)onFrame(0);},[step]);
  useFrame((_,delta)=>{
    if(paused||step===0||time.current>=1)return;
    time.current=Math.min(1,time.current+Math.min(.055,delta)*speed/2.4);
    onFrame(time.current);
  });
  return null;
}

function BenchMixer({facts,step,paused}:{facts:Readings;step:number;paused:boolean}){
  const drum=useRef<Group>(null);
  const mode=String(facts['Mixer dipilih']??'IBC');
  const grains=facts['Massa serbuk (g)']!==undefined;
  const body=mode==='V'?<>
    <Round at={[-.103,.035,0]} radius={.096} height={.257} rotation={[0,0,.52]} color={glass} glass/>
    <Round at={[.103,.035,0]} radius={.096} height={.257} rotation={[0,0,-.52]} color={glass} glass/>
  </>:mode==='Drum'?<Round at={[0,0,0]} radius={.141} height={.32} rotation={[0,0,Math.PI/2]} color={glass} glass/>
    :<><Solid at={[0,.025,0]} size={[.275,.24,.263]}/><Round at={[0,-.139,0]} radius={.13} bottom={.052} height={.095}/></>;
  return <group name={'W9.Mixer.'+mode}>
    <Solid at={[0,.047,0]} size={[.57,.075,.32]} color={dark}/>
    {[-.222,.222].map(x=><Solid key={x} at={[x,.224,-.013]} size={[.063,.334,.22]}/>)}
    <Round at={[0,.291,-.042]} radius={.031} height={.445} rotation={[0,0,Math.PI/2]}/>
    <group position={[0,.294,.013]} ref={drum}>{body}
      {grains&&[-.075,-.02,.04,.098].map((x,i)=><Round key={x} at={[x,-.068,.061]} radius={.029}
        height={.035+i*.008} color={granule}/>)}
    </group>
    <MotionRig step={step} paused={paused} speed={1+(metric(facts,'Durasi putar (langkah)')??0)/24}
      onFrame={phase=>{if(drum.current)drum.current.rotation.x=phase*Math.PI*2;}}/>
  </group>;
}

function CutterMill({facts,step,paused}:{facts:Readings;step:number;paused:boolean}){
  const rotor=useRef<Group>(null);
  const tight=facts['Bukaan giling']==='fine';
  return <group name={tight?'W9.Mill.Fine':'W9.Mill'}>
    <Solid at={[0,.067,0]} size={[.56,.099,.35]} color={dark}/>
    <Round at={[0,.476,-.039]} radius={.127} bottom={.063} height={.111}/>
    <Round at={[0,.318,0]} radius={.171} height={.158} rotation={front} color={glass} glass/>
    <group ref={rotor} position={[0,.316,.057]}>
      <Round at={[0,0,0]} radius={.046} height={.047} rotation={front}/>
      {[0,Math.PI/3,Math.PI*2/3].map(rotation=><group key={rotation} rotation={[0,0,rotation]}>
        <Solid at={[0,0,0]} size={[.245,.028,.027]} color={dark}/>
      </group>)}
    </group>
    {[-.101,-.05,0,.05,.101].map(x=><Solid key={x} at={[x,.202,.068]} size={[tight?.025:.014,.014,.081]} color={steel}/>)}
    <Solid at={[0,.138,.089]} size={[.198,.056,.195]}/>
    <MotionRig step={step} paused={paused} onFrame={phase=>{if(rotor.current)rotor.current.rotation.z=phase*Math.PI*5;}}/>
  </group>;
}

function RollerBench({facts,step,paused}:{facts:Readings;step:number;paused:boolean}){
  const left=useRef<Group>(null),right=useRef<Group>(null),ribbon=useRef<Group>(null);
  const material=metric(facts,'Pita padat (g)');
  const amount=(metric(facts,'Setelan pemadatan (indeks)')??2)/9;
  const roller=(x:number,ref:typeof left)=><group position={[x,.286,.025]} ref={ref}>
    <Round at={[0,0,0]} radius={.076} height={.203} rotation={front}/>
    {angles.map(angle=><group key={angle} rotation={[0,0,angle]}><Solid at={[0,.074,0]} size={[.037,.016,.2]} color={dark}/></group>)}
  </group>;
  return <group name="W9.Roller.Ribbon">
    <Solid at={[0,.062,0]} size={[.56,.087,.36]} color={dark}/>
    <Round at={[0,.492,-.073]} radius={.123} bottom={.052} height={.12}/>
    <Round at={[0,.399,-.011]} radius={.048} height={.19} rotation={front}/>
    <Solid at={[0,.286,-.113]} size={[.418,.281,.077]}/>
    {roller(-.087,left)}{roller(.087,right)}
    {material!==undefined&&<group ref={ribbon} position={[0,.154,.108]}>
      <Solid at={[0,0,0]} size={[.126,.018+amount*.027,.179]} color={granule}/>
    </group>}
    <MotionRig step={step} paused={paused} onFrame={phase=>{
      if(left.current)left.current.rotation.z=phase*Math.PI*4;
      if(right.current)right.current.rotation.z=-phase*Math.PI*4;
      if(ribbon.current)ribbon.current.position.z=.02+.14*phase;
    }}/>
  </group>;
}

function Granulator({facts,step,paused}:{facts:Readings;step:number;paused:boolean}){
  const impeller=useRef<Group>(null);
  const material=facts['Hasil granul (g)']!==undefined;
  return <group name="W9.Granulation.HSG">
    <Solid at={[0,.065,0]} size={[.57,.10,.34]} color={dark}/>
    <Round at={[0,.263,.004]} radius={.195} bottom={.16} height={.273} color={glass} glass/>
    <Round at={[0,.415,.005]} radius={.21} height={.048}/>
    <Round at={[0,.485,-.023]} radius={.057} height={.092}/>
    <Round at={[.202,.304,-.046]} radius={.068} height={.117} rotation={[0,0,Math.PI/2]}/>
    <group ref={impeller} position={[0,.19,.008]}>
      <Round at={[0,.011,0]} radius={.045} height={.044}/>
      {[0,Math.PI*2/3,Math.PI*4/3].map(angle=><group key={angle} rotation={[0,angle,0]}>
        <Solid at={[.081,.008,0]} size={[.154,.027,.048]} color={steel}/>
        {material&&<Round at={[.105,.052,.02]} radius={.036} height={.06} color={granule}/>}
      </group>)}
    </group>
    <MotionRig step={step} paused={paused} onFrame={phase=>{if(impeller.current)impeller.current.rotation.y=phase*Math.PI*6;}}/>
  </group>;
}

function MeasurementPair({kind,facts,step,paused}:{kind:'tap'|'flow'|'dry';facts:Readings;step:number;paused:boolean}){
  const moving=useRef<Group>(null);
  return <group name={'W9.Measurement.'+kind}>
    <Solid at={[0,.058,0]} size={[.56,.087,.332]} color={dark}/>
    <group ref={moving}>
      {samplePoints.map((x,index)=>{
        const label=index?'B':'A';
        const volume=metric(facts,'Ketuk '+label+' (mL)')??metric(facts,'Curah '+label+' (mL)')??0;
        const dry=metric(facts,'Sisa massa '+label+' (g)');
        return <group key={x} position={[x,0,0]}>
          {kind==='tap'&&<>
            <Round at={[0,.277,-.02]} radius={.068} height={.292} color={glass} glass/>
            {volume>0&&<Round at={[0,.132+volume*.00215,-.02]} radius={.063} height={volume*.0043} color={index?'#bbb08f':granule}/>}
            {[.19,.235,.28,.325,.37].map(y=><Solid key={y} at={[.043,y,.036]} size={[.064,.007,.011]}/>)}
          </>}
          {kind==='flow'&&<>
            <Round at={[0,.339,-.013]} radius={.093} bottom={.029} height={.168} color={glass} glass/>
            <Round at={[0,.239,-.013]} radius={.025} height={.06}/>
            <Round at={[0,.157,-.013]} radius={.069} height={.059} color={granule}/>
            <Solid at={[.1,.263,-.043]} size={[.019,.274,.021]}/>
          </>}
          {kind==='dry'&&<>
            <Solid at={[0,.184,-.068]} size={[.237,.147,.218]}/>
            <Round at={[0,.255,.016]} radius={.078} height={.019} color={dry===undefined?steel:granule}/>
            <Solid at={[0,.348,-.088]} size={[.237,.058,.225]} color="#744c35"/>
          </>}
          <ToolTag text={label} width={.155} at={[0,.105,.145]}/>
        </group>;
      })}
    </group>
    <MotionRig step={step} paused={paused} onFrame={phase=>{
      if(moving.current)moving.current.position.y=kind==='tap'?.036*Math.abs(Math.sin(phase*Math.PI*9)):0;
    }}/>
  </group>;
}

export function RotaryTooling({step,pressure=5,paused,running=false,example='normal',pressureLabel}:{
  step:number;pressure?:number;paused:boolean;running?:boolean;example?:PressDemonstration;pressureLabel?:string;
}){
  const rotor=useRef<Group>(null),punch=useRef<Group>(null),lower=useRef<Group>(null),output=useRef<Group>(null);
  const feeder=useRef<Group>(null),drivenRoll=useRef<Group>(null);
  const continuous=useRef(0);
  const simulate=(phase:number)=>{
    const compression = Math.max(0, Math.sin(Math.PI * 2 * (phase - .22)));
    const ejection = Math.max(0, Math.sin(Math.PI * 2 * (phase - .52)));
    if(rotor.current)rotor.current.rotation.y=phase*Math.PI*2;
    if(punch.current)punch.current.position.y=-compression*(.046+Math.min(18, pressure)*.0051);
    if(lower.current)lower.current.position.y=.051*ejection+.014*compression;
    if(feeder.current)feeder.current.rotation.y=-phase*Math.PI*6;
    if(drivenRoll.current)drivenRoll.current.rotation.z=-phase*Math.PI*3;
    if(output.current)output.current.position.x=Math.max(0, phase-.49)*.255;
  };
  useFrame((_,delta)=>{
    if(!running||paused)return;
    continuous.current=(continuous.current+Math.min(delta,.045)*.41)%1;
    simulate(continuous.current);
  });
  return <group name={'W9.Press.Tooling.'+example}>
    <Solid at={[0,.062,0]} size={[.59,.11,.36]} color={dark}/>
    <group name="W11.Press.GuardAndDrive">
      <Solid at={[.024,.283,-.124]} size={[.458,.360,.065]} />
      {[-.244,.248].map(x=><Solid key={x} at={[x,.288,-.087]} size={[.029,.354,.048]} color={metalShadow}/>)}
      <Solid at={[.023,.473,-.099]} size={[.479,.036,.067]}/>
      <Round at={[.015,.120,-.025]} radius={.091} height={.072} color={metalShadow}/>
      <Round at={[.013,.150,-.027]} radius={.065} height={.051}/>
      <Round at={[.241,.464,.105]} radius={.017} height={.025} rotation={front} color="#a94c4b"/>
    </group>
    <group name="W11.Press.FeedFrameAndPaddles">
      <Round at={[-.15,.492,-.042]} radius={.103} bottom={.043} height={.134}/>
      <Flange at={[-.15,.561,-.042]} radius={.102} tube={.008}/>
      <Round at={[-.15,.409,-.042]} radius={.032} height={.051} color={metalShadow}/>
      <Cutaway at={[-.158,.343,.040]} radius={.084} height={.052} color={metalShadow}/>
      <Solid at={[-.172,.318,.047]} size={[.153,.028,.145]} color={steel}/>
      <group ref={feeder} position={[-.159,.349,.04]}>
        <Round at={[0,0,0]} radius={.017} height={.027}/>
        {[0, Math.PI/3,2*Math.PI/3].map(y=><group key={y} rotation={[0,y,0]}>
          <Solid at={[0,.007,0]} size={[.117,.012,.015]}/>
        </group>)}
      </group>
    </group>
    <group ref={rotor} position={[0,.231,.019]} name="W11.Press.IndexedDieTable">
      <Round at={[0,0,0]} radius={.184} height={.049}/>
      <Round at={[0,.051,0]} radius={.077} height={.057} color={metalShadow}/>
      <Flange at={[0,.025,0]} radius={.174} tube={.005} color={metalShadow}/>
      {pressDies.map(angle=><group key={angle} rotation={[0,angle,0]}>
        <Round at={[.142,.030,0]} radius={.020} height={.010} color={dark}/>
        <Flange at={[.142,.038,0]} radius={.018} tube={.004}/>
        <Round at={[.142,-.046,0]} radius={.011} height={.067}/>
      </group>)}
    </group>
    <group name="W11.Press.OpposedPunches">
      <group ref={punch}>
        <Round at={[.049,.429,.076]} radius={.030} height={.050} color={metalShadow}/>
        <Round at={[.049,.382,.076]} radius={.019} height={.092}/>
        <Round at={[.049,.326,.076]} radius={.012} height={.032}/>
      </group>
      <group ref={lower}>
        <Round at={[.049,.143,.076]} radius={.022} height={.052} color={metalShadow}/>
        <Round at={[.049,.182,.076]} radius={.012} height={.064}/>
      </group>
    </group>
    <group ref={drivenRoll} position={[.164,.405,-.040]} name="W11.Press.PreAndMainRollers">
      <Round at={[0,0,0]} radius={.065} height={.081} rotation={front} color="#819fa4"/>
      <Round at={[0,0,.037]} radius={.027} height={.031} rotation={front} color={frame}/>
      <Fastener at={[.027,.035,.051]} radius={.007}/>
    </group>
    <Round at={[.169,.139,-.038]} radius={.054} height={.065} rotation={front} color="#819fa4"/>
    <Round at={[-.039,.400,-.068]} radius={.040} height={.076} rotation={front} color={metalShadow}/>
    <Round at={[-.039,.145,-.057]} radius={.034} height={.074} rotation={front} color={metalShadow}/>
    <Solid at={[.201,.184,.161]} size={[.166,.027,.13]} color="#6b8d98"/>
    <Solid at={[.230,.164,.225]} size={[.112,.020,.065]} />
    <Panel at={[.229,.343,.093]} status={pressureLabel ?? 'KEMPA'} active={running || step > 0}/>
    <group ref={output} position={[0,0,0]}>
      <Round at={[.10,.205,.168]} radius={.031} height={.025} color={granule}/>
      {example==='capping'&&<Round at={[.104,.236,.167]} rotation={[0,0,.2]} radius={.028} height={.009} color="#f0daaa"/>}
    </group>
    {example==='sticking'&&<Round at={[.044,.323,.073]} radius={.019} height={.014} color={granule}/>}
    <MotionRig step={running?0:step} paused={paused} onFrame={simulate}/>
  </group>;
}

export function BenchTool({id,tool,kind,run,filled,ovula,paused,sequence}:{
  id:ActivityId;tool:string;kind:ToolKind;run?:PracticeRun;filled:boolean;ovula:boolean;paused:boolean;sequence:number;
}){
  const facts=run?.facts??{};
  if(id==='S01-FORM'&&(tool==='api'||tool==='filler'))
    return <MaterialVessel sample={tool==='api'} filled={filled} label={tool==='api'?'API latihan':'SIM-FILL-A'}/>;
  if(id==='S02-COMPAT'){
    if(tool==='vials')return <PairVials/>;
    if(tool==='detector')return <SignalInstrument facts={facts}/>;
  }
  if(id==='S03-POWDER'&&tool==='mixer')return <BenchMixer facts={facts} step={sequence} paused={paused}/>;
  if((id==='S04-PSD'||id==='S05-DRY-DIRECT')&&tool==='mill')return <CutterMill facts={facts} step={sequence} paused={paused}/>;
  if(id==='S05-S06-WET-COMPARISON'&&tool==='hsg')return <Granulator facts={facts} step={sequence} paused={paused}/>;
  if(id==='S05-DRY-DIRECT'&&tool==='rolls')return <RollerBench facts={facts} step={sequence} paused={paused}/>;
  if(id==='S06-FOUR-METHODS'&&(tool==='tap'||tool==='flow'||tool==='dry'))
    return <MeasurementPair kind={tool} facts={facts} step={sequence} paused={paused}/>;
  if((id==='S07-PRESS'||id==='S05-DRY-DIRECT')&&tool==='press')return <RotaryTooling step={sequence} paused={paused}
    pressure={metric(facts,'Tekanan model (indeks)')??metric(facts,'Setelan kempa model (kN)')}
    pressureLabel={typeof facts['Setelan kempa model (kN)']==='number'?`${facts['Setelan kempa model (kN)']} kN`:
      typeof facts['Tekanan model (indeks)']==='number'?`${facts['Tekanan model (indeks)']} IDX`:undefined}/>;
  if(id==='S08-CAPSULE'){
    if(tool==='filler')return <group name="W9.Capsule.Tooling"><SemiCapsuleBench run={run} paused={paused}/></group>;
    if(tool==='filler-auto')return <AutomaticCapsuleBench replay={sequence} paused={paused}/>;
  }
  if(id==='S09-QC-PAIR'){
    if(tool==='hardness')return <HardnessThicknessBench run={run} paused={paused}/>;
    if(tool==='drum')return <FriabilityBench run={run} paused={paused}/>;
    if(tool==='basket')return <DisintegrationBench run={run} paused={paused}/>;
  }
  if((id==='S10-FILM'||id==='S10-SUGAR')&&tool==='pan')return <CoatingBench sugar={id==='S10-SUGAR'} run={run} paused={paused}/>;
  if(id==='S11-FBC'&&tool==='bed')return <FluidBedBench run={run} paused={paused}/>;
  if(id==='S11-SD'&&tool==='dryer')return <SprayDryerBench run={run} paused={paused}/>;
  if(id==='S12-PROFILE'){
    if(tool==='vessels')return <DissolutionBench run={run} paused={paused}/>;
    if(tool==='result')return <DissolutionPlot run={run}/>;
  }
  if(id==='S13-SUP'||id==='S13-OVU'){
    if(tool==='mold')return <CastingMold run={run} paused={paused} ovula={ovula}/>;
    if(tool==='bowl')return <CastingKettle run={run} paused={paused}/>;
    if(tool==='chiller')return <CastingChiller run={run} paused={paused}/>;
  }
  if(id==='S14-QBD'){
    if(tool==='matrix')return <DoeRack run={run}/>;
    if(tool==='risk'&&facts['Versi model DoE'])return <DoeResponsePlot run={run}/>;
  }
  return <ToolModel kind={kind} filled={filled} ovula={ovula}/>;
}
