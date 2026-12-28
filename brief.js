const $=id=>document.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=(s,opts={month:'short',day:'numeric',year:'numeric'})=>new Date(s+'T12:00:00').toLocaleDateString('en-US',opts)
const options=(list,title)=>'<option value="">'+title+'</option>'+list.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')
const unique=a=>[...new Set(a)]
function family(c){
 for(const [rx,t] of [[/ransom/i,'Ransomware'],[/third.party|vendor|provider/i,'Third-party incidents'],[/disrupt|recovery|restor|outage/i,'Service disruptions'],[/access|credential/i,'Unauthorized access'],[/breach|theft|exposure/i,'Data breaches'],[/regulat/i,'Regulatory actions']])if(rx.test(c))return t
 return 'Other incidents'
}
function model(d){
 let groups=new Map(),rows=[]
 for(let e of [...d.editions].sort((a,b)=>b.date.localeCompare(a.date)))for(let a of [...e.items].reverse()){
  let key=a.incident_id||a.id,r={...a,key,day:e.date}
  if(!groups.has(key))groups.set(key,[])
  const loc=place(r.market);r.market=loc.label;r.places=loc.places;groups.get(key).push(r);rows.push(r)
 }
 for(let g of groups.values()){
  const first=g.at(-1),org=first.organization.split(' / ')[0].trim(),kind=family(first.category)
  for(let r of g)Object.assign(r,{org,kind,follow:r!==first})
 }
 return {rows,groups}
}
let rows=[],groups=new Map(),revision=null,back='#overview',y=0
const controls=['from','to','order','query']
function tag(r){return '<span class="tag '+(/recovery|restor/i.test(r.category)?'green':/disrupt|ransom/i.test(r.category)?'gold':'')+'">'+esc(r.category)+'</span>'}
function stats(){
 const n=groups.size,total=rows.length,f=total-n,p=Math.round(n*100/(total||1))
 $('metrics').innerHTML=[['Distinct incidents',n,'M12 2L3 6v6q0 6 9 10 9-4 9-10V6Z M8 12l3 3 5-6'],['Follow-up reports',f,'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v6l4 2'],['Total reports',total,'M5 2h10l4 5v15H5Z M9 11h6M9 15h6M9 19h4']].map(([label,value,path])=>'<div class="panel">'+label+'<strong>'+value+'</strong><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="'+path+'"/></svg></div>').join('')
 const months=unique(rows.map(i=>i.day.slice(0,7))).slice(0,12).reverse(),counts=months.map(m=>rows.filter(i=>i.day.startsWith(m)).length)
 $('charts').innerHTML='<div class="panel"><h3>Report breakdown</h3><div class="split"><b style="width:'+p+'%">'+p+'%</b><b style="width:'+(100-p)+'%">'+(100-p)+'%</b></div><div class="legend"><span>'+n+' first reports</span><span>'+f+' follow-ups</span></div><div class="sub">Each incident is counted once, even when it has several updates.</div></div><div class="panel"><div class="row"><h3>Reports by month</h3><span class="sub">Select a month to filter</span></div><div class="plot">'+months.map((m,j)=>'<button data-month="'+m+'" aria-label="'+m+', '+counts[j]+' reports">'+counts[j]+'<i style="height:'+Math.max(3,72*counts[j]/Math.max(...counts))+'px"></i>'+date(m+'-01',{month:'short'})+'</button>').join('')+'</div><div class="sub">'+months[0]+' – '+months.at(-1)+' · Includes updates</div></div>'
}
const picks={dates:new Set(),region:new Set(),type:new Set()}
const names={dates:'Dates',region:'Locations',type:'Incident types'}
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
const provinces=['Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Nova Scotia','Northwest Territories','Nunavut','Ontario','Prince Edward Island','Québec','Saskatchewan','Yukon']
const aliases='AB BC MB NB NL NS NT NU ON PE QC SK YT'.split(' ')
function place(raw){
 let s=raw.trim().replace(/\bU\.?S\.?A?\b\.?/gi,'United States').replace(/\bUK\b/g,'United Kingdom')
 const norm=fold(s).replace(/[()–—,:/.-]+/g,' ').trim().replace(/\s+/g,' ')
 let sub=norm.replace(/^canada /,'').replace(/ canada$/,'')
 const prov=provinces.find((p,i)=>[fold(p),aliases[i].toLowerCase()].includes(sub))
 if(prov)return {label:'Canada · '+prov,places:['Canada','Canada · '+prov]}
 const segments=s.split(/\s*(?:\band\b|[&,;/])\s*(?=(?:Canada(?!-connected)|United States|Mexico|United Kingdom|Australia|Barbados)\b)/i)
 if(segments.length>1&&!/^Canada-connected/i.test(s)){
  const parts=segments.map(place)
  return {label:parts.map(p=>p.label).join(' / '),places:unique(parts.flatMap(p=>p.places))}
 }
 const state=s.match(/^(United States|Mexico)\s*(?:\(|[-–—,:/])\s*([^);,/]+)\)?(.*)$/i)
 if(state&&!/canadian|global|international/i.test(state[2])){
  const part=state[2].trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())
  const country=/mexico/i.test(state[1])?'Mexico':'United States'
  const label=country+' · '+part
  return {label:label+state[3],places:[country,label]}
 }
 const places=[]
 if(/\bcanada\b(?!-connected)/.test(norm)&&!/^canada-connected/i.test(s))places.push('Canada')
 if(norm.includes('united states'))places.push('United States')
 if(/global|international/.test(norm))places.push('Global')
 if(norm.includes('including north america'))places.push('North America')
 for(const country of ['Australia','Barbados','Japan','United Kingdom','Mexico'])if(norm.startsWith(fold(country))||norm.endsWith(' barbados')&&country==='Barbados')places.push(country)
 return {label:s,places:places.length?places:[s]}
}
const trees={}
function parentOf(id,v){
 if(id==='dates'&&v.length===10)return v.slice(0,7)
 if(id==='region'&&v.includes(' · '))return v.split(' · ')[0]
 return ''
}
function sync(id){
 const set=picks[id],tree=trees[id]
 for(const el of $(id).querySelectorAll('input')){
  const v=el.value
  el.checked=set.has(v)||set.has(parentOf(id,v))
  el.indeterminate=!el.checked&&!!tree?.get(v)?.some(child=>set.has(child))
 }
}
function chooseFilter(id,v,on){
 const set=picks[id],tree=trees[id],parent=parentOf(id,v)
 if(parent&&set.delete(parent))for(const child of tree.get(parent))set.add(child)
 for(const child of tree.get(v)||[])set.delete(child)
 if(on)set.add(v)
 else set.delete(v)
 if(parent&&on&&tree.get(parent).length>1&&tree.get(parent).every(child=>set.has(child))){
  for(const child of tree.get(parent))set.delete(child)
  set.add(parent)
 }
 sync(id)
}
function fill(id,items){
 const tree=trees[id]=new Map()
 for(const [v] of items){
  const parent=parentOf(id,v)
  if(parent)tree.set(parent,[...(tree.get(parent)||[]),v])
 }
 $(id).innerHTML=items.map(([v,label])=>{
  const child=parentOf(id,v)
  if(child)label=id==='region'?v.split(' · ')[1]:date(v)
  return '<label class="'+(child?'child':tree.has(v)?'master':'')+'"><input type="checkbox" value="'+esc(v)+'">'+esc(label)+'</label>'
 }).join('')
 sync(id)
}
function refreshLabels(){
 for(const id of Object.keys(picks)){
  const n=picks[id].size+(id==='dates'&&($('from').value||$('to').value)?1:0)
  $(id+'Label').textContent=names[id]+(n?' ('+n+')':'')
 }
 const lo=$('from').value,hi=$('to').value
 $('rangeError').textContent=lo&&hi&&lo>hi?'End date must be on or after start date.':''
 const chips=[]
 for(const [id,set] of Object.entries(picks))for(const v of set)chips.push([id,v,id==='dates'?v.length===7?date(v+'-01',{month:'long',year:'numeric'}):date(v):v])
 if(lo||hi)chips.push(['range','',(lo?date(lo):'Earliest')+' – '+(hi?date(hi):'Latest')])
 $('chips').innerHTML=chips.map(([id,v,label])=>'<button data-id="'+id+'" data-value="'+esc(v)+'" aria-label="Remove '+esc(label)+'">'+esc(label)+' ×</button>').join('')
}
function matchRow(r,lo,hi,q){
 const {dates,region,type}=picks
 return ((!dates.size&&!lo&&!hi)||dates.has(r.day)||dates.has(r.day.slice(0,7))||((lo||hi)&&(!lo||r.day>=lo)&&(!hi||r.day<=hi)))&&
 (!region.size||r.places.some(v=>region.has(v)))&&(!type.size||type.has(r.kind))&&
 fold([r.org,r.organization,r.market,r.category,r.impact,r.update_summary].join(' ')).includes(fold(q.trim()))
}
function clearSet(id){
 picks[id].clear()
 sync(id)
 if(id==='dates')$('from').value=$('to').value=''
}
for(const id of Object.keys(picks)){
 $(id).onchange=e=>{const x=e.target;chooseFilter(id,x.value,x.checked);render()}
 $(id+'Clear').onclick=()=>{clearSet(id);render()}
}
$('chips').onclick=e=>{
 const {id,value}=e.target.dataset
 if(!id)return
 if(id==='range')$('from').value=$('to').value=''
 else {chooseFilter(id,value,false)}
 render()
}
function closeMenus(except){for(const m of document.querySelectorAll('details[open]'))if(m!==except)m.open=false}
document.addEventListener('click',e=>closeMenus(e.target.closest('details')))
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()})

for(const b of document.querySelectorAll('.done'))b.onclick=()=>closeMenus()
function use(d){
 ;({rows,groups}=model(d))
 const days=unique(rows.map(i=>i.day)),months=unique(days.map(x=>x.slice(0,7)))
 fill('dates',months.flatMap(m=>[[m,date(m+'-01',{month:'long',year:'numeric'})],...days.filter(x=>x.startsWith(m)).map(x=>[x,' · '+date(x)])]))
 fill('region',unique(rows.flatMap(i=>i.places)).sort((a,b)=>a.localeCompare(b,'en')).map(v=>[v,v]))
 fill('type',unique(rows.map(i=>i.kind)).sort().map(v=>[v,v]))
 const stamp=d.editions.map(e=>e.refreshed_at).filter(Boolean).sort().at(-1)
 $('stamp').textContent='Public reports since '+date(days.at(-1))+'   ·   '+(stamp?'Updated '+new Date(stamp).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Toronto'})+' ET':'Latest report '+date(days[0]))
 stats();render();revision=d.revision
}
function sources(r){
 return (r.sources||[]).map(u=>{try{let url=new URL(u);if(url.protocol==='https:')return '<a href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer">'+esc(url.hostname.replace(/^www\./,''))+' ↗</a>'}catch{}return ''}).join('')
}
function timeline(key){
 const g=groups.get(key)||groups.values().next().value
 if(!g)return
 const r=g[0],orgs=unique(g.map(i=>i.organization))
 $('history').innerHTML='<div class="row"><button class="back" id="back">← Back to reports</button><span class="sub">Full history · Newest first</span></div><div class="panel timeline"><select id="choose" aria-label="Choose incident">'+options([...groups.values()].map(a=>[a[0].key,a.at(-1).organization+' · '+date(a.at(-1).disclosure_date)]).sort((a,b)=>a[1].localeCompare(b[1])),'Choose an incident')+'</select><h2>'+esc(r.org)+'</h2>'+tag(r)+' · '+esc(r.market)+' · '+g.length+' report'+(g.length===1?'':'s')+'<p class="sub">First disclosed '+date(g.at(-1).disclosure_date)+(g.at(-1).incident_date?' · Incident date '+esc(g.at(-1).incident_date):'')+'</p><hr>'+g.map(i=>'<div class="event"><b>'+date(i.day)+'</b><div><h3>'+esc(i.organization)+'</h3>'+tag(i)+' <span class="sub">'+esc(i.market)+' · '+esc(i.status)+(i.reactivated?' · Reactivated':'')+'</span><p>'+esc(i.update_summary||i.impact)+'</p>'+(i.update_summary&&i.update_summary!==i.impact?'<p>'+esc(i.impact)+'</p>':'')+'<div class="links">'+sources(i)+'</div></div></div>').join('')+'</div>'
 $('choose').value=r.key;$('choose').onchange=e=>location.hash='timeline/'+encodeURIComponent(e.target.value)
 $('back').onclick=()=>{location.hash=back;setTimeout(()=>scrollTo(0,y),60)}
}
function render(){
 const [page,id]=location.hash.slice(1).split('/'),org=page==='organizations',hist=page==='timeline'
 for(let link of document.querySelectorAll('nav a')){if(link.hash===(hist?'#timeline':org?'#organizations':'#overview'))link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')}
 $('history').hidden=!hist;$('browse').hidden=hist;$('charts').hidden=hist||org
 document.querySelector('h1').textContent=hist?'Incident timeline':org?'Organization directory':'Cyberattack Dashboard'
 if(hist)return timeline(id)
 $('heading').textContent=org?'Organizations':'Latest reports'
 $('order').hidden=org
 refreshLabels()
 const mode=$('order').value
 const filtered=rows.filter(r=>matchRow(r,$('from').value,$('to').value,$('query').value))
 const buckets=new Map()
 for(let r of filtered){let key=org?r.org:mode==='day'?'':r[mode];if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(r)}
 $('count').textContent=filtered.length+' reports · '+(org?buckets.size+' organizations':unique(filtered.map(i=>i.key)).length+' incidents')
 const head='<div class="panel table"><div class="grid head"><span>Organization</span><span>Incident tag</span><span>Reported impact</span><span>Report date ↓</span></div>'
 $('list').innerHTML=[...buckets].map(([key,set])=>{
 const list=org?set.filter((r,j)=>set.findIndex(x=>x.key===r.key)===j):set
 return (key?'<h3 class="group">'+esc(!org&&mode==='key'?set[0].org+' · '+date(set[0].disclosure_date):key)+' <span class="sub"> · '+set.length+' reports</span></h3>':'')+head+list.map(i=>'<button class="grid" data-key="'+esc(i.key)+'"><b>'+esc(i.organization)+'<em>'+esc(i.market)+'</em></b><span>'+tag(i)+'<em>'+esc(i.status)+'</em></span><span class="summary">'+esc(i.update_summary||i.impact)+'</span><time>'+date(i.day)+'<em>'+groups.get(i.key).length+' in history</em></time><span class="arrow">›</span></button>').join('')+'</div>'
 }).join('')||'<div class="panel">No matching reports. Reset the filters to see all dates and locations.</div>'
}
function clearFilters(){for(const id of Object.keys(picks))clearSet(id);for(const id of controls)$(id).value=id==='order'?'day':''}
$('reset').onclick=()=>{clearFilters();render()}
for(const id of controls)$(id).oninput=render
$('list').onclick=e=>{const b=e.target.closest('[data-key]');if(b){back=location.hash||'#overview';y=scrollY;location.hash='timeline/'+encodeURIComponent(b.dataset.key)}}
$('charts').onclick=e=>{const b=e.target.closest('[data-month]');if(b){clearSet('dates');chooseFilter('dates',b.dataset.month,true);render();$('browse').scrollIntoView()}}
window.onhashchange=()=>{render();scrollTo(0,0)}
async function refresh(){
 if($('refresh').disabled)return
 $('refresh').disabled=true;$('refresh').textContent='Checking…'
 try{const res=await fetch('https://raw.githubusercontent.com/thomasgeorge/Cyberattack-Dashboard/main/feed.json',{cache:'no-store',signal:AbortSignal.timeout(20000)});if(!res.ok)throw Error()
 const d=await res.json();if(revision!==d.revision||!rows.length)use(d)
 $('notice').textContent=''
 }catch{$('notice').textContent=rows.length?'Refresh failed. Showing the last available reports.':'Unable to load reports. Select Refresh to retry.'}
 finally{$('refresh').disabled=false;$('refresh').textContent='↻ Refresh'}
}
$('refresh').onclick=refresh;refresh()
setInterval(()=>{if(!document.hidden)refresh()},60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
