import { useMemo } from 'react';
import prototype from './SweetyStorePrototype.html?raw';
export default function SweetyStore() {
 const srcDoc=useMemo(()=>prototype.replace('__VITE_SUPABASE_URL__',import.meta.env.VITE_SUPABASE_URL||'').replace('__VITE_SUPABASE_ANON_KEY__',import.meta.env.VITE_SUPABASE_ANON_KEY||''),[]);
 return <iframe title="Sweety Store" srcDoc={srcDoc} style={{display:'block',width:'100%',minHeight:'100vh',height:'100dvh',border:0,background:'#fbfaf7'}}/>;
}