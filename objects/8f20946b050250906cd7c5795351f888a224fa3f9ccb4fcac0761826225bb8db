import React from 'react';
import { Text, Plane, Billboard } from '@react-three/drei';
import { useBlisterStore } from '../../../stores/useBlisterStore';
import {InteractiveObject} from '../../common/interaction/InteractiveObject';
import {useRoomEquipment} from '../../production-kit/roomEquipmentPreview';
import type {PackingAction,PackingControls} from '../../production-kit/packingFocus';

const COLORS = {
  bg: '#0f172a',
  header: '#1e293b',
  accent: '#0ea5e9',
  success: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  text: '#f8fafc',
  subtext: '#94a3b8',
  border: '#334155'
};

function BlisterDemoHMI({controls}:{controls:PackingControls}){
  const main:PackingAction=controls.running?'stop':'start';
  const keys:{id:PackingAction;label:string;color:string}[]=[
    {id:'power',label:'DAYA',color:'#24738a'},
    {id:'guard',label:controls.guardClosed?'BUKA':'TUTUP',color:'#5b6b72'},
    {id:main,label:controls.running?'STOP':'START',color:controls.running?'#a94448':'#237e68'},
  ];
  const label=controls.running?controls.lesson?.stageLabel??'BERJALAN':!controls.powered?'DAYA MATI':!controls.guardClosed?'PELINDUNG TERBUKA':!controls.loaded?'BAHAN BELUM SIAP':'SIAP';
  return <group name="Packing.Primary.HMI">
    <mesh><planeGeometry args={[1.2,.71]}/><meshBasicMaterial color="#0b283a"/></mesh>
    <Text position={[0,.245,.014]} fontSize={.058} fontWeight="bold" color="#def8fc">KONTROL BLISTER</Text>
    <Text position={[0,.111,.014]} fontSize={.058} fontWeight="bold" color="#81dcca">{label}</Text>
    <Text position={[0,-.027,.014]} fontSize={.038} color="#b5d1dc">
      {controls.lesson?controls.lesson.speed+' siklus/mnt · '+controls.lesson.primary+' °C / '+controls.lesson.secondary+' °C':
       controls.loaded?'Film, foil, dan tablet terpasang':'Masukkan bahan dari panel persiapan'}
    </Text>
    {keys.map(({id,label,color},index)=><group key={id} position={[(index-1)*.36,-.23,.016]}>
      <InteractiveObject enabled={controls.allows(id)} onSelect={()=>controls.command(id)}>
       <mesh name={'Packing.Primary.Key.'+id}><boxGeometry args={[.303,.108,.015]}/>
        <meshBasicMaterial color={controls.allows(id)?color:'#496477'}/></mesh>
       <Text position={[0,0,.011]} fontSize={.044} color="#ffffff" fontWeight="bold">{label}</Text>
      </InteractiveObject>
    </group>)}
  </group>;
}

export const BlisterHMIPanel:React.FC<{controls?:PackingControls}>=({controls})=>{
  const {status,speed,sealingTemp,batchNumber,checklist,currentStep,setStatus}=useRoomEquipment(useBlisterStore);
  const ready=checklist.lineClearanceDone&&checklist.pvcCodeVerified&&checklist.foilCodeVerified&&checklist.materialVerified;
  if(controls)return <BlisterDemoHMI controls={controls}/>;
  const processState = status === 'ERROR'
    ? 'WARNING'
    : status === 'RUNNING' && currentStep >= 5
    ? 'CUTTING'
    : status === 'RUNNING' && checklist.tempValidated
    ? 'SEALING'
    : status === 'RUNNING' && checklist.materialVerified
    ? 'FEEDING'
    : status === 'RUNNING'
    ? 'FORMING'
    : checklist.lineClearanceDone
    ? 'READY'
    : 'OFF';

  return (
    <group>
      {/* Dark Industrial UI Background */}
      <mesh>
        <planeGeometry args={[1.2, 0.7]} />
        <meshStandardMaterial color={COLORS.bg} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Header Area */}
      <group position={[0, 0.28, 0.01]}>
        <mesh><planeGeometry args={[1.15, 0.1]} /><meshBasicMaterial color={COLORS.header} /></mesh>
        <Text position={[-0.55, 0, 0.005]} fontSize={0.03} color={COLORS.accent} fontWeight="bold" anchorX="left">BLISTER HMI</Text>

      </group>

      {/* Telemetry Grid */}
      <group position={[0, 0.015, 0.01]}>
        {[
          { label: 'STATE', value: processState, x: -0.39, y: 0.16, color: processState === 'WARNING' ? COLORS.danger : processState === 'OFF' ? COLORS.warning : COLORS.success, strong: true },
          { label: 'BATCH', value: batchNumber, x: 0.34, y: 0.16, color: COLORS.text },
          { label: 'TABLET', value: checklist.materialVerified?'SIAP':'PERIKSA', x: -0.39, y: 0.035, color: COLORS.text },
          { label: 'SEAL TEMP', value: `${sealingTemp} C`, x: 0.34, y: 0.035, color: COLORS.accent, strong: true },
          { label: 'LINE SPEED', value: `${speed}/min`, x: -0.39, y: -0.09, color: COLORS.text },
          { label: 'BAHAN', value: ready?'SIAP':'PERIKSA', x: 0.34, y: -0.09, color: ready?COLORS.success:COLORS.warning },
          { label: 'FILM OK', value: checklist.pvcCodeVerified ? 'OK' : 'WAIT', x: -0.39, y: -0.215, color: checklist.pvcCodeVerified ? COLORS.success : COLORS.warning },
          { label: 'FOIL OK', value: checklist.foilCodeVerified ? 'OK' : 'WAIT', x: -0.04, y: -0.215, color: checklist.foilCodeVerified ? COLORS.success : COLORS.warning },
          { label: 'IPC STATUS', value: currentStep >= 5 ? 'CHECKED' : 'PENDING', x: 0.34, y: -0.215, color: currentStep >= 5 ? COLORS.success : COLORS.warning },
        ].map((item) => (
          <group key={item.label} position={[item.x, item.y, 0]}>
            <Text fontSize={0.017} color={COLORS.subtext} position={[0, 0.032, 0]}>
              {item.label}
            </Text>
            <Text fontSize={item.strong ? 0.034 : 0.029} color={item.color} fontWeight={item.strong ? 'bold' : 'normal'} position={[0, -0.008, 0]}>
              {item.value}
            </Text>
          </group>
        ))}
        <Text position={[-0.02, -0.31, 0]} fontSize={0.017} color={COLORS.subtext}>
          {ready?'Lini siap untuk dioperasikan':'Selesaikan line clearance dan verifikasi bahan'}
        </Text>
      </group>

      {/* Software Buttons (Touch Targets) */}
      <group position={[0, -0.34, 0.01]}>
        {[
          { label: 'START', color: COLORS.success, pos: -0.4, action: () => setStatus('RUNNING' as const) },
          { label: 'STOP', color: COLORS.danger, pos: -0.15, action: () => setStatus('IDLE' as const) },
          { label: 'RESET', color: COLORS.subtext, pos: 0.1, action: () => setStatus('IDLE' as const) },
          { label: 'ALARM', color: COLORS.warning, pos: 0.35, action: () => setStatus('ERROR' as const) }
        ].map((btn, i) => (
           <group key={i} position={[btn.pos,0,0]}>
            <InteractiveObject enabled={btn.label!=='START'||ready&&status==='IDLE'} onSelect={btn.action}>
              <mesh name={'Packing.Primary.RoomKey.'+btn.label}><planeGeometry args={[.2,.08]}/><meshBasicMaterial color={btn.label==='START'&&!ready?'#64748b':btn.color}/></mesh>
              <Text fontSize={.025} color="white" fontWeight="bold" position={[0,0,.001]}>{btn.label}</Text>
            </InteractiveObject>
           </group>
        ))}
      </group>

      {/* Alarm History / Footer */}
      <group position={[0, -0.385, 0.01]}>
         <mesh><planeGeometry args={[1.15, 0.03]} /><meshBasicMaterial color={COLORS.border} /></mesh>
         <Text position={[-0.55, 0, 0.005]} fontSize={0.015} color={COLORS.warning} anchorX="left">{status==='ERROR'?'Alarm aktif':status==='RUNNING'?'Lini berjalan':'Lini berhenti'}</Text>
      </group>
    </group>
  );
};

// ... keep other exports like TopScore, BlisterDashboard, CompactBlisterChecklist, BlisterFeedback
export const TopScore: React.FC = () => {
  const score = useBlisterStore((state) => state.score);
  return (
    <group position={[0, 3.2, -4.9]}>
      <mesh><planeGeometry args={[0.8, 0.25]} /><meshStandardMaterial color="#0f172a" transparent opacity={0.8} /></mesh>
      <Text position={[0, 0.05, 0.01]} fontSize={0.04} color="#94a3b8">SESSION SCORE</Text>
      <Text position={[0, -0.05, 0.01]} fontSize={0.08} color="#0ea5e9" fontWeight="bold">{score}</Text>
    </group>
  );
};

export const BlisterDashboard: React.FC = () => {
  const { status, currentStep, phase } = useBlisterStore();
  if (phase === 'REFLECTION') return null;

  return (
    <group position={[0, 0.05, 4.8]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.2, 0.6]} /><meshStandardMaterial color="#0f172a" transparent opacity={0.9} /></mesh>
      <group position={[-1.4, 0.1, 0]}>
        <Text fontSize={0.04} color="#94a3b8" anchorX="left">MACHINE STATUS: <Text color={status === 'RUNNING' ? '#10b981' : '#f59e0b'}>{status}</Text></Text>
        <Text fontSize={0.04} color="#94a3b8" position={[0, -0.08, 0]} anchorX="left">CURRENT STEP: <Text color="white">{currentStep} / 6</Text></Text>
      </group>
      <group position={[0.2, 0.1, 0]}>
        <Text fontSize={0.05} color="#0ea5e9" fontWeight="bold" anchorX="left">NEXT TASK:</Text>
        <Text fontSize={0.04} color="white" position={[0, -0.08, 0]} anchorX="left" maxWidth={1.2}>
          {currentStep === 1 ? 'Verify Line Clearance' : 
           currentStep === 2 ? 'Verify Film & Foil' : 
           currentStep === 3 ? 'Set HMI Parameters' : 
           currentStep === 4 ? 'Monitor Production' : 
           currentStep === 5 ? 'Quality Control (IPC)' : 'Training Complete'}
        </Text>
      </group>
    </group>
  );
};

export const CompactBlisterChecklist: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { checklist, toggleChecklist } = useBlisterStore();
  
  const items = [
    { id: 'areaClean', label: 'Area Clean & Clear', checked: checklist.areaClean },
    { id: 'noPreviousBatch', label: 'No Prev Batch Residue', checked: checklist.noPreviousBatch },
    { id: 'pvcCodeVerified', label: 'PVC Code Verified', checked: checklist.pvcCodeVerified },
    { id: 'foilCodeVerified', label: 'Foil Code Verified', checked: checklist.foilCodeVerified },
    { id: 'hmiSet', label: 'HMI Parameters Set', checked: checklist.hmiSet }
  ];

  return (
    <group position={position} rotation={rotation}>
      <mesh><planeGeometry args={[1, 1.2]} /><meshStandardMaterial color="#0f172a" transparent opacity={0.95} /></mesh>
      <Text position={[0, 0.5, 0.01]} fontSize={0.05} color="#0ea5e9" fontWeight="bold">GMP CHECKLIST</Text>
      {items.map((item, i) => (
        <group key={item.id} position={[-0.4, 0.3 - i * 0.15, 0.01]} onClick={() => toggleChecklist(item.id as any)}>
          <mesh position={[0, 0, 0]}><planeGeometry args={[0.06, 0.06]} /><meshBasicMaterial color={item.checked ? '#10b981' : '#334155'} /></mesh>
          <Text position={[0.08, 0, 0]} fontSize={0.035} color={item.checked ? 'white' : '#94a3b8'} anchorX="left">{item.label}</Text>
          {item.checked && <Text position={[0, 0, 0.01]} fontSize={0.04} color="white">✓</Text>}
        </group>
      ))}
    </group>
  );
};

export const BlisterFeedback: React.FC = () => {
  const viraMessage = useBlisterStore((state) => state.viraMessage);
  if (!viraMessage) return null;

  return (
    <Billboard position={[0, 2.5, 0]}>
      <mesh><planeGeometry args={[2.5, 0.4]} /><meshStandardMaterial color="#0ea5e9" transparent opacity={0.9} /></mesh>
      <Text fontSize={0.07} color="white" fontWeight="bold" maxWidth={2.4}>{viraMessage}</Text>
    </Billboard>
  );
};

