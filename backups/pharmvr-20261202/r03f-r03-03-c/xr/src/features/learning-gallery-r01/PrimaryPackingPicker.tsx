import {PremiumActionButton} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import type {MachineCommand} from './galleryEquipment';

export const primaryPackingChoices=[
 {action:'primary-choose-blister',kind:'blister',title:'Blister',label:'Film dibentuk jadi kantong. Tablet diisi, lalu ditutup foil.'},
 {action:'primary-choose-strip',kind:'strip',title:'Stripping',label:'Dua foil bertemu pada rol, menyegel tablet, lalu dipotong.'},
] as const;

export function PrimaryPackingPicker({ready,close,select}:{ready:boolean;close:()=>void;select:(action:MachineCommand)=>void}){
 useLobbyDialogFocus(true,'.lgtc-primary-picker');
 return <div className="lgtc-mixing-dock"><section className="lgtc-mixing-panel lgtc-primary-picker" role="dialog"
  aria-modal="true" aria-label="Pilih mesin pengemasan primer" data-lobby-dialog data-presentation-menu>
   <header className="lgtc-mixing-header">
    <div><p>Pengemasan primer</p><h2>Pilih mesin</h2></div>
    <div className="lgtc-mixing-header-actions"><PremiumActionButton aria-label="Tutup pilihan mesin" onAction={close}>×</PremiumActionButton></div>
   </header>
   <div className="lgtc-mixing-choose">
    {primaryPackingChoices.map(entry=><PremiumActionButton key={entry.kind} data-primary-machine={entry.kind}
     disabled={!ready} onAction={()=>select(entry.action)}><strong>{entry.title}</strong><span>{entry.label}</span></PremiumActionButton>)}
   </div>
  </section></div>;
}
