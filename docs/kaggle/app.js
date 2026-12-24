'use strict'
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.35',
 star:'M12 2l3.1 6.4 7.1 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7.1-1Z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 sort:'M6 4v16l-3-3M18 20V4l3 3M10 7h4M10 12h4M10 17h4',
 down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19 19 5',
 refresh:'M20 9a8.4 8.4 0 0 0-15-2L3 10m0-6v6h6m-5 5a8.4 8.4 0 0 0 15 2l2-3m0 6v-6h-6',
 out:'M7 17 19 5M8 5h11v11',
 gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 6-3 12 8c6-11 11 0 0 0',
 game:'M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-6 6-6 1l1-5q1-6 5-6M6 11h4m-2-2v4m8-2v.2m2-2v.2',
 pulse:'M2 12h5l3-9 4 18 3-9h5M3 8q1-6 6-3M15 5q5-2 6 3',
 chat:'M4 4h16q1 0 1 2v10q0 1-1 1h-9l-6 4v-4H4q-1 0-1-1V5Z M7 9h10M7 13h6',
 atom:'M21 4C15-2-3 16 3 20S26 9 21 4ZM3 4C9-2 27 16 21 20S-2 9 3 4ZM11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 block:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10',award:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M7 14 5 22l7-3 7 3-2-8',
 book:'M3 5q4-2 9 1 5-3 9-1v15q-5-2-9 0-4-2-9 0ZM12 6v14'
}
const ico=(n,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',ico(el.dataset.icon)))
const profiles={
 177055:['Santa 2026','组合优化','gift',18,'全量公开，可直接验证优化效果','从小规模精确搜索开始，再把计算预算留给难例。每天可多次提交，适合持续迭代。公开榜完全可见也意味着对手能持续压低分数。'],
 161954:['Google Quantum AI','量子电路优化','atom',34,'专业门槛高，银牌附近分数密集','需要检查电路等价性并减少资源消耗。先复现局部优化，再测试未见样例的泛化。只在公开样例上调参有较大风险。'],
 170484:['Name That LLM','文本分类','chat',16,'分类基线易搭建，需防止分布偏移','先按来源或题目分组交叉验证，再比较风格特征与模型融合。重点看各类别的召回率，留意公开榜同分和隐藏集偏移。'],
 176269:['Novartis','生存分析','pulse',20,'准备时间充足，验证方案是关键','先用简单的表格模型校验风险排序，按患者划分验证集，严格处理删失与时间泄漏。公开榜只显示有限小数位，建议优先比较实际排名。'],
 165501:['Generalist Gaming Agent','游戏智能体','game',31,'每天试错机会少，需要本地评测','先搭建跨游戏的离线评估，再设计通用策略与时间预算。不能依赖单个游戏的得分判断综合表现。'],
 166661:['Squares in Squares','几何优化','block'],125226:['Predicting Employee Attrition','表格分类','pulse'],
 168019:['PTCG AI Battle Challenge','游戏对战','game'],178013:['Google · Physical Engineering','工程智能体','atom'],
 162982:['NFL Big Data Bowl 2027','体育分析','pulse'],179593:['PetFinder.my · AI Fur Good','公益应用','gift'],
 185236:['Google · AI Evaluation','评估课程','book']
}
const typeNames={file:'文件提交',code:'代码提交',simulation:'模拟对战',judged:'评审 / 活动'}
const seg={1:'Featured',2:'Research',5:'Getting Started',8:'Playground'}
const num=x=>x==null?'—':Number(x).toLocaleString('en-US')
const cn=s=>s?new Date(Date.parse(s)+28800000).toISOString().slice(0,16).replace('T',' '):'未单列'
const day=s=>Math.ceil((Date.parse(s)-Date.now())/86400000)
const isOver=c=>Date.now()>=Date.parse(c.end)
const shut=c=>isOver(c)||!!c.entry&&Date.now()>=Date.parse(c.entry)
const money=c=>c.prize?.id==='USD'?'$'+num(c.prize.quantity):c.prize?.id==='SWAG'?'实物奖励':c.prize?.id==='KUDOS'?'荣誉奖励':'未列奖金'
const link=c=>'https://www.kaggle.com/competitions/'+encodeURIComponent(c.slug)
let snap,tab='medal',saved=new Set(),openId,busy=false,tm
try{saved=new Set(JSON.parse(localStorage.getItem('sl-k-favs')||'[]'))}catch{}
const fav=c=>saved.has(c.id)
function prof(c){
 return profiles[c.id]||[c.title,c.segment===5?'入门练习':c.tags[0]||typeNames[c.kind],c.segment===5?'book':'block']
}
function penalties(c){
 const b=c.board,d=day(c.end)
 const technical=prof(c)[3]??(c.kind==='code'?23:20)
 const hidden=Math.round(22*(1-(c.public??50)/100))
 const crowd=b?.rank?Math.min(15,Math.round(15*(b.tied-1)/b.n*10)):8
 const time=d>=60?0:d>=35?3:d>=21?6:d>=10?9:12
 const trials=c.daily>=10?0:c.daily>=5?2:c.daily>=3?4:6
 const depth=b?.edge/b?.n
 const field=depth?Math.min(10,Math.max(0,Math.round(7-60*depth+Math.log2(Math.max(1,b.n/2000))*2))):6
 return {'技术门槛':technical,'隐藏榜风险':hidden,'银线同分':crowd,'剩余时间':time,'提交限制':trials,'竞争规模':field}
}
const priority=c=>100-Object.values(penalties(c)).reduce((a,b)=>a+b,0)
const rankable=c=>c.medals&&!shut(c)&&c.board?.silver&&!c.stale
const rankSort=(a,b)=>Number(shut(a))-Number(shut(b))||Number(!!rankable(b))-Number(!!rankable(a))||Number(b.medals)-Number(a.medals)||(a.medals&&b.medals?priority(b)-priority(a):0)||Date.parse(a.end)-Date.parse(b.end)
function star(c){
 return '<button class="star '+(fav(c)?'marked':'')+'" data-star="'+c.id+'" aria-label="'+(fav(c)?'取消关注':'关注')+esc(c.title)+'" aria-pressed="'+fav(c)+'">'+ico('star',fav(c))+'</button>'
}
const codeLinks=c=>(c.notebooks?.top||[]).filter(x=>/^\/code\/[\w-]+\/[\w.-]+$/.test(x.path)&&Number.isFinite(+x.score))
function gapToSilver(c,x){
 const b=c.board
 if(c.codeStale||c.stale)return ['muted','数据待刷新']
 if(!c.medals||!b?.silver)return ['muted',c.medals?'银线待更新':'无奖牌线']
 const f=+x-b.silver,d=b.higher?f:-f
 if(d===0)return ['tie','银线同分']
 const places=Math.min(14,Math.max(x.split('.')[1]?.length||0,b.silver.split('.')[1]?.length||0))
 const gap=Math.abs(d).toFixed(places).replace(/(\.\d*?[1-9])0+$|\.0+$/,'$1')
 return d>0?['over','超银线 '+gap]:['under','差 '+gap]
}
function codeCell(c){
 const best=codeLinks(c)[0]
 if(!best)return '<div class="nbcell muted"><span>'+(c.kind==='judged'?'不适用':c.codeStale?'待刷新':'暂无得分')+'</span></div>'
 const [cls,t]=gapToSilver(c,best.score)
 return '<div class="nbcell '+cls+'"><a href="https://www.kaggle.com'+esc(best.path)+'" target="_blank" rel="noopener noreferrer" title="打开公开代码 · '+esc(best.title)+'"><b>'+esc(best.score)+'</b>'+ico('out')+'</a><small>'+esc(t)+'</small></div>'
}
function codeDetails(c){
 if(c.kind==='judged')return ''
 const list=codeLinks(c)
 return '<section class="notebooks"><div class="nbtop"><h3>高分公开代码</h3>'+external(link(c)+'/code','全部代码')+'</div>'+
 (list.length?list.map((x,i)=>{
  const [cls,gap]=gapToSilver(c,x.score)
  return '<a class="nbrow" href="https://www.kaggle.com'+esc(x.path)+'" target="_blank" rel="noopener noreferrer"><span class="nbnum">'+(i+1)+'</span><span class="nbname">'+esc(x.title)+'<small>'+esc(x.path.split('/')[2])+'</small></span><span class="nbscore '+cls+'"><b>'+esc(x.score)+'</b><small>'+esc(gap)+'</small></span>'+ico('out')+'</a>'
 }).join('')+'<p class="minor">'+(c.codeStale?'上次有效记录 · ':'')+cn(c.notebooks.at)+' · 取 Kaggle 为代码关联的最佳公开成绩。标题或当前版本可能不同，复跑不保证获得同分。</p>':
 '<p class="minor">'+(c.codeStale?'本轮未能读取代码区，请打开全部代码查看。':'暂未取得带公开成绩的代码，未采用标题自报分数。')+'</p>')+'</section>'
}
function dateCell(c){
 const end=cn(c.end),entry=cn(c.entry)
 if(isOver(c))return '已结束<small>'+end.slice(0,10)+'</small>'
 return '<b class="'+(c.entry&&day(c.entry)<=7?'warn':'')+'">'+(shut(c)?'报名已截止':c.entry?entry.slice(5,10)+' 报名截止':'未单列报名日')+'</b><small>'+end.slice(5,10)+' 提交截止 · '+day(c.end)+' 天</small>'
}
function draw(){
 if(!snap)return
 const items=snap.items,active=items.filter(c=>!isOver(c)),medal=active.filter(c=>c.medals),other=active.filter(c=>!c.medals)
 const order=medal.filter(rankable).sort(rankSort)
 const list={medal,other,all:active,stars:items.filter(fav)}
 $('#summary').innerHTML='<strong>'+medal.length+'</strong> 场奖牌赛 <em>·</em> '+active.length+' 项进行中 <em>·</em> 按冲银难度与备赛时间排序'
 $('#stamp').textContent='更新于 '+cn(snap.updated)
 // Accept early starts from :07 and flag missing data 25 minutes after :17.
 const due=Math.floor((Date.now()-42*60000)/7200000)*7200000+7*60000
 const stale=Date.parse(snap.updated)<due
 $('#fresh').classList.toggle('late',stale||!!snap.failed?.length)
 $('#message').textContent=(stale?'本轮更新延迟，当前显示上次数据。 ':'')+(snap.failed?.length?snap.failed.length+' 项榜单暂未更新，已标注。':'')
 $('#stars').textContent=list.stars.length
 $('#favorites').classList.toggle('on',tab==='stars')
 $('#tabs').innerHTML=Object.entries({medal:'冲银推荐',other:'非奖牌赛',all:'全部项目'}).map(([k,t])=>'<button data-tab="'+k+'" aria-pressed="'+(k===tab)+'" class="'+(k===tab?'on':'')+'">'+t+' <span>'+list[k].length+'</span></button>').join('')
 $('#heading').hidden=tab!=='stars'
 $('#heading').innerHTML='我的关注 <small>仅保存在此浏览器</small>'
 const query=$('#q').value.toLowerCase().trim().split(/\s+/)
 const rows=list[tab].filter(c=>query.every(w=>[c.title,c.host,c.slug,c.metric,c.brief,...c.tags,...prof(c)].join(' ').toLowerCase().includes(w)))
 const f={rank:rankSort,entry:(a,b)=>Number(shut(a))-Number(shut(b))||(a.entry?Date.parse(a.entry):Infinity)-(b.entry?Date.parse(b.entry):Infinity),end:(a,b)=>Date.parse(a.end)-Date.parse(b.end),size:(a,b)=>(b.board?.n||b.teams)-(a.board?.n||a.teams),prize:(a,b)=>(b.prize?.quantity||0)-(a.prize?.quantity||0)}
 rows.sort(f[$('#order').value])
 $('#rows').innerHTML=rows.map(c=>{
 const [name,tag,icon]=prof(c),b=c.board,k=order.indexOf(c)+1
 const why=c.medals?prof(c)[4]||'依据赛程与榜单数据估算':typeNames[c.kind]
 return '<article class="columns row" data-id="'+c.id+'"><div class="level">'+(k?'<b class="level'+k+'">'+String(k).padStart(2,'0')+'</b><small>'+priority(c)+' 分</small>':'<small>'+(c.medals?'待排':'无奖牌')+'</small>')+'</div>'+
 '<div class="identity"><div class="icon '+icon+'">'+ico(icon)+'</div><div class="name"><button data-view="'+c.id+'">'+esc(name)+'</button><small>'+esc(tag)+' <i>·</i> '+esc(money(c))+'</small><small class="why">'+esc(why)+(c.stale?' · 数据待刷新':'')+'</small></div></div>'+
 '<div class="value" data-label="公开榜首">'+(b?'<b>'+esc(b.first)+'</b><small>'+(b.higher?'↑ 越高越好':'↓ 越低越好')+'</small>':c.kind==='judged'?'无分数榜':'暂无成绩')+'</div>'+
 '<div class="value cut" data-label="银牌线">'+(b?.silver&&c.medals?'<b>'+esc(b.silver)+'</b><small>'+(b.basis==='estimate'?'估计 ':'')+'第 '+num(b.rank)+' 名'+(b.belowTie?' · 同分':'')+'</small>':c.medals?'待更新':'不适用')+'</div>'+
 codeCell(c)+
 '<div class="value teams" data-label="参赛队伍"><b>'+num(b?.n||c.teams||null)+'</b><small>'+(c.kind==='judged'?'参赛项目':c.daily?'每天 '+c.daily+' 次':'参赛队')+'</small></div>'+
 '<div class="date">'+dateCell(c)+'</div><div class="acts">'+star(c)+ico('right')+'</div></article>'
 }).join('')||'<div class="empty">'+(tab==='stars'&&!list.stars.length?'点比赛旁的星标，把关注的比赛保存在这里。':'未找到符合条件的赛事。')+'<button data-tab="medal">返回冲银榜</button></div>'
}
const cell=(title,v)=>'<div><small>'+esc(title)+'</small><b>'+esc(v)+'</b></div>'
const external=(href,name)=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+ico('out')+'</a>'
const panel=$('#panel')
function show(html,cap){
 $('#caption').textContent=cap;$('#inside').innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function detail(c){
 if(!c)return
 openId=c.id
 const b=c.board,p=prof(c),base=link(c),m=c.medals&&b?.silver,when=day(c.end)
 const state=isOver(c)?'已结束':shut(c)?'报名已截止':'距提交截止 '+when+' 天'
 const timeline=cell('开放时间',cn(c.start))+cell('报名截止',cn(c.entry))+cell('合队截止',cn(c.merge))+cell('提交截止',cn(c.end))
 let extras=''
 if(m){
 const last=c.history||[]
 extras='<p>银牌线取自'+(b.basis==='badge'?'公开榜最后一个银牌标记':'按队伍数估算的名次')+'，位于前 '+(100*b.edge/b.n).toFixed(2)+'%。'+(b.tied>1?'共有 '+num(b.tied)+' 支队伍显示同分。':'')+(b.belowTie?'线外也有同分队伍，需检查实际名次。':'')+'</p>'+
 '<div class="calc"><label>我的公开分数<input id="myScore" type="text" inputmode="decimal" placeholder="输入后计算分差" autocomplete="off"></label><div id="gap" aria-live="polite"></div></div>'+
 '<h3>冲银建议</h3><p>'+esc(p[5]||'新赛尚未人工评级，技术门槛按提交方式暂估。先复现公开基线，验证本地结果是否稳定。')+'</p>'+
 '<p>可参考第 '+num(b.targetRank)+' 名的 '+esc(b.target)+' 作为进阶目标。该名次取银牌末位序号的 80%，不保证最终获奖。</p>'+
 '<details><summary>推荐指数 '+priority(c)+' / 100 · 查看扣分</summary><p>从 100 分起算，分数越高越优先。'+Object.entries(penalties(c)).map(([k,v])=>k+' −'+v).join('，')+'。</p></details>'+
 '<details><summary>近 30 天银牌线 · 已记录 '+last.length+' 天</summary><div class="history"><span>日期</span><span>榜首</span><span>银牌线</span><span>末位</span>'+last.slice().reverse().map(r=>'<span>'+esc(r[0])+'</span><span>'+esc(r[1])+'</span><span>'+esc(r[2])+'</span><span>#'+r[3]+'</span>').join('')+'</div></details>'
 }
 show('<div class="detailName"><h2 id="ptitle">'+esc(c.title)+'</h2>'+star(c)+'</div><p class="minor">'+esc(c.host)+' · '+esc(seg[c.segment]||'Kaggle')+' · '+esc(p[1])+'</p>'+
 '<div class="badges"><span>'+state+'</span><span>'+(c.medals?'奖牌赛':'无竞赛奖牌')+'</span><span>'+esc(money(c))+'</span></div>'+
 '<div class="links">'+external(base+'/overview','赛事主页')+(c.kind!=='judged'?external(base+'/leaderboard','公开榜'):'')+external(base+'/rules','规则')+'</div>'+
 (b?'<div class="grid stats">'+cell('公开榜首 '+(b.higher?'↑':'↓'),b.first)+cell('银牌线',m?b.silver:'不适用')+cell('银牌末位',m?'第 '+num(b.rank)+' 名':'不适用')+cell('上榜队伍',num(b.n))+'</div><p class="minor">'+(c.stale?'抓取失败，保留上次快照 · ':'')+'采集于 '+cn(b.at)+' · '+(b.higher?'高分优先':'低分优先')+'</p>':'<p>'+(c.kind==='judged'?'该项目没有可比较的公开分数榜。':'暂无可核实的公开成绩。')+'</p>')+codeDetails(c)+extras+
 '<h3>赛程 · 北京时间</h3><div class="grid">'+timeline+'</div><p class="minor">未单列表示未获取独立截止时间，请在赛事主页确认参赛条件。</p>'+
 '<h3>比赛信息</h3><div class="grid">'+cell('提交方式',typeNames[c.kind])+cell('评估指标',c.metric||'未单列')+cell('公开榜比例',c.public?c.public+'%':'未单列')+cell('队伍人数上限',c.teamSize||'未单列')+
 cell('每日提交上限',c.kind==='judged'?'见规则':c.daily||'未单列')+cell('最终计分提交数',c.final||'未单列')+cell('身份验证',c.verified?'需要':'以规则为准')+cell('总奖金 / 奖励',money(c))+
 (c.kind==='code'?cell('CPU 运行上限',c.cpu?c.cpu+' 分钟':'未单列')+cell('GPU 运行上限',c.gpu?c.gpu+' 分钟':'未单列'):'')+'</div><p>'+esc(c.brief)+'</p>'+
 (c.prize?.clarification?'<p class="minor">'+esc(c.prize.clarification)+'</p>':''),'赛事详情')
 if(m)$('#myScore').oninput=e=>{
 const x=e.target.value.trim().replaceAll(',',''),g=$('#gap')
 if(!x){g.textContent='';return}
 if(!/^-?\d+(?:\.\d+)?$/.test(x)||!Number.isFinite(+x)){g.textContent='请输入完整数字';return}
 const diff=(Number(x)-Number(b.silver))*(b.higher?1:-1)
 const places=Math.min(12,Math.max(x.split('.')[1]?.length||0,b.silver.split('.')[1]?.length||0))
 g.textContent=diff===0?'与银牌线显示同分，请核对名次。':(diff>0?'领先银牌线 ':'距离银牌线还差 ')+Number(Math.abs(diff).toFixed(places))+' 分，仅供参考。'
 }
}
function rules(){
 openId=null;show('<h2 id="ptitle">如何挑选冲银比赛</h2><p>默认按推荐指数从高到低排序。指数用于比较备赛成本，不代表获奖概率。未开放奖牌、已过报名期或缺少最新成绩的项目不参与排名。</p>'+
 '<h3>推荐指数</h3><p>从 100 分扣除以下六项。按技术门槛与公开榜风险给出通用建议，分数相同时优先显示先截止的比赛。</p>'+
 '<ul><li>技术门槛 0–35 分。按领域知识、开发和验证成本人工评估。新赛暂按代码赛 23 分、其他 20 分。</li><li>隐藏榜风险 0–22 分。按非公开部分比例增加，缺失时按 50% 暂估。</li><li>银线同分 0–15 分。同分队伍占比越高扣分越多，约 10% 时达到上限。</li><li>剩余时间 0–12 分。提交截止不足 60、35、21、10 天分别扣 3、6、9、12 分。</li><li>提交限制 0–6 分。每日能提交 10 次、5 次、3 次及以下分档，机会越少扣分越多。</li><li>竞争规模 0–10 分。按上榜队数的对数和可冲银名次占比计算，队伍越多、名额占比越小扣分越多。</li></ul>'+
 '<h3>银牌线与榜首</h3><p>取 Kaggle 公开榜第一名及最后一名带银牌标记的队伍，保留平台显示精度。若标记缺失，按上榜队数估算银牌末位，少于 250 队取前 20%，250–999 队取前 50 名，1000 队起取前 5%，小数向下取整。奖牌最终以官方结算为准。</p>'+
 '<h3>公开代码与银牌线</h3><p>在各比赛的 Code 区按成绩优先查询，按评估方向选取首批结果中最多三份关联官方公开成绩的代码。首页显示最优一份，点击分数打开代码。低分优先时，分数越小越有利。按榜单显示精度比较，银线同分不代表已获得银牌。代码分数不参与推荐指数计算。</p>'+
 '<h3>数据范围与更新</h3><p>按 Kaggle 公开主目录收录已开放、未结束的项目，包括奖牌赛、练习赛及部分评审活动。未覆盖全部社区和私有比赛。每 2 小时同步一次，计划在北京时间偶数小时的第 17 分钟运行，若本轮未完成，另设第 32 分钟补跑，平台排队可能延迟。历史记录保留每天最新的一次结果。网页每 5 分钟重读一次快照，收藏仅存本机。</p><div class="links">'+external('https://www.kaggle.com/progression/competitions','Kaggle 奖牌规则')+'</div>','排名方法')
}
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(tm);tm=setTimeout(()=>$('#toast').style.display='none',2600)}
async function sync(manual=false){
 if(busy)return;busy=true;$('#reload').classList.add('spin')
 try{
 const r=await fetch('./snapshot.json?v='+(manual?Date.now():Math.floor(Date.now()/300000)),{cache:'no-store'});if(!r.ok)throw Error()
 const d=await r.json();if(!d.items?.length)throw Error()
 const changed=snap&&snap.updated!==d.updated
 snap=d;draw()
 if(changed&&panel.open&&openId){const c=snap.items.find(i=>i.id===openId);if(c)detail(c);else panel.close()}
 if(changed||manual)toast(changed?'已获取新榜单':'已读取当前最新快照')
 if(!panel.open&&location.hash)detail(d.items.find(c=>c.slug===location.hash.slice(1)))
 }catch{$('#message').textContent=snap?'暂时无法同步，已保留现有数据。':'暂时无法获取比赛，请点击刷新重试。';if(!snap)$('#rows').innerHTML='<div class="empty"><button id="retry">重新加载</button></div>'}
 finally{busy=false;$('#reload').classList.remove('spin')}
}
function goTab(t){tab=t;$('#q').value='';draw()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.dataset.star){
 const id=+b.dataset.star;saved.has(id)?saved.delete(id):saved.add(id)
 try{localStorage.setItem('sl-k-favs',JSON.stringify([...saved]))}catch{toast('关注仅在本次打开期间有效')}
 draw();if(panel.open)b.outerHTML=star(snap.items.find(c=>c.id===id));return
 }
 if(b?.dataset.tab)return goTab(b.dataset.tab)
 if(b?.id==='favorites')return goTab(tab==='stars'?'medal':'stars')
 if(['criteria','explain'].includes(b?.id))return rules()
 if(['reload','retry'].includes(b?.id))return sync(true)
 if(b?.id==='close'||e.target===panel)return panel.close()
 if(e.target.closest('a'))return
 const row=e.target.closest('article');if(row){const c=snap.items.find(x=>x.id===+row.dataset.id);history.replaceState(null,'','#'+c.slug);detail(c)}
})
panel.onclose=()=>{openId=null;history.replaceState(null,'',location.pathname)}
$('#q').oninput=draw;$('#order').onchange=draw
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
setInterval(()=>{if(!document.hidden)sync()},300000)
sync()
