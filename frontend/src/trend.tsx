import {ResponsiveContainer,LineChart,Line,CartesianGrid,Tooltip,XAxis,YAxis,Legend} from 'recharts'
export default function Trend({data,metric}:{data:{company:string,year:string,ratios:Record<string,number>}[],metric:string}){
 const firms=[...new Set(data.map(r=>r.company))]
 const series=[...new Set(data.map(r=>r.year))].map(year=>Object.fromEntries([['year',year],...data.filter(r=>r.year===year).map(r=>[r.company,r.ratios[metric]])]))
 return <div style={{height:250,width:'100%',marginTop:16}} role="img" aria-label={'Five-year trend in '+metric}><ResponsiveContainer width="100%" height="100%"><LineChart data={series}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="year"/><YAxis width={45}/><Tooltip/><Legend/>{firms.map((name,i)=><Line key={name} type="linear" dataKey={name} stroke={['#67914c','#5485ad','#9073ac'][i]} strokeWidth={2}/>)}</LineChart></ResponsiveContainer></div>}

