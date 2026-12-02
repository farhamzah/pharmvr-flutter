import {createContext,useContext,useState,type ReactNode} from 'react';
import {ProcurementEngine,type State,type Command} from './procurement.js';
export type Zone='inbox'|'suppliers'|'quotes'|'decision'|'delivery'|'ppic'|'learning';
type Model={state:State;zone:Zone|null;error:string;message:string;open:(z:Zone|null)=>void;act:(c:Command)=>void;feed:()=>void};
const Context=createContext<Model|null>(null);
export function PurchasingProvider({engine,onChange,onPanel,children}:{engine:ProcurementEngine;onChange:(s:State)=>void;onPanel:(open:boolean)=>void;children:ReactNode}){
 const [state,setState]=useState(()=>engine.read()),[zone,setZone]=useState<Zone|null>(null),[error,setError]=useState(''),[message,setMessage]=useState('');
 const open=(z:Zone|null)=>{setZone(z);onPanel(z!==null);setError('');setMessage('');};
 const transact=(action:()=>State)=>{try{const next=action();setState(next);onChange(next);setError('');setMessage('Status simulasi diperbarui.');}catch(e){setError(e instanceof Error?e.message:String(e));try{const next=engine.read();setState(next);onChange(next);}catch{}}};
 const act=(c:Command)=>transact(()=>engine.run(c,'pur-'+crypto.randomUUID(),state.version));
 const feed=()=>transact(()=>engine.feed('feed-'+crypto.randomUUID()));
 return <Context.Provider value={{state,zone,error,message,open,act,feed}}>{children}</Context.Provider>;
}
export function usePurchasing(){const c=useContext(Context);if(!c)throw Error('Purchasing host provider missing');return c;}

export type PurchasingModel=Model;
/** Forward an existing model without reading/reinitializing ProcurementEngine. */
export function PurchasingModelBridge({value,children}:{value:PurchasingModel;children:ReactNode}){
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
