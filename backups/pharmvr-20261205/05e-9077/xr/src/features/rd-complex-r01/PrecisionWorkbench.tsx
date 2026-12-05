import {requestLearningEntry,useEntryActivity,entryPanel} from '../rd-universal-entry/route';
import {DevelopmentGuide} from '../development-05e/DevelopmentGuide';
import {useState,useRef} from 'react';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {useAppStore} from '../../stores/useAppStore';
import {getPilotMode,usePilotMode} from '../particle-b02/pilotStations';
import {LabControls,button,read,type Control,type TestingPanelConfig} from '../analytical-c/LabControls';
import {learningPanel} from '../rd-tablet-entry/PressEntry';
import {rdCanInput,useRd} from './store';
import {holder,precisionRange,pretty,rounded,precisionMaximum,precisionSources,precisionHistory,recordPrecision,precisionTrainingSource,
  type PrecisionSource,type PrecisionMode,type PrecisionContext} from './precision04e';

const worldNode='E.precision';
const title='Neraca Presisi Preparasi';
const ready=Number.isFinite(holder)&&precisionRange!==null;
type Attempt={id:string;context:PrecisionContext;source:PrecisionSource};
type Command='vessel'|'tare'|'fill'|'record'|'lift'|'zero'|'restart';
const labels:Record<Command,string>={
  vessel:'Pasang wadah',tare:'TARA · Wadah kosong',fill:'Tuang bagian sampel',
  record:'Catat pembacaan',lift:'Angkat wadah',zero:'ZERO · Pan kosong',restart:'Mulai pembacaan baru',
};
const guides:Record<Command,{where:string;how:string;why:string;outcome:string}>={
  vessel:{where:'Pan neraca.',how:'Pilih Pasang wadah pada alat atau panel.',why:'Massa wadah perlu diketahui sebelum menimbang porsi.',outcome:'Display menunjukkan massa wadah kosong.'},
  tare:{where:'Tombol tara neraca.',how:'Tara setelah wadah kosong ditempatkan.',why:'Tara memisahkan massa wadah dari massa bahan.',outcome:'Pembacaan bersih menjadi nol.'},
  fill:{where:'Wadah di atas pan.',how:'Periksa massa kotor dan sumber. Tuang bagian sampel setelah angka berada dalam batas.',why:'Massa yang diambil harus sesuai kapasitas dan persediaan.',outcome:'Display menunjukkan massa bersih.'},
  record:{where:'Pembacaan pada display.',how:'Cocokkan massa kotor, tara, dan massa bersih sebelum mencatat.',why:'Catatan pengamatan mengikuti identitas lot.',outcome:'Histori bertambah satu catatan lokal.'},
  lift:{where:'Wadah di pan.',how:'Angkat wadah setelah pembacaan dicatat.',why:'Pan harus kosong sebelum mengembalikan titik nol.',outcome:'Display memperlihatkan offset saat wadah terangkat.'},
  zero:{where:'Tombol nol dengan pan kosong.',how:'Nolkan pan dan siapkan pengamatan berikutnya.',why:'Pengamatan berikutnya memerlukan titik nol pan yang bersih.',outcome:'Display kosong menunjukkan nol.'},
  restart:{where:'Panel neraca.',how:'Mulai pembacaan baru setelah hasil sebelumnya disimpan.',why:'Identitas baru menjaga histori pembacaan sebelumnya.',outcome:'Neraca siap untuk pengamatan baru.'},
};

export function PrecisionWorkbench(){
  const [mode,setMode]=useState<PrecisionMode>('Training');
  const [attempt,setAttempt]=useState<Attempt|null>(null),[selectLot,setSelectLot]=useState(false);
  const [bowl,setBowl]=useState(false),[filled,setFilled]=useState(false),[offset,setOffset]=useState(0);
  const [gross,setGross]=useState(''),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false),[message,notify]=useState('');
  const open=useRd(s=>s.panel==='precision-balance'),paused=useRd(s=>s.paused||s.hudOpen);
  const spatial=useAppStore(s=>s.platform==='cardboard'||s.isVRActive),globalMode=usePilotMode();
  const devices=useRequiredSceneDevices(),panel=useRef<HTMLElement>(null);
  const active=()=>{
    const q=useRd.getState();
    return rdCanInput()&&q.releaseLearning===true&&q.area==='pilot'&&q.panel==='precision-balance'&&!q.hudOpen&&getPilotMode()!=='Assessment';
  };
  const close=()=>useRd.getState().open(null);
  const back=()=>{if(active()&&!busy)useRd.getState().open(entryPanel('precision'));};
  const begin=(context:PrecisionContext,source:PrecisionSource)=>{
    if(!active()||busy||!precisionRange)return;
    setAttempt({id:crypto.randomUUID(),context,source});
    setBowl(false);setFilled(false);setOffset(0);setSaved(false);setSelectLot(false);notify('');
    setGross(String(rounded((precisionRange.min+precisionMaximum(source))/2)));
  };
  const openWorkbench=(requested:PrecisionMode)=>{
    const s=useRd.getState();
    if(!ready||getPilotMode()==='Assessment'||!rdCanInput()||!s.releaseLearning||s.area!=='pilot'||s.panel||s.paused||s.hudOpen)return false;
    setMode(requested);setAttempt(null);setSelectLot(false);setBowl(false);setFilled(false);setOffset(0);notify('');
    s.open('precision-balance');
    return useRd.getState().panel==='precision-balance';
  };
  useEntryActivity('pilot',(key,requested)=>key==='precision'&&requested!=='Explorer'&&openWorkbench(requested),['precision']);

  const value=Number(gross.replace(',','.'));
  const valid=!!attempt&&!!precisionRange&&Number.isFinite(value)&&rounded(value)===value&&value>=precisionRange.min&&value<=precisionMaximum(attempt.source);
  const reading=rounded((filled?value:bowl?holder:0)-offset);
  const readoutMode=offset===0?'GROSS':'NET';
  const loadStatus=filled?'Sampel di pan':bowl?'Wadah kosong di pan':'Pan kosong';
  const step:Command=filled?(saved?'lift':'record'):bowl?(offset===holder?'fill':'tare'):offset?'zero':saved?'restart':'vessel';
  const disabled=(command:Command)=>busy||paused||(command==='vessel'?bowl||offset!==0||saved:
    command==='tare'?!bowl||filled||offset===holder:command==='fill'?!bowl||offset!==holder||filled||!valid:
    command==='record'?!filled||saved:command==='lift'?!bowl:command==='zero'?bowl||!offset:!saved||bowl||offset!==0);
  const perform=async(command:Command)=>{
    if(!active()||!attempt||disabled(command))return;
    notify('');
    if(command==='vessel')setBowl(true);
    else if(command==='tare')setOffset(holder);
    else if(command==='fill')setFilled(true);
    else if(command==='lift'){setBowl(false);setFilled(false);}
    else if(command==='zero')setOffset(0);
    else if(command==='restart')begin(attempt.context,attempt.source);
    else {
      setBusy(true);
      try{await recordPrecision(attempt.context,mode,attempt.id,attempt.source,value);setSaved(true);}
      catch(error){notify(error instanceof Error?error.message:String(error));}
      finally{setBusy(false);}
    }
  };

  const using=open&&!!attempt&&globalMode!=='Assessment';
  const panCommand=step==='vessel'||step==='fill'||step==='lift'?step:null;
  const targetAllowed=()=>{
    if(using)return !!panCommand&&active()&&!disabled(panCommand);
    const q=useRd.getState();
    return ready&&rdCanInput()&&q.area==='pilot'&&!q.panel&&!q.hudOpen&&getPilotMode()!=='Assessment';
  };
  const pick=()=>{
    if(using){if(panCommand)void perform(panCommand);}
    else if(!requestLearningEntry('pilot','precision'))openWorkbench(getPilotMode()==='Practice'?'Practice':'Training');
  };
  let sources:PrecisionSource[]=[];
  let failure='';
  if(open&&selectLot){
    try{sources=precisionSources(mode);}
    catch(error){failure=error instanceof Error?error.message:String(error);}
  }

  const controls:Control[]=[];
  let testing:TestingPanelConfig|undefined;
  if(using&&attempt){
    const show=mode==='Training'?[step]:Object.keys(labels) as Command[];
    controls.push(read('Identitas sumber',attempt.source.id+' · '+attempt.source.condition));
    controls.push(read('Monitor instrumen',readoutMode+' · '+pretty(reading)+' · '+loadStatus));
    controls.push(read('Massa wadah',pretty(holder)));
    if(!filled&&precisionRange){
      controls.push({type:'text',id:'gross',label:'Setelan massa kotor simulasi (g)',value:gross,change:setGross,
        hint:pretty(precisionRange.min)+' – '+pretty(precisionMaximum(attempt.source))});
    }
    if(filled)controls.push(read('Kotor · tara · bersih',pretty(value)+' · '+pretty(offset)+' · '+pretty(reading)));
    for(const command of show)controls.push(button(labels[command],()=>void perform(command),disabled(command),command===step,command));
    try{
      const previous=precisionHistory(attempt.context,mode);
      if(previous.length)controls.push(read('Pembacaan terakhir · '+previous.length+' catatan',
        previous.at(-1)!.source.id+' · massa bersih '+pretty(previous.at(-1)!.net)));
    }catch(error){failure=error instanceof Error?error.message:String(error);}
    const title=labels[step];
    testing={entry:'precision',worldNode,mode,context:attempt.context,kind:'electronic',displayFirst:true,step:{id:step,title,...guides[step]},
      status:saved?'Pembacaan dicatat':loadStatus,primary:step,back,
      sourceAuthority:attempt.context==='integrated'?'observasi-lokal-lot':'latihan-lokal',
      blocker:step==='fill'&&!valid?'Setelan di luar rentang. Periksa batas alat dan sisa sumber.':null,
      help:guides[step].how+' '+guides[step].why};
    controls.push(read('Batas penggunaan',attempt.context==='integrated'
      ?'Catatan pengamatan lokal. Sisa lot dan jurnal proses tidak berubah.'
      :'Catatan perangkat dari serbuk sintetis. Riwayat latihan tersimpan terpisah dari aktivitas terintegrasi.'));
  }
  return <>
    <group name={worldNode}>
      <Target id="r02-precision-pan" label={using&&panCommand?labels[panCommand]:title} ui={using} canActivate={targetAllowed} onSelect={pick}>
        <mesh name="Part.pan" position={[-7.13,1.066,-20.15]}><cylinderGeometry args={[.139,.129,.026,28]}/><meshStandardMaterial color="#a7b3b1" metalness={.70} roughness={.26}/></mesh>
        <group name="Part.display"><CanvasSign text={ready?pretty(reading):'—'} sub={readoutMode} width={.142} height={.054} position={[-7.13,.992,-19.940]} bg="#263f3f" fg="#e4efda"/></group>
        {bowl&&using&&<group name="R02.precision.vessel" position={[-7.13,1.101,-20.15]}>
          <mesh><cylinderGeometry args={[.109,.076,.055,20,1,true]}/><meshStandardMaterial color="#e9e1cd" side={2}/></mesh>
          <mesh position={[0,-.026,0]}><cylinderGeometry args={[.078,.075,.004,20]}/><meshStandardMaterial color="#d7ccb0"/></mesh>
          {filled&&<mesh name="R02.precision.sample" position={[0,.002,0]} scale={[.080,.021+(.024*(value-holder)/(precisionRange!.max-holder)),.078]}><sphereGeometry args={[1,15,8]}/><meshStandardMaterial color="#c9b99f" roughness={.85}/></mesh>}
        </group>}
      </Target>
      {(['zero','tare'] as const).map((key,i)=><Target key={key} id={'r02-precision-key-'+key} label={labels[key]} ui={using}
        canActivate={()=>using?active()&&!disabled(key):targetAllowed()} onSelect={()=>{if(using)void perform(key);else pick();}}>
        <CanvasSign text={key==='zero'?'ZERO':'TARA'} width={.056} height={.035} position={[-7.13+(i===0?-.11:.11),.987,-19.937]}
          bg={using&&!disabled(key)?'#2e6668':'#34464b'} fg="#f2f6ea"/>
      </Target>)}
    </group>
    {open&&!paused&&globalMode!=='Assessment'&&!attempt&&<DevelopmentGuide area="pilot" entry="precision" owner="precision-balance" training={mode==='Training'&&!selectLot} spatial={spatial} room={close}>{demo=>learningPanel({
      step:selectLot?'precision-sources':'precision-context',title:selectLot?'Pilih lot atau alikuot Pilot':title,
      text:selectLot?(failure||(!sources.length?'Belum ada sumber Pilot yang sesuai dengan mode, kondisi bahan, dan rentang neraca.':'Cocokkan ID, kondisi, dan sisa bahan. Pembacaan tidak memindahkan bahan.')):
        'Pilih serbuk sintetis yang tersedia untuk latihan, atau gunakan sumber yang sudah tercatat di jurnal Pilot.',
      actions:selectLot?[
        ...sources.map((source,index)=>({id:'lot-'+index,label:source.id,description:source.condition+' · sisa '+pretty(source.available),run:()=>begin('integrated',source)})),
        {id:'back',label:'Kembali ke konteks',run:()=>setSelectLot(false)},{id:'room',label:'Kembali ke ruangan',run:close},
      ]:[
        ...demo,{id:'standalone',label:'Latihan Satu Alat',run:()=>begin('standalone',precisionTrainingSource)},
        {id:'integrated',label:'Proses Terintegrasi',run:()=>{if(active())setSelectLot(true);}},
        {id:'back',label:'Kembali ke alat',run:back},{id:'room',label:'Kembali ke ruangan',run:close},
      ],spatial,devices,panel,back,close,id:'precision-04e',worldNode,brandLine:'PharmVR · Pilot 04',tool:title,
    })}</DevelopmentGuide>}
    {testing&&!paused&&<LabControls facility="Pilot 04" title={title} controls={controls} message={message||failure}
      close={close} spatial={spatial} section="precision-04e" testing={testing}/>}
  </>;
}
