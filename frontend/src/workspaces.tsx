import {useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {useQuery} from '@tanstack/react-query'
import {api,Exercise,Result,useLab} from './data'
import {Section,Table,DatasetView} from './pages'
import {Calculator,Workbook,Analytics,Peers} from './tools'
import {SQL,Interviews} from './career'
import {Cases,BI} from './assignments'

function ReportLink({type,label}:{type:string,label:string}){
 return <Link className="secondary" to={'/portfolio?new='+encodeURIComponent(type)}>{label} →</Link>
}
function Worksheet({exercise:e}:{exercise:Exercise}){
 const {refresh}=useLab()
 const [answer,setAnswer]=useState<Record<string,string>>({})
 const [result,setResult]=useState<Result|null>(null)
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[saved,setSaved]=useState(false)
 const key=useRef(crypto.randomUUID()),started=useRef(Date.now())
 return <div className="lab-question"><h3>{e.title}</h3><p>{e.description}</p>
 <form onSubmit={async event=>{
 event.preventDefault();setBusy(true);setError('')
 try{setResult(await api<Result>('/exercises/'+e.id+'/attempt','POST',{answer,seconds:Math.min(14400,Math.floor((Date.now()-started.current)/1000)),request_key:key.current}));await refresh()}
 catch(err){setError((err as Error).message)}finally{setBusy(false)}
 }}>
 <div className="input-grid">{e.question_data.fields.map(field=><label key={field.key}>{field.label} {field.unit}
 {field.options?<select required disabled={!!result} value={answer[field.key]||''} onChange={ev=>setAnswer({...answer,[field.key]:ev.target.value})}><option value="">Choose account or classification</option>{field.options.map(o=><option key={o}>{o}</option>)}</select>:
 <input required disabled={!!result} inputMode="decimal" value={answer[field.key]||''} onChange={ev=>setAnswer({...answer,[field.key]:ev.target.value})}/>}</label>)}</div>
 <div className="actions"><button className="primary" disabled={busy||!!result}>{busy?'Checking…':'Check and record attempt'}</button><button className="secondary" type="button" onClick={()=>{setAnswer({});setResult(null);setSaved(false);setError('');key.current=crypto.randomUUID();started.current=Date.now()}}>Start again</button></div>
 </form>
 {error&&<p role="alert">{error}</p>}
 {result&&<div className="lab-feedback" aria-live="polite"><h3>Score {result.score}%</h3><Table rows={result.checks.map(c=>({field:c.label,result:c.correct?'Correct':'Review',expected:c.expected,unit:c.unit}))}/><p>{result.explanation}</p><button className="secondary" disabled={busy||saved} onClick={async()=>{setBusy(true);try{await api('/projects','POST',{title:e.title,category:e.slug,skills:e.topic,dataset:e.question_data.dataset||'',attempt_id:result.id,sections:{Analysis:result.explanation},status:'Draft'});setSaved(true);await refresh()}catch(err){setError((err as Error).message)}finally{setBusy(false)}}}>{saved?'Saved to portfolio':'Save graded work'}</button></div>}
 <details><summary>Formula and hint</summary><p>{e.question_data.hint}</p></details></div>
}
function PracticeQueue({slug}:{slug:string}){
 const {catalog,progress}=useLab()
 const list=catalog.exercises.filter(e=>e.slug===slug)
 return <details className="panel"><summary>Exercise library · {list.filter(e=>progress.passed.includes(e.id)).length}/{list.length} completed</summary>{list.map(e=><Link className="list-line" key={e.id} to={'/exercise/'+e.id}><span>{e.title}</span><small>{progress.passed.includes(e.id)?'Completed':e.difficulty} →</small></Link>)}</details>
}
export function AccountingDesk(){
 const {catalog}=useLab(),[stage,setStage]=useState('Journal entries'),[selected,setSelected]=useState('')
 const list=catalog.exercises.filter(e=>e.slug==='accounting'&&e.topic===stage)
 const current=list.find(e=>e.id===selected)||list[0]
 return <><div className="lab-tabs" role="group" aria-label="Accounting workflow">{['Journal entries','Trial balance','Linked statements','Depreciation'].map(s=><button className={s===stage?'selected':''} key={s} onClick={()=>{setStage(s);setSelected('')}}>{s}</button>)}</div><div className="desk-grid"><section className="panel"><Section title="ABC Technologies · April close"/><p>Post the 15 business transactions, review the trial balance, then prepare the linked statements. Amounts are in INR and opening balances are zero.</p><label>Transaction or assignment<select value={current?.id||''} onChange={e=>setSelected(e.target.value)}>{list.map((e,i)=><option key={e.id} value={e.id}>{i+1}. {e.title}</option>)}</select></label>{current&&<Worksheet key={current.id} exercise={current}/>}</section><aside className="panel"><Section title="Accounting controls"/><dl className="control-list"><dt>Journal</dt><dd>Every transaction needs equal debits and credits.</dd><dt>Trial balance</dt><dd>Use each account's net closing balance.</dd><dt>Balance sheet</dt><dd>Assets = liabilities + equity.</dd><dt>Cash flow</dt><dd>Operating + investing + financing = change in cash.</dd></dl><details><summary>Open source ledger</summary><DatasetView name="accounting_transactions"/></details></aside></div></>
}
export function MarketsDesk(){
 const {catalog}=useLab(),[selected,setSelected]=useState('')
 const list=catalog.exercises.filter(e=>e.slug==='markets'),current=list.find(e=>e.id===selected)||list[0]
 return <div className="desk-grid"><section className="panel"><Section title="Instruments and corporate actions"/><label>Market problem<select value={current?.id||''} onChange={e=>setSelected(e.target.value)}>{list.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label>{current&&<Worksheet key={current.id} exercise={current}/>}</section><aside className="panel"><Section title="Market conventions"/><p>Work through equity market capitalisation, bond discounting, an IPO and a two-for-one split using fictional Indian-market scenarios.</p><Table rows={[{instrument:'Equity',unit:'INR per share'},{instrument:'Bond',unit:'Annual coupon and yield'},{instrument:'IPO',unit:'New shares versus promoter sale'}]}/><details><summary>Explore daily stock prices</summary><DatasetView name="stock_prices"/></details></aside></div>
}
export function ResearchDesk(){
 const [company,setCompany]=useState('ABC Technologies')
 const q=useQuery({queryKey:['research-financials'],queryFn:()=>api<{rows:Record<string,string>[]}>('/datasets/company_financials')})
 const panel=q.data?.rows.filter(r=>r.company_name===company)||[]
 return <><section className="panel"><Section title="Company research desk" action={<ReportLink type="Equity research" label="Write investment thesis"/>}/><label>Research company<select value={company} onChange={e=>setCompany(e.target.value)}>{['ABC Technologies','Meridian Retail','Kaveri Systems'].map(c=><option key={c}>{c}</option>)}</select></label><p>Review the five-year financial record and peer positioning. Use evidence from these exhibits to develop your business overview, bull and bear cases, risks and investment thesis.</p>{q.error&&<p role="alert">{q.error.message}</p>}<Table rows={panel.map(r=>({year:r.financial_year,revenue_crore:Number(r.revenue),net_income_crore:Number(r.net_income),operating_cash_flow_crore:Number(r.operating_cash_flow),debt_crore:Number(r.debt)}))}/></section><div className="split"><section className="panel"><Section title="Competitive landscape"/><DatasetView name="competitor_data"/></section><section className="panel"><Section title="Research checklist"/><ul className="research-list"><li>Reconcile profit growth with cash conversion.</li><li>Assess leverage and the funding of expansion.</li><li>Separate observed facts from assumptions.</li><li>State evidence that would invalidate the thesis.</li></ul><ReportLink type="Equity research" label="Create company report"/></section></div><PracticeQueue slug="fundamental"/></>
}
export function EconomicsDesk(){
 const {catalog}=useLab(),e=catalog.exercises.find(e=>e.slug==='economics')
 return <div className="desk-grid"><section className="panel"><Section title="Statistics workbench"/>{e&&<Worksheet key={e.id} exercise={e}/>}</section><section className="panel"><Section title="Survey observations"/><p>Inspect the synthetic consumer survey to evaluate sampling assumptions, spend distributions and customer segments.</p><DatasetView name="market_research"/></section></div>
}
export function LabWorkspace({slug}:{slug:string}){
 switch(slug){
 case 'accounting':return <AccountingDesk/>
 case 'markets':return <MarketsDesk/>
 case 'statements':return <><Peers/><div className="panel"><ReportLink type="Financial statement analysis" label="Prepare three-company comparison"/></div><PracticeQueue slug={slug}/><details className="panel"><summary>Source financial statements</summary><DatasetView name="company_financials"/></details></>
 case 'fundamental':return <ResearchDesk/>
 case 'valuation':return <><Calculator slug="valuation"/><section className="panel"><Section title="Valuation memo"/><ReportLink type="DCF valuation" label="Document assumptions and conclusion"/></section><details className="panel"><summary>Historical valuation data</summary><DatasetView name="dcf_company"/></details></>
 case 'excel':return <><Workbook/><details className="panel"><summary>Workbook source financials</summary><DatasetView name="company_financials"/></details></>
 case 'sql':return <div className="sql-desk"><SQL/><aside className="panel"><Section title="Table explorer"/><DatasetView name="transactions"/></aside></div>
 case 'python':return <><Analytics/><details className="panel" open><summary>Daily price series</summary><DatasetView name="stock_prices"/></details></>
 case 'power-bi':return <><BI/><section className="panel"><Section title="Dashboard source data"/><DatasetView name="company_financials"/></section></>
 case 'economics':return <EconomicsDesk/>
 case 'research':return <><Calculator slug="research"/><section className="panel"><Section title="Industry research deliverable" action={<ReportLink type="Industry research" label="Write market-entry report"/>}/><DatasetView name="competitor_data"/></section><PracticeQueue slug={slug}/><details className="panel"><summary>Survey sample and data dictionary</summary><DatasetView name="market_research"/></details></>
 case 'cases':return <Cases/>
 case 'interviews':return <Interviews/>
 default:return <p>Select a lab from the sidebar.</p>
 }
}

