import {useRef} from 'react';
import type {Group} from 'three';
import {useMachineSound} from './useMachineSound';
import type {MachineState} from './machineAudio';

export function ProcessSound({id, read}: {id: string; read: () => MachineState}) {
  const emitter = useRef<Group>(null);
  useMachineSound(id, read, emitter);
  return <group ref={emitter} />;
}
