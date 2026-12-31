import {useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import {api,useLab} from './data'
export function Evidence({id}:{id:string}){const {user}=useLab(),q=useQuery({queryKey:['evidence',user.id,id],queryFn:()=>api<{id:string,name:string}[]>('/projects/'+id+'/files')}),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
 return <details><summary>Supporting files</summary>{q.data?.map(f=><a className="list-line" key={f.id} href={'/api/projects/'+id+'/files/'+f.id}>{f.name}</a>)}<form className="stack" onSubmit={async e=>{e.preventDefault();setBusy(true);const form=e.currentTarget;try{await api('/projects/'+id+'/files','POST',new FormData(form));await q.refetch();form.reset();setErr('')}catch(x){setErr((x as Error).message)}finally{setBusy(false)}}}><label>Screenshot or CSV (up to 2 MB)<input name="file" required type="file" accept=".png,.jpg,.jpeg,.csv"/></label><button className="secondary" disabled={busy}>Attach file</button></form>{err&&<p role="alert">{err}</p>}</details>}

