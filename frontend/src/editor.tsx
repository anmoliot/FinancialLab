import {useEffect,useRef} from 'react'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import 'monaco-editor/esm/vs/basic-languages/sql/sql.contribution'
import Worker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
;(globalThis as any).MonacoEnvironment={getWorker:()=>new Worker()}
export default function Editor({value,change}:{value:string,change:(s:string)=>void}){
 const host=useRef<HTMLDivElement>(null)
 useEffect(()=>{const editor=monaco.editor.create(host.current!,{value,language:'sql',ariaLabel:'SQL query',automaticLayout:true,minimap:{enabled:false},scrollBeyondLastLine:false,fontSize:13});const subscription=editor.onDidChangeModelContent(()=>change(editor.getValue()));return()=>{subscription.dispose();const model=editor.getModel();editor.dispose();model?.dispose()}},[])
 return <div ref={host} style={{height:220,margin:'14px 0',border:'1px solid var(--line)'}}/>
}
