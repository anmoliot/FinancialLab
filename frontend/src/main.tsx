import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Link,NavLink,Route,Routes,useLocation} from 'react-router-dom'
import {QueryClient,QueryClientProvider,useQuery,useQueryClient} from '@tanstack/react-query'
import {Activity,ArrowRight,ChevronDown,ChevronRight,FolderOpen,LayoutDashboard,Menu,Search,Settings,Sun,Moon,X,Command,PanelLeft,Layers3,LogIn} from 'lucide-react'
import {api,Catalog,User,Progress,LabContext} from './data'
import {Brand,ModIcon} from './graphics'
import {Dashboard,ModulePage,ExercisePage,ProgressPage,Portfolio,SettingsPage,Library} from './pages'
import './style.css'

const client=new QueryClient({defaultOptions:{queries:{retry:1,staleTime:30000,refetchOnWindowFocus:false}}})
let initializing:Promise<User>|undefined
function session(){return initializing??=(api<User|null>('/auth/me').then(u=>u||api<User>('/auth/guest','POST')).finally(()=>{initializing=undefined}))}
export function Modal({children,close,label}:{children:React.ReactNode,close:()=>void,label:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal()},[])
 return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}} aria-label={label}><div className="dialog-top"><h2>{label}</h2><button className="icon-button" onClick={close} aria-label="Close dialog"><X size={18}/></button></div>{children}</dialog>
}
function Workspace(){
 const qc=useQueryClient(),loc=useLocation()
 const [mobile,setMobile]=useState(false),[find,setFind]=useState(false),[term,setTerm]=useState(''),[auth,setAuth]=useState<'login'|'register'|null>(null),[dark,setDark]=useState(localStorage.getItem('finlab-theme')==='dark')
 const [message,setMessage]=useState(''),[pending,setPending]=useState(false)
 const u=useQuery({queryKey:['user'],queryFn:session}),c=useQuery({queryKey:['catalog'],queryFn:()=>api<Catalog>('/catalog')}),p=useQuery({queryKey:['progress',u.data?.id],queryFn:()=>api<Progress>('/progress'),enabled:!!u.data})
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('finlab-theme',dark?'dark':'light')},[dark])
 useEffect(()=>{setMobile(false);setFind(false);window.scrollTo(0,0)},[loc.pathname])
 useEffect(()=>{const f=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();setFind(x=>!x)}};window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[])
 const refresh=async()=>{await Promise.all([qc.invalidateQueries({queryKey:['progress']}),qc.invalidateQueries({queryKey:['projects']})])}
 const account=(mode:'login'|'register')=>{setMessage('');setAuth(mode)}
 const changeUser=(user:User)=>{qc.removeQueries({predicate:q=>!['user','catalog'].includes(String(q.queryKey[0]))});qc.setQueryData(['user'],user)}
 if(u.isError||c.isError||p.isError)return <main className="loading"><Brand/><h1>Workspace unavailable</h1><p>{(u.error||c.error||p.error)?.message}</p><button onClick={()=>location.reload()}>Reconnect</button></main>
 if(!u.data||!c.data||!p.data)return <main className="loading"><Brand/><p>Opening your workspace…</p></main>
 const catalog=c.data,user=u.data,progress=p.data
 const links=[{to:'/',label:'Dashboard'},...catalog.modules.map(m=>({to:'/lab/'+m.slug,label:m.title})),{to:'/portfolio',label:'Portfolio'},{to:'/progress',label:'Progress & Performance'},{to:'/settings',label:'Settings'},{to:'/library',label:'Dataset library'}]
 const group=(name:string,items:React.ReactNode)=><div className="nav-group"><div className="nav-caption">{name}</div>{items}</div>
 const link=(path:string,label:string,icon:React.ReactNode)=><NavLink end={path==='/'} className={({isActive})=>'nav-link'+(isActive?' active':'')} key={path} to={path} onClick={()=>setMobile(false)}>{icon}<span>{label}</span></NavLink>
 const title=links.find(l=>l.to===loc.pathname)?.label||(loc.pathname.startsWith('/exercise')?'Practice worksheet':'Workspace')
 return <LabContext.Provider value={{user,catalog,progress,refresh,account}}>
 <a className="skip" href="#main">Skip to workspace</a>{mobile&&<button className="scrim" onClick={()=>setMobile(false)} aria-label="Close navigation"/>}
 <aside className={'side'+(mobile?' open':'')}><Link className="brand" to="/"><Brand/><span>FinResearch <em>Lab</em></span></Link>
 <nav>{group('Workspace',<>{link('/','Dashboard',<LayoutDashboard size={16}/>)}{link('/progress','Progress & Performance',<Activity size={16}/>)}{link('/portfolio','Portfolio',<FolderOpen size={16}/>)}</>)}
 {['Learning modules','Practice labs','Career preparation'].map(cat=><React.Fragment key={cat}>{group(cat,catalog.modules.filter(m=>m.category===cat).map(m=>link('/lab/'+m.slug,m.title,<ModIcon slug={m.slug} size={16}/>)))}</React.Fragment>)}
 {group('Resources',link('/library','Dataset library',<Layers3 size={16}/>))}</nav>
 <div className="side-bottom">{link('/settings','Settings',<Settings size={16}/>)}<button className="profile" onClick={()=>user.guest?account('register'):location.assign('/settings')}><span className="avatar">{user.guest?'GA':user.name.slice(0,2).toUpperCase()}</span><span><strong>{user.name}</strong><small>{user.guest?'Guest workspace':'Personal workspace'}</small></span><ChevronRight size={15}/></button></div></aside>
 <div className="content"><header className="top"><button className="mobile-menu icon-button" onClick={()=>setMobile(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="crumb"><PanelLeft size={16}/><span>Workspace</span><ChevronRight size={13}/><strong>{title}</strong></div><div className="top-tools"><button className="search" onClick={()=>{setTerm('');setFind(true)}}><Search size={15}/><span>Search workspace</span><kbd>Ctrl K</kbd></button><button className="icon-button" onClick={()=>setDark(!dark)} aria-label={dark?'Use light theme':'Use dark theme'}>{dark?<Moon size={17}/>:<Sun size={18}/>}</button></div></header>
 <main id="main" className="main"><Routes><Route path="/" element={<Dashboard/>}/><Route path="/lab/:slug" element={<ModulePage/>}/><Route path="/exercise/:id" element={<ExercisePage key={loc.pathname}/>}/><Route path="/progress" element={<ProgressPage/>}/><Route path="/portfolio" element={<Portfolio/>}/><Route path="/library" element={<Library/>}/><Route path="/settings" element={<SettingsPage logout={async()=>{await api('/auth/logout','POST');changeUser(await api<User>('/auth/guest','POST'))}}/>}/><Route path="*" element={<div className="panel"><h1>Page not found</h1><Link to="/">Return to dashboard</Link></div>}/></Routes></main></div>
 {find&&<Modal label="Search workspace" close={()=>setFind(false)}><input autoFocus placeholder="Find a lab, exercise or page" value={term} onChange={e=>setTerm(e.target.value)}/><div className="search-results">{[...links,...catalog.exercises.map(e=>({to:'/exercise/'+e.id,label:e.title}))].filter(l=>l.label.toLowerCase().includes(term.toLowerCase())).slice(0,20).map(l=><Link key={l.to} to={l.to} onClick={()=>setFind(false)}>{l.label}<ArrowRight size={15}/></Link>)}{![...links.map(l=>l.label),...catalog.exercises.map(e=>e.title)].some(s=>s.toLowerCase().includes(term.toLowerCase()))&&<p>No matches.</p>}</div></Modal>}
 {auth&&<Modal label={auth==='login'?'Sign in':'Create your account'} close={()=>setAuth(null)}><p>{auth==='register'?'Keep this workspace and access your practice history on your next visit.':'Open your saved analyst workspace.'}</p><form className="stack" onSubmit={async e=>{e.preventDefault();setPending(true);setMessage('');try{const data=Object.fromEntries(new FormData(e.currentTarget));const v=await api<User>('/auth/'+auth,'POST',data);changeUser(v);setAuth(null)}catch(e){setMessage(String((e as Error).message))}finally{setPending(false)}}}>{auth==='register'&&<label>Display name<input name="name" required maxLength={80}/></label>}<label>Email<input type="email" name="email" required autoComplete="email"/></label><label>Password<input type="password" minLength={8} maxLength={128} name="password" required autoComplete={auth==='login'?'current-password':'new-password'}/></label>{message&&<p role="alert" className="error">{message}</p>}<button className="primary" disabled={pending}>{auth==='login'?'Sign in':'Create account'}<ArrowRight size={15}/></button><button type="button" className="text-button" onClick={()=>account(auth==='login'?'register':'login')}>{auth==='login'?'Create an account':'Already registered? Sign in'}</button></form></Modal>}
 </LabContext.Provider>
}
createRoot(document.getElementById('root')!).render(<QueryClientProvider client={client}><BrowserRouter><Workspace/></BrowserRouter></QueryClientProvider>)

