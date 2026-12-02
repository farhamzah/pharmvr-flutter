import {useCallback} from 'react';
import {signalTablettingSound,type TablettingAudioEvent} from './audioContract';
/** Called only by existing controls; the scene owns all audio resources. */
export function useTabletPressSound(){return useCallback((event:TablettingAudioEvent='HMI_START')=>signalTablettingSound(event),[]);}
