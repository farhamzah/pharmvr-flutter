import PremisesModel from './PremisesModel';
import PWGenerator from './PWGenerator';
import type {GalleryMachineControls,GalleryRun} from './galleryEquipment';

type Props={state:GalleryRun;active:boolean;focused:boolean;detail:boolean;onOperate?:GalleryMachineControls};
export default function LabInstrument({state,active,focused,detail,onOperate}:Props){
 if(state.id==='pw-generator')return <PWGenerator state={state} active={active} focused={focused} detail={detail} onOperate={onOperate}/>;
 return <PremisesModel state={state} active={active} focused={focused}/>;
}
