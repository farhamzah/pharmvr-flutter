import {createContext,useContext,useState,type ReactNode} from 'react';
import {EngineeringEngine,type State,type Action,type ExternalEvent} from './engineering.js';
import type {EngineeringZone} from './roomContract.js';

type Model={state:State;zone:EngineeringZone|null;error:string;message:string;open:(zone:EngineeringZone|null)=>void;act:(action:Action)=>void;feed:(event:ExternalEvent)=>void};
const Context=createContext<Model|null>(null);
export function EngineeringProvider({engine,onChange,onPanel,canInteract=()=>true,children}:{engine:EngineeringEngine;onChange:(s:State)=>void;onPanel:(open:boolean)=>void;canInteract?:()=>boolean;children:ReactNode}){
 const [state,setState]=useState(()=>engine.read()),[zone,setZone]=useState<EngineeringZone|null>(null),[error,setError]=useState(''),[message,setMessage]=useState('');
 const open=(z:EngineeringZone|null)=>{if(z!==null&&!canInteract())return;setZone(z);onPanel(z!==null);setError('');setMessage('');};
 const transact=(fn:()=>State)=>{try{const next=fn();setState(next);onChange(next);setError('');setMessage(next.events[next.events.length-1]?.detail??'Status latihan diperbarui.');}catch(e){setError(e instanceof Error?e.message:String(e));setMessage('');try{const next=engine.read();setState(next);onChange(next);}catch{}}};
 const act=(action:Action)=>{if(canInteract())transact(()=>{const latest=engine.read();return engine.run({action,idempotencyKey:'eng-'+crypto.randomUUID(),expectedVersion:latest.version,context:latest.context});});};
 const feed=(event:ExternalEvent)=>{if(canInteract())transact(()=>{const latest=engine.read();return engine.feed({event,idempotencyKey:'demo-'+crypto.randomUUID(),expectedVersion:latest.version,context:latest.context});});};
 return <Context.Provider value={{state,zone,error,message,open,act,feed}}>{children}</Context.Provider>;
}
export function useEngineering(){const value=useContext(Context);if(!value)throw Error('Engineering provider missing');return value;}
/** Explicit value forwarding across the host Html root, without creating a second state owner. */
export function EngineeringModelBridge({value,children}:{value:Model;children:ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>;}
