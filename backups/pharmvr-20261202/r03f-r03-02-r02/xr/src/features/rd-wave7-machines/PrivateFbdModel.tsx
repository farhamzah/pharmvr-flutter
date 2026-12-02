import { useEffect, useMemo, useRef } from 'react';
import { Line } from '@react-three/drei';
import { CurvePath, LineCurve3, Vector3, type Group } from 'three';
import { CanvasSign } from '../../components/lobby/AtriumPrimitives';
import PremiumTouchTarget from '../../components/navigation/PremiumTouchTarget';
import { usePresentationFrame } from '../player-resume-r01/usePresentationFrame';
import { allowsGalleryCommand, type GalleryMachineControls, type GalleryRun,type MachineCommand } from '../learning-gallery-r01/galleryEquipment';
import { fluidBedAirRoute, fluidBedAirStatus } from './privateFbd';
import {DevelopmentDryer} from './DevelopmentDryer';

const upstream = new Vector3(0, 1, 0);
const ignoreRay = () => null;
const airColors = ['#28d3ea', '#9eead0'];
function useBlowerSound(run:GalleryRun,paused:boolean){
  const audible=run.soundEnabled&&!paused&&(run.running||run.filterShaking);
  const gain=run.running ? .043 : .018;
  useEffect(()=>{
    if(!audible||!window.AudioContext)return;
    const ctx=new AudioContext();
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=ctx.createGain();
    const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.35;
    src.buffer=buffer;src.loop=true;filter.type='bandpass';filter.frequency.value=760;filter.Q.value=.75;
    out.gain.setValueAtTime(0,ctx.currentTime);out.gain.linearRampToValueAtTime(gain,ctx.currentTime+.22);
    src.connect(filter);filter.connect(out);out.connect(ctx.destination);void ctx.resume().catch(()=>{});src.start();
    return()=>{src.stop();void ctx.close().catch(()=>{});};
  },[audible,gain]);
}

function AirDirection({ run, paused }: { run: GalleryRun; paused: boolean }) {
  const clock = useRef(0);
  const pulses = useRef<Group>(null);
  const direction = useMemo(() => new Vector3(), []);
  const { points, path } = useMemo(() => {
    const points = fluidBedAirRoute.map(segment => segment.map(point => new Vector3(...point)));
    const path = new CurvePath<Vector3>();
    for (const section of points) {
      for (let i = 1; i < section.length; i++) path.add(new LineCurve3(section[i - 1], section[i]));
    }
    return { points, path };
  }, []);
  const { flowing, advancing } = fluidBedAirStatus(run, paused);
  usePresentationFrame((_, dt) => {
    if (!pulses.current || !flowing) return;
    if (advancing) clock.current = (clock.current + Math.min(.06, dt) * .54) % 1;
    pulses.current.children.forEach((arrow, index) => {
      const progress = (clock.current + index / 5) % 1;
      path.getPoint(progress, arrow.position);
      path.getTangent(progress, direction);
      arrow.quaternion.setFromUnitVectors(upstream, direction);
    });
  });
  return <group name="W14.FBD.DirectionalAirCircuit">
    {points.map((section, index) => <Line key={index} points={section} color={airColors[index]} lineWidth={2.2}
      depthTest={false} transparent opacity={flowing ? .95 : .45} renderOrder={17} raycast={ignoreRay}/>)}
    <group ref={pulses} visible={flowing}>
      {[0, 1, 2, 3, 4].map(index => <mesh key={index} raycast={ignoreRay} renderOrder={18}>
        <coneGeometry args={[.052, .15, 9]}/>
        <meshBasicMaterial color="#dbffff" depthTest={false}/>
      </mesh>)}
    </group>
  </group>;
}

export default function PrivateFbdModel({run, active, paused, focus, showTrace, send}: {
  run: GalleryRun; active: boolean; paused: boolean; focus: number|null; showTrace: boolean; send: GalleryMachineControls;
}) {
  const model = run.granulation;
  useBlowerSound(run,paused);
  if (!model) return null;
  const transfer = model.phase === 'empty'
    ? { id: 'load' as const, label: 'Muat granul basah', color: '#20627a' }
    : model.phase === 'finished'
      ? { id: 'gran-collect' as const, label: 'Ambil granul kering', color: '#276d59' } : null;
  const keys:[MachineCommand,string][]=[['power','Daya'],[run.running?'stop':'start',run.running?'STOP':'START'],
    ['guard',run.guardClosed?'Tarik troli':'Kunci wadah'],['shake','Getarkan filter']];
  return <group name="W14.PrivateFbd">
    <DevelopmentDryer run={run} paused={paused} focus={focus} showTrace={showTrace} onShakeDone={()=>send('granulation','shakeDone')}/>
    {focus===null&&<group position={[.237,1.23,.43]}>
      {keys.map(([id,label],index)=><group key={id} position={[(index%2)*.257,-Math.floor(index/2)*.091,0]}>
        <PremiumTouchTarget ui id={'rd-b01-fbd-'+id} label={label} disabled={!active||!allowsGalleryCommand(run,id)}
          onSelect={()=>send('granulation',id)}>
          <mesh><boxGeometry args={[.240,.074,.020]}/><meshStandardMaterial color="#35494f"/></mesh>
          <CanvasSign text={label} position={[0,0,.013]} width={.228} height={.067} bg={allowsGalleryCommand(run,id)?'#135c66':'#475556'}/>
        </PremiumTouchTarget>
      </group>)}
    </group>}
    {showTrace && <AirDirection run={run} paused={paused}/>}
    {focus === null && transfer && active && allowsGalleryCommand(run, transfer.id) &&
      <group position={[-.34,.81,.82]}>
        <PremiumTouchTarget ui id={'rd-w14-fbd-' + transfer.id} label={transfer.label}
          canActivate={() => active && allowsGalleryCommand(run, transfer.id)}
          onSelect={() => send('granulation', transfer.id)}>
          <mesh><boxGeometry args={[.85, .17, .05]}/><meshStandardMaterial color={transfer.color}/></mesh>
          <CanvasSign text={transfer.label} position={[0, 0, .036]} width={.84} height={.16} bg={transfer.color}/>
        </PremiumTouchTarget>
      </group>}
  </group>;
}
