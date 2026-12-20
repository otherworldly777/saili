const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const shapes={
 calendar:'M6 5H4Q2 5 2 7V20Q2 22 4 22H20Q22 22 22 20V7Q22 5 20 5H6M7 2V8M17 2V8M3 11H21M8 16H9M14 16H15',
 save:'M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z',search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.01',
 share:'M9 8H5Q3 8 3 10V19Q3 21 5 21H19Q21 21 21 19V10Q21 8 19 8H16M12 14V2M7 6L12 2 17 6',down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5L19 19M19 5L5 19',
 bell:'M4 17Q6 15 6 11V9a6 6 0 0 1 12 0v2q0 4 2 6ZM10 20a2 2 0 0 0 4 0M12 2v1',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.1',
 terminal:'M4 3H20Q22 3 22 6V16Q22 18 20 18H4Q2 18 2 16V6Q2 3 4 3M6 8l3 2.5L6 13M12 13H17M8 21H16M12 18V21',code:'M7 6L1.5 12 7 18M17 6L22.5 12 17 18M14 3L10 21',shop:'M5 7H19L21 21H3ZM9 9V6a3 3 0 1 1 6 0V9M9 14q3 4 6 0',
 bot:'M12 3V7M10 3H14M5 7H19Q21 7 21 10V18Q21 20 18 20H6Q3 20 3 18V10Q3 7 5 7M8.5 12v2M15.5 12v2M1 12v4M23 12v4M10 17h4',
 chip:'M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
 cup:'M6 3H18V8Q18 15 12 15T6 8ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M7 21H17', book:'M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21',
 cap:'M1 9L12 4 23 9 12 14ZM6 12V17Q12 21 18 17V12M22 10v6',shield:'M12 2L21 6Q21 18 12 22Q3 18 3 6ZM8 12L11 15 16 9'
}
function ico(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[k]+'"/></svg>'}
$$('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',ico(b.dataset.i)))
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const iso=x=>/^\d{4}-\d\d-\d\d$/.test(x),pad=n=>String(n).padStart(2,'0'),day=864e5,china=()=>new Date(Date.now()+288e5).toISOString().slice(0,10)
const colors=[['#007f74','#dbf6ef'],['#7053c9','#efeaff'],['#c6760d','#fff2da'],['#366ed0','#e6efff'],['#b95070','#fee7ee']]
function tile(x){let [k,n]=({'B-24':['terminal',0],'B-34':['code',1],'B-08':['shop',2],'B-11':['bot',3],'B-15':['chip',4],'B-01':['code',3],'B-39':['cup',3],'B-33':['shield',0],'B-02':['shield',1],'B-12':['bot',3],'B-09':['book',1],'B-30':['bot',0],'B-18':['chip',1]})[x.code]||['cap',Number(x.code.slice(-2))%5]
return '<span class="tile" style="color:'+colors[n][0]+';background:'+colors[n][1]+'">'+ico(k)+'</span>'}
let fav=new Set();try{fav=new Set(JSON.parse(localStorage.getItem('sl-favs')||'[]'))}catch{}
let data=[],stamp='',page='all',filter='全部',limit=15,today=china(),month=today.slice(0,7),date='',timer,signature='',initial=true
const dlg=$('#detail'), q=$('#q'), grade=$('#grade'), sort=$('#sort'),up=x=>['报名期内','已定截止'].includes(x.state)&&iso(x.to)
function status(x,now=Date.now()){
 if(up(x)){
 const until=Date.parse(x.to+'T'+(x.time&&/^\d\d:\d\d/.test(x.time)?x.time:'23:59:59')+'+08:00')
 if(now>until)return ['已截止','old']
 if(iso(x.from)&&Date.parse(x.from+'T'+(x.startTime||'00:00')+'+08:00')>now)return ['未开始','known']
 if(x.state==='已定截止')return ['截止已定','known']
 return ['报名中','open']
 }
 if(x.state==='已截止'||x.state.endsWith('参考'))return [x.state,'old']
 return [x.state,'wait']
}
function group(x){const s=status(x)[1];return s==='known'?'已定日期':s==='open'?'报名中':s==='wait'?'待定':'历史'}
const filters=['全部','报名中','已定日期','待定','历史']
const byDate=(a,b)=>a.to.localeCompare(b.to)||(a.time||'23:59').localeCompare(b.time||'23:59')
const live=x=>up(x)&&status(x)[1]!=='old'
const rank=x=>live(x)?0:group(x)==='待定'?1:2
const soonest=(a,b)=>rank(a)-rank(b)||(live(a)?byDate(a,b):a.code.localeCompare(b.code))
function note(x){if(!live(x))return status(x)[1]==='old'?'历史记录':'查看说明'
const n=Math.round((Date.parse(x.to)-Date.parse(today))/day)
return '<span class="'+(n<=7?'urgent':'future')+'">'+(n===0?'今日截止':n===1?'明日截止':'距截止 '+n+' 天')+'</span>'}
function pill(x){let [s,k]=status(x),c=x.code.split('-')[0];return '<span class="pill cat '+c+'">'+c+' 类</span><span class="pill '+k+'">'+esc(s)+'</span>'}
function notify(t){let el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(timer);timer=setTimeout(()=>el.style.display='none',2400)}
function saveBtn(x){let has=fav.has(x.id);return '<button aria-label="'+(has?'取消收藏':'收藏')+esc(x.title)+'" title="'+(has?'取消收藏':'收藏到本机')+'" class="save '+(has?'active':'')+'" aria-pressed="'+has+'" data-save="'+x.id+'">'+ico('save')+'</button>'}
function row(x){return '<article class="row">'+tile(x)+'<div class="title"><button class="name" data-view="'+x.id+'">'+esc(x.title)+'</button><div class="track">'+esc(x.track)+'</div><div class="meta">'+pill(x)+'</div></div><div class="due">'+esc(x.to)+'<small>'+note(x)+'</small></div>'+saveBtn(x)+'</article>'}
const aliases={'B-08':'三创赛 电商','B-11':'机甲大师','B-15':'集创赛','B-02':'ciscn 长城杯','B-33':'iscc','B-01':'gplt','B-24':'os 操作系统','B-14':'服创','A1-01':'互联网+','A1-02':'大小挑 大挑 小挑','A2-03':'数模 建模 国赛 cumcm','A2-04':'电赛','B-35':'数竞','B-39':'lanqiao','B-16':'华为软挑','B-29':'信科赛','B-09':'外语 英语','B-34':'软创','B-10':'大创'}
function entries(){
 const words=q.value.toLowerCase().trim().split(/\s+/)
 return data.filter(x=>(page!=='star'||fav.has(x.id))&&(page!=='month'||iso(x.to)&&x.to.startsWith(date||month)&&(up(x)||x.state==='已截止'))&&(!grade.value||x.code.startsWith(grade.value+'-'))&&words.every(w=>[x.code,x.title,x.track,aliases[x.code]||'',x.to].join(' ').toLowerCase().includes(w)))
}
function renderList(){
 const set=entries(),list=filter==='全部'?set:set.filter(x=>group(x)===filter)
 $('#tabs').innerHTML=filters.map(f=>'<button data-filter="'+f+'" class="'+(filter===f?'on':'')+'">'+f+'<span>'+(f==='全部'?set.length:set.filter(x=>group(x)===f).length)+'</span></button>').join('')
 $('#scope').innerHTML=page==='all'?'':'<div class="scope">'+(page==='star'?'本机收藏':(date||month)+' · 报名截止')+'<button data-page="all">查看全部</button></div>'
 list.sort(sort.value==='rank'?(a,b)=>a.code.localeCompare(b.code)||soonest(a,b):sort.value==='recent'?(a,b)=>b.verified.localeCompare(a.verified)||soonest(a,b):page==='month'?byDate:soonest)
 $('#list').innerHTML=list.length?list.slice(0,limit).map(row).join(''):'<div class="empty">'+(page==='star'&&!fav.size?'还没有收藏，点击比赛旁的书签即可保存。':page==='month'?'所选日期和条件下没有已公布的报名截止日期。':'没有符合条件的赛道。')+'<button data-page="all">返回全部竞赛</button></div>'
 $('#more').innerHTML=list.length>limit?'<button id="next">显示更多（剩余 '+(list.length-limit)+' 条）</button>':''
}
function cal(){
 const [y,m]=month.split('-').map(Number),start=Date.UTC(y,m-1,1),offset=(new Date(start).getUTCDay()+6)%7,days=new Date(Date.UTC(y,m,0)).getUTCDate()
 let html='<div class="line"><h2>'+y+' 年 '+m+' 月</h2><div><button class="small" data-move="-1" aria-label="上个月">'+ico('left')+'</button><button data-move="0" class="small" style="width:40px">今天</button><button class="small" data-move="1" aria-label="下个月">'+ico('right')+'</button></div></div><div id="days">'+[...'一二三四五六日'].map(d=>'<span>'+d+'</span>').join('')
 for(let i=-offset;i<Math.ceil((offset+days)/7)*7-offset;i++){
 const d=new Date(start+day*i).toISOString().slice(0,10),n=data.filter(x=>(up(x)||x.state==='已截止')&&x.to===d).length
 html+='<button data-day="'+d+'" title="'+d+' · '+n+' 项截止" class="'+(d===today?'present ':'')+(n?'has ':'')+(d===date&&page==='month'?'chosen ':'')+(d.startsWith(month)?'':'other')+'">'+Number(d.slice(8))+'</button>'
 }
 $('#calendar').innerHTML=html+'</div><div class="legend">报名截止日 · 点击日期查看赛道</div>'
}
function draw(){
 today=china();const d=new Date(today)
 $('#today').innerHTML=ico('calendar')+today.slice(0,4)+' 年 '+(d.getUTCMonth()+1)+' 月 '+d.getUTCDate()+' 日　星期'+'日一二三四五六'[d.getUTCDay()]
 const next=data.filter(live).sort(byDate)
 $('#summary').innerHTML='收录 <b>'+new Set(data.map(x=>x.title)).size+'</b> 项竞赛　<span>·</span>　<b>'+data.filter(x=>group(x)==='报名中').length+'</b> 个赛道报名中'
 $('#soon').innerHTML=next.slice(0,4).map(x=>'<div class="deadline"><time>'+x.to.slice(5).replace('-','/')+'</time><button data-view="'+x.id+'">'+esc(({'B-24':'操作系统设计赛 · 区域赛','B-08':'全国大学生电商三创赛','B-11':'ROBOCON · '+(x.track.includes('预报名')?'预报名':'正式报名'),'B-01':x.track.split(' · ').at(-1)})[x.code]||x.title)+'</button></div>').join('')||'暂无已确认的截止日期'
 $('#last').innerHTML='数据更新于 '+esc(stamp)+'<br>按北京时间显示，往届日期仅供参考。'
 $('h1').textContent=page==='star'?'我的收藏':page==='month'?'报名截止日历':'学科竞赛报名日历'
 $('.grid').classList.toggle('month',page==='month')
 $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.page===page))
 cal();renderList()
}
function modal(x){
 const close='<button class="small" data-close aria-label="关闭">'+ico('close')+'</button>'
 if(!x){dlg.innerHTML='<div class="line"><h2>关于赛历</h2>'+close+'</div><p>按计算机学院 2025 年推荐竞赛列表整理。原表 47 个编号，其中两项“挑战杯”分别展示。同一竞赛可能有多个赛道或报名阶段。</p><p>报名中表示当前处于公开通知所列时间段。“截止已定”表示尚未核实开放日。只公布截止日期时，当天保留显示至当晚，请提前确认具体时刻。</p><p>报名日历只标注已公布的报名截止日。校选示例、推荐和材料审核时间仅供参考。请以主办方、赛区和本校最新通知为准。</p><p>网页按北京时间自动计算状态。在页面打开且可见时，每 5 分钟检查一次数据变化，回到页面时也会检查。只有核实新公告后才会修订日期。收藏只保存在当前设备和浏览器中，换网址后需要重新收藏。</p>'}
 else{
 const when=esc(x.to)+(x.time?' '+esc(x.time):''),link=x.links.filter(l=>/^https?:\/\//i.test(l[1])).map(([t,u])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(t)+'</a>').join('')
 dlg.innerHTML='<div class="line"><div class="meta" style="margin:0">'+pill(x)+' '+esc(x.code)+'</div><div>'+saveBtn(x)+close+'</div></div><h2>'+esc(x.title)+'</h2><div class="track">'+esc(x.track)+'</div><div class="times"><div><span>开始时间</span>'+esc(x.from)+(x.startTime?' '+esc(x.startTime):'')+'</div><div><span>'+(up(x)||x.state==='已截止'?'报名截止':'参考节点')+'</span>'+when+'</div></div><p>'+esc(x.note)+'</p><div class="actions">'+link+'</div><div class="actions">'+(live(x)?'<button data-ics="'+x.id+'">'+ico('calendar')+'添加到日历</button>':'')+'<button data-share="'+x.id+'">'+ico('share')+'分享赛道</button></div><div class="meta">核查于 '+esc(x.verified)+' · 北京时间 · 校内报名可能提前</div>'
 }
 if(!dlg.open)dlg.showModal()
}
function view(id){let x=data.find(r=>r.id===id);if(x){history.replaceState(null,'','#'+id);modal(x)}}
dlg.onclose=()=>history.replaceState(null,'',location.pathname)
dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}}
function download(x){
 const z=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',safe=t=>t.replace(/([\\,;])/g,'\\$1').replace(/\r?\n/g,'\\n')
 const clock=x.time&&/^\d\d:\d\d/.test(x.time)?x.time:null
 const ts=Date.parse(x.to+'T'+(clock||'23:59:00')+'+08:00')
 const start=clock?['DTSTART:'+z(ts),'DTEND:'+z(ts+900000)]:['DTSTART;VALUE=DATE:'+x.to.replaceAll('-',''),'DTEND;VALUE=DATE:'+new Date(ts+day+288e5).toISOString().slice(0,10).replaceAll('-','')]
 let ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Saili//CN','BEGIN:VEVENT','UID:'+x.id+'-'+x.to+'@'+location.host,'DTSTAMP:'+z(Date.now()),...start,'SUMMARY:'+safe('报名截止 · '+x.title+' '+x.track),'DESCRIPTION:'+safe(x.note+' '+x.links[0][1]),'URL:'+location.origin+location.pathname+'#'+x.id,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P1D','DESCRIPTION:竞赛即将截止','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));a.download=x.title+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function share(id){
 const url=location.origin+location.pathname+(id?'#'+id:'')
 try{if(navigator.share){await navigator.share({title:document.title,url});return}await navigator.clipboard.writeText(url);if(dlg.open){const b=dlg.querySelector('[data-share]');if(b){b.textContent='已复制链接';setTimeout(()=>b.innerHTML=ico('share')+'分享赛道',2000)}}else notify('已复制分享链接')}catch(e){if(e.name!=='AbortError')prompt('复制链接',url)}
}
function reset(){q.value='';grade.value='';sort.value='soon';filter='全部';limit=15}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset
 if(a.view)view(a.view)
 else if(a.save){const id=a.save;fav.has(id)?fav.delete(id):fav.add(id)
 try{localStorage.setItem('sl-favs',JSON.stringify([...fav]))}catch{notify('本次收藏仅当前页面有效')}
 renderList();if(dlg.open)modal(data.find(x=>x.id===id));else notify(fav.has(id)?'已加入我的收藏':'已取消收藏')}
 else if(a.filter){filter=a.filter;limit=15;renderList()}
 else if(a.page){page=a.page;reset();month=today.slice(0,7);date='';draw();window.scrollTo(0,0)}
 else if(a.day){reset();page='month';date=date===a.day?'':a.day;month=a.day.slice(0,7);draw();if(innerWidth<=850)$('#calendar').scrollIntoView({block:'start'})}
 else if(a.move){const d=new Date(month+'-01');d.setUTCMonth(d.getUTCMonth()+Number(a.move));month=a.move==='0'?today.slice(0,7):d.toISOString().slice(0,7);date='';if(page==='month'){filter='全部';limit=15;renderList()}cal()}
 else if(a.ics)download(data.find(x=>x.id===a.ics))
 else if(a.close!==undefined)dlg.close()
 else if(b.id==='next'){limit+=20;renderList()}
 else if(b.id==='help')modal()
 else if(b.id==='share'||a.share)share(a.share)
})
for(const elem of [q,grade,sort])elem.addEventListener('input',()=>{limit=15;renderList()})
async function sync(){
 try{const res=await fetch('./events.json',{cache:'no-store'});if(!res.ok)throw Error();const raw=await res.text();if(raw===signature){if($('#last').textContent.includes('同步失败'))draw();return}
 const json=JSON.parse(raw);if(!json.items?.length)throw Error()
 data=json.items;stamp=json.updated;signature=raw;draw();if(location.hash&&(initial||dlg.open))view(location.hash.slice(1));if(!initial)notify('赛程数据已更新');initial=false
 }catch{if(!data.length)$('#list').innerHTML='<div class="empty">暂时无法获取数据<button id="retry">重新加载</button></div>';else $('#last').textContent='同步失败，当前显示 '+stamp+' 的数据。'}
}
document.addEventListener('click',e=>{if(e.target.id==='retry')sync()})
window.addEventListener('hashchange',()=>location.hash?view(location.hash.slice(1)):dlg.close())
document.addEventListener('visibilitychange',()=>{if(!document.hidden){draw();sync()}})
setInterval(()=>{if(!document.hidden)sync()},300000)
let lastState=''
setInterval(()=>{const key=china()+data.map(x=>status(x)[1]).join('');if(key!==lastState&&data.length){if(lastState){draw();if(dlg.open&&location.hash)view(location.hash.slice(1))}lastState=key}},15000)
sync()

