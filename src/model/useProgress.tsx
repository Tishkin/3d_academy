import { createContext, useContext, useEffect, useState, type ReactNode, type Dispatch, type SetStateAction } from 'react';
import { course } from '../data/course';
import { metrics, normalize, STORAGE_KEY, type Progress } from './progress';
const Context=createContext<{state:Progress;set:Dispatch<SetStateAction<Progress>>;saved:boolean;message:string;notify:(m:string)=>void;stats:ReturnType<typeof metrics>}|null>(null);
export function ProgressProvider({children}:{children:ReactNode}){
 const [state,set]=useState(()=>{try{return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'),course)}catch{return normalize(null,course)}});
 const [saved,setSaved]=useState(true),[message,notify]=useState('');
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));setSaved(true)}catch{setSaved(false)}},[state]);
 useEffect(()=>{document.documentElement.classList.toggle('dark',state.theme==='dark')},[state.theme]);
 useEffect(()=>{if(message){const t=setTimeout(()=>notify(''),3200);return()=>clearTimeout(t)}},[message]);
 return <Context.Provider value={{state,set,saved,message,notify,stats:metrics(state,course)}}>{children}</Context.Provider>;
}
export function useProgress(){const x=useContext(Context);if(!x)throw new Error('Missing ProgressProvider');return x;}
