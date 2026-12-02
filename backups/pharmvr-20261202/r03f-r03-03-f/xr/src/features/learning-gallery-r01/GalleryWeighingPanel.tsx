import {createPortal} from 'react-dom';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {balanceKinds,balanceMaterial,balanceProfiles,balanceReading,balanceReceiptFields,balanceStability,formatBalanceMass,isBalanceKind,type BalanceKind,type BalanceReceipt} from '../../components/weighing/balancePractice';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import type {GalleryRun,MachineCommand} from './galleryEquipment';
import {galleryStatus} from './galleryEquipment';

function WeighingLabel({kind,receipt}:{kind:BalanceKind;receipt:BalanceReceipt}){
 return <>
  <header className="lgtc-weighing-label-heading">
   <p>Label latihan #{receipt.serial} · {balanceProfiles[kind].name}</p>
   <h3>{balanceMaterial.name}</h3>
  </header>
  <dl>{balanceReceiptFields(kind,receipt).map(({label,value})=>
   <div key={label} className={label==='Berat bersih'?'lgtc-weighing-net':undefined}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
 </>;
}

export function GalleryWeighingPanel({run,actions,choose,setInitials,close,pause,canPause,ready}:{
 run:GalleryRun;actions:SpatialAction[];choose:(action:MachineCommand)=>void;setInitials:(value:string)=>void;close:()=>void;pause:()=>void;canPause:boolean;ready:boolean;
}){
 useLobbyDialogFocus(true,'.lgtc-weighing-dock [role="dialog"]');
 const kind=isBalanceKind(run.device)?run.device:undefined;
 const balance=kind?run.balances?.[kind]:undefined;
 const controls=actions.filter(action=>action.id!=='balance-overview'&&action.id!=='reset-balance');
 return <div className="lgtc-weighing-dock">
  <section className="lgtc-weighing-panel" role="dialog" aria-modal="true" aria-label="Praktik Penimbangan" data-lobby-dialog data-presentation-menu>
   <header className="lgtc-weighing-header">
    <div className="lgtc-weighing-heading">
     <h2>Praktik Penimbangan</h2>
     {kind&&balance&&<span className="lgtc-weighing-header-reading" aria-hidden="true">
      {balance.powered?formatBalanceMass(kind,balanceReading(balance,kind))+' · ':''}{balanceStability(balance)}
     </span>}
    </div>
    <div>
     {canPause&&<button onClick={pause}>Jeda</button>}
     <button onClick={close} aria-label="Keluar fokus" title="Keluar fokus">×</button>
    </div>
   </header>
   <div className="lgtc-weighing-modes" aria-label="Pilih timbangan">
    {balanceKinds.map(device=><button key={device} aria-pressed={kind===device} disabled={!ready} onClick={()=>choose(device==='precision'?'focus-precision':'focus-analytical')}>
     <strong>{balanceProfiles[device].name}</strong>
     <span>{balanceProfiles[device].decimals} desimal · {balanceProfiles[device].readability}</span>
    </button>)}
   </div>
   {kind&&balance?<>
    <div className="lgtc-weighing-meters">
     <div className="lgtc-weighing-reading" data-stability={balanceStability(balance)}>
      <span>{balance.tare?'Berat bersih':'Pembacaan timbangan'}</span>
      <strong>{balance.powered?formatBalanceMass(kind,balanceReading(balance,kind)):'—'}</strong>
     </div>
     <div><span>Target latihan</span><strong>{formatBalanceMass(kind,balanceProfiles[kind].target)}</strong></div>
    </div>
    <div className="lgtc-weighing-material"><strong>{balanceMaterial.name}</strong><span>{balanceMaterial.code} · Lot {balanceMaterial.lot}</span></div>
    {kind==='analytical'&&<p className="lgtc-weighing-sides"><span><b>Kaca kiri</b> untuk wadah</span><span><b>Kaca kanan</b> untuk bahan</span></p>}
    <p className="lgtc-weighing-status" role="status" aria-atomic="true"><b>{balanceStability(balance)}</b> <span>{galleryStatus(run)}</span></p>
    <label className="lgtc-weighing-initials">Paraf penimbang
     <input value={balance.initials??''} onChange={e=>setInitials(e.target.value)} maxLength={8} autoComplete="off" placeholder="Mis. RD"/>
    </label>
    <div className="lgtc-weighing-actions" aria-label="Kontrol timbangan">
     {controls.map(action=><button key={action.id} disabled={action.disabled} data-balance-control={action.id} onClick={action.run}>{action.label}</button>)}
    </div>
    {balance.receipt&&<>
     <section className="lgtc-weighing-receipt" aria-label="Label penimbangan tercetak" aria-live="polite">
      <WeighingLabel kind={kind} receipt={balance.receipt}/>
      <button onClick={()=>window.print()}>Cetak atau simpan PDF</button>
     </section>
     {createPortal(<article className="lgtc-weighing-print"><WeighingLabel kind={kind} receipt={balance.receipt}/></article>,document.body)}
    </>}
    <div className="lgtc-weighing-foot">
     <button onClick={()=>choose('balance-overview')}>Lihat kedua alat</button>
     <button onClick={()=>choose('reset-balance')}>Ulangi latihan</button>
    </div>
   </>:<p className="lgtc-weighing-choice">{ready?
    <>Pilih alat di meja atau dari panel. Contoh bahan yang sama terbaca <b>{formatBalanceMass('precision',2507)}</b> pada timbangan presisi dan <b>{formatBalanceMass('analytical',2507)}</b> pada timbangan analitik.</>:
    'Menyiapkan meja dan alat penimbangan…'}</p>}
  </section>
 </div>;
}
