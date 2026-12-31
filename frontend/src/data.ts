import {createContext,useContext} from 'react'
export type User={id:string,name:string,email:string|null,guest:boolean}
export type Module={slug:string,title:string,description:string,category:string}
export type QuestionField={key:string,label:string,type:string,options?:string[],unit?:string}
export type Exercise={id:string,title:string,description:string,difficulty:string,slug:string,topic:string,question_data:{fields:QuestionField[],hint:string,minutes:number,dataset:string|null}}
export type Dataset={title:string,rows:number,units:string,assumptions:string,nulls:string,columns:Record<string,string>,modules:string[]}
export type Catalog={modules:Module[],exercises:Exercise[],datasets:Record<string,Dataset>}
export type Attempt={id:string,title:string,exercise:string,slug:string,score:number,at:string}
export type Progress={completed:number,total:number,passed:string[],attempts:number,accuracy:number|null,seconds:number,projects:number,history:Attempt[],topics:{title:string,score:number,slug:string,count:number}[],tracks:Record<string,number>}
export type Result={id:string,score:number,checks:{label:string,correct:boolean,expected:string|number,unit:string}[],explanation:string}
export type ProjectData={title:string,description:string,category:string,skills:string,dataset:string,sections:Record<string,string>,status:string,attempt_id?:string}
export type Project={id:string,title:string,data:ProjectData,status:string,date:string,score:number|null,feedback:string}
export async function api<T>(path:string, method='GET',body?:unknown):Promise<T>{
 const r=await fetch('/api'+path,{method,credentials:'same-origin',headers:body instanceof FormData?{}:{'Content-Type':'application/json'},body:body instanceof FormData?body:body===undefined?undefined:JSON.stringify(body)})
 if(!r.ok){const error=await r.json().catch(()=>({}));throw new Error(typeof error.detail==='string'?error.detail:Array.isArray(error.detail)?error.detail.map((v:{msg:string})=>v.msg).join('. '):'The request failed. Please retry.')}
 return r.json()
}
export const LabContext=createContext<{user:User,catalog:Catalog,progress:Progress,refresh:()=>Promise<void>,account:(mode:'login'|'register')=>void}>(null!)
export const useLab=()=>useContext(LabContext)
export const blanks=(x:string)=>x.replaceAll('_',' ')
export const shortDate=(x:string)=>new Date(x.endsWith('Z')?x:x+'Z').toLocaleDateString(undefined,{month:'short',day:'numeric'})

