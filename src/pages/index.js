const {book,alternatives,groups,invalidGroup,picture,ingredient,nutrients,s,seq,add,today,plan,label,format,aero,parts,names,keys,done,mark,rnd,sum,energy,mac}=require('../logic')
const fields=[
 ['sex','性别',['男生','女生'],['m','f']],
 ['pace','力量节奏',['练一休一','练二休一','练三休一'],[1,2,3]],
 ['place','场地',['健身房','居家']],
 ['cardio','有氧',['快走','爬楼','慢跑','骑车']],
 ['freq','每周有氧',['6 次','3 次','关闭'],[6,3,0]],
 ['protein','蛋白质 g/kg',['1.5','1.6','1.7','1.8'],[1.5,1.6,1.7,1.8]],
 ['high','每 10 天高碳 g/kg',['5','6','7','关闭'],[5,6,7,0]]]
const setMark=(date,k,v)=>{s.checks[date+'-'+k]=v}
const firstMeal=p=>[0,1,2,3].find(k=>!mark(p,k))||0
const shortDate=d=>Number(d.slice(5,7))+'月'+Number(d.slice(-2))+'日'
const scrollTop=()=>tt.pageScrollTo({scrollTop:0,duration:0})
Page({
 data:{tab:0,tabs:['计划','餐单','训练','设置'],icons:['home','meal','gym','prefs'],i:0,all:false,more:false,open:0,showShop:false,showMacros:false,editing:false},
 onLoad(){this.history={};this.swapHistory={};this.refresh(0,0,true)},
 refresh(i,tab,rebuild=false){
 if(rebuild||!this.plans)this.plans=seq(30).map(plan)
 const p=this.plans[i],date=p.date,first=Math.min(23,Math.floor(i/7)*7)
 const days=this.plans.map((q,j)=>({j,date:q.date.slice(5).replace('-','/'),day:q.date.slice(-2),week:'日一二三四五六'[new Date(q.date).getUTCDay()],title:['胸肩','背肩','腿腹',q.minutes?'有氧':'休息'][q.part],high:q.hi,done:done(q)}))
 const list=keys(p),count=list.filter(k=>mark(p,k)).length
 const mealCount=[0,1,2,3].filter(k=>mark(p,k)).length
 const jobs=p.ex.map(([name,reps],k)=>({name,reps,k:k+6,ok:mark(p,6+k)}))
 const tasks=jobs.length?jobs:[{name:'放松肩髋',reps:'5 分钟',k:4,ok:mark(p,4)}]
 if(p.minutes)tasks.push({name:s.cardio,reps:p.minutes+' 分钟',k:5,ok:mark(p,5)})
 const finished=tasks.filter(t=>t.ok).length
 const menu=p.err?[]:p.meals.map((a,k)=>({k,name:names[k],title:p.titles[k],...p.recipes[k],img:picture(a[k===1||k===2?2:0][0]),items:a.filter(x=>x[1]>0).map(ingredient),totals:nutrients(a),kcal:Math.round(energy(sum(a))),mac:mac(sum(a)),ok:mark(p,k)}))
 const changes={prefCount:Object.keys(s.preferences).length,i,tab,all:false,days,week:days.slice(first,first+7),date,shortDate:shortDate(date),kg:s.kg,start:s.start,end:add(s.start,29),target:s.target,
 fields:fields.map(([key,name,opts,vals])=>({key,name,opts,n:(vals||opts).indexOf(s[key])})),
 title:parts[p.part],kind:label(p),aero:aero(p),done:done(p),count,total:list.length,progress:Math.round(100*(finished+mealCount)/(tasks.length+(p.err?0:4))),
 stats:[p.kcal,...p.macro].map((v,k)=>({name:['热量','碳水','蛋白质','脂肪'][k],val:rnd(v),unit:k?'g':'kcal'})),
 warn:p.err||(p.kcal<1500?'热量偏低，请核实个人需要。':''),
 mealCount,meals:menu,finished,tasks,rest:!p.ex.length,err:p.err,canUndo:!!this.history[date],canRestore:this.swapHistory[date]!==undefined,
 nextMeal:p.err?'查看提示':mealCount===4?'全部完成':names[firstMeal(p)]+' · '+p.titles[firstMeal(p)],
 nextJob:finished===tasks.length?'全部完成':tasks.find(t=>!t.ok).name}
 if(i!==this.data.i||tab!==this.data.tab||rebuild){changes.open=firstMeal(p);changes.showMacros=false}
 this.setData(changes)
 },
 page(e){
 const tab=+e.currentTarget.dataset.t
 this.setData({showShop:false,all:false})
 this.refresh(this.data.i,tab);scrollTop()
 },
 select(i){if(i>=0&&i<30){this.refresh(i,this.data.tab);scrollTop()}},
 day(e){this.select(+e.currentTarget.dataset.i)},
 expand(){this.setData({all:!this.data.all})},
 touchStart(e){this.point=e.touches[0]},
 touchEnd(e){if(!this.point||!e.changedTouches.length)return
 const end=e.changedTouches[0],dx=end.clientX-this.point.clientX,dy=end.clientY-this.point.clientY
 this.point=null
 if(Math.abs(dx)>42&&Math.abs(dx)>1.6*Math.abs(dy))this.select(Math.min(29,Math.max(0,this.data.i+(dx<0?7:-7))))
 },
 editPrefs(){
 this.foodSearch="";this.draft={...s.preferences}
 this.setData({editing:true,mode:1,preferenceOffset:0})
 this.drawPrefs()
 },
 drawPrefs(){
 const choices=groups.map(([label,items])=>({label,items:items.filter(n=>n.includes(this.foodSearch)).map(name=>({name,img:picture(name),value:this.draft[name]||0}))})).filter(g=>g.items.length)
 const values=Object.values(this.draft)
 this.setData({choices,likes:values.filter(x=>x===1).length,dislikes:values.filter(x=>x===-1).length})
 },
 mode(e){this.setData({mode:+e.currentTarget.dataset.mode})},
 choose(e){
 const name=e.currentTarget.dataset.name
 const mode=this.data.mode
 if(this.draft[name]===mode)delete this.draft[name]
 else this.draft[name]=mode
 if(name==='鸡蛋'&&this.draft[name]===-1)this.draft['蛋清']=-1
 if(name==='蛋清'&&this.draft[name]!==-1&&this.draft['鸡蛋']===-1)delete this.draft['鸡蛋']
 this.drawPrefs()
 },
 clearPrefs(){this.draft={};this.drawPrefs()},
 cancelPrefs(){this.setData({editing:false})},
 applyPrefs(){
 const missing=invalidGroup(this.draft)
 if(missing){tt.showToast({title:missing+'至少保留一种',icon:'none'});return}
 s.preferences={...this.draft};s.selected={}
 this.history={};this.swapHistory={}
 this.setData({editing:false})
 this.refresh(this.data.i,1,true);scrollTop()
 },
 moveDate(e){this.select(this.data.i+Number(e.currentTarget.dataset.step))},
 info(){tt.showModal({title:'使用说明',content:'谷物按干重，面包和馒头按成品重，肉菜按生重。营养为估算值，不含额外调料。偏好仅本次有效，不能用于过敏原筛查。\n\n计划供有训练基础的成人参考。先热身 5–10 分钟，疼痛或头晕时停止训练。',showCancel:false})},
 copyRecipe(e){
 const {k,kind}=e.currentTarget.dataset
 const dish=this.data.meals[k],url=dish&&dish[kind]
 if(!url||!['video','source'].includes(kind))return
 const fail=()=>tt.showModal({title:kind==='video'?'在抖音搜索菜名':'在美食天下搜索',content:kind==='video'?dish.title:dish.original,showCancel:false})
 if(!tt.setClipboardData)return fail()
 tt.setClipboardData({data:url,success:()=>tt.showToast({title:'已复制，请在浏览器打开',icon:'none'}),fail})
 },
 browse(){
 const {i,open}=this.data
 this.catalog=alternatives(i,open,this.plans[i])
 this.setData({browsing:true,videoOnly:false,results:this.catalog,search:'',slot:names[open]})
 },
 filter(e){this.filterList(e.detail.value.trim(),this.data.videoOnly)},
 videos(){this.filterList(this.data.search,!this.data.videoOnly)},
 filterList(search,videoOnly){
 const results=this.catalog.filter(r=>(!videoOnly||r.video)&&(r.title+r.method+r.ingredients+(r.video?'抖音视频':'')).includes(search))
 this.setData({search,videoOnly,results})
 },
 findFood(e){this.foodSearch=e.detail.value.trim();this.drawPrefs()},
 cancelBrowse(){this.setData({browsing:false})},
 remember(){
 const d=this.data.date
 this.swapHistory[d]={index:s.swaps[d]||0,selected:s.selected[d],marks:seq(4).map(k=>mark(this.plans[this.data.i],k))}
 },
 replace(e){
 const {date,i,open}=this.data
 const next=+e.currentTarget.dataset.id
 const choice=this.catalog.find(r=>r.id===next)
 if(!choice||choice.current){this.cancelBrowse();return}
 const apply=()=>{
 this.remember()
 const selections=this.plans[i].rows.slice()
 selections[open]=book[open][next]
 s.selected[date]=selections
 setMark(date,open,false)
 delete this.history[date]
 this.plans[i]=plan(i)
 this.setData({browsing:false,showMacros:false})
 this.refresh(i,1)
 tt.showToast({title:'已换'+names[open],icon:'none',duration:750})
 }
 if(mark(this.plans[i],open))tt.showModal({title:'更换已打卡的餐食？',content:'将取消这餐的打卡。',success:r=>{if(r.confirm)apply()}})
 else apply()
 },
 nutrition(){
 const showMacros=!this.data.showMacros
 this.setData({showMacros},()=>{
 if(!showMacros||!tt.createSelectorQuery)return
 const query=tt.createSelectorQuery()
 query.select('.inside').boundingClientRect()
 query.select('.dock').boundingClientRect()
 query.selectViewport().scrollOffset()
 query.exec(res=>{
 if(!res||!res[0]||!res[1]||!res[2])return
 const [table,bar,view]=res
 const distance=Math.min(table.top-12,table.bottom-bar.top+18)
 if(distance>0)tt.pageScrollTo({scrollTop:view.scrollTop+distance,duration:200})
 })
 })
 },
 fold(e){let k=+e.currentTarget.dataset.k;this.setData({open:this.data.open===k?-1:k,showMacros:false})},
 more(){this.setData({more:!this.data.more})},
 change(e){
 const k=e.currentTarget.dataset.k,v=e.detail.value
 let i=this.data.i
 if(k==='start'||k==='end'){s.start=k==='start'?v:add(v,-29);i=k==='start'?0:29}
 else if(k==='kg'||k==='target'){
 if(k==='target'&&v==='')s.target=''
 else if(k==='kg'?+v>=30&&+v<=250:+v>=1000&&+v<=6000)s[k]=k==='kg'?rnd(+v):Math.round(+v)
 else {tt.showToast({title:k==='kg'?'体重 30–250 kg':'热量 1000–6000',icon:'none'});this.setData({[k]:''})}
 }else{const f=fields.find(x=>x[0]===k);s[k]=(f[3]||f[2])[+v]}
 this.history={}
 this.refresh(i,this.data.tab,true)
 },
 check(e){
 const {date,i,tab}=this.data,p=this.plans[i],k=e.currentTarget.dataset.k
 const ids=keys(p).concat(p.ex.map((_,n)=>6+n))
 if(k==='all'){
 if(done(p)){
 const prev=this.history[date]
 if(!prev)return
 ids.forEach(j=>setMark(date,j,prev[j]));delete this.history[date]
 }else{
 const prev={};ids.forEach(j=>{prev[j]=mark(p,j);setMark(date,j,true)})
 this.history[date]=prev
 }
 }else{
 delete this.history[date]
 setMark(date,k,!mark(p,k))
 if(+k>=6)setMark(date,4,p.ex.every((_,j)=>mark(p,j+6)))
 }
 this.refresh(i,tab)
 },
 swap(e){
 const {i,date}=this.data,restore=e.currentTarget.dataset.restore
 const apply=()=>{
 if(restore){
 const old=this.swapHistory[date]
 s.swaps[date]=old.index;s.selected[date]=old.selected
 old.marks.forEach((v,k)=>setMark(date,k,v))
 delete this.swapHistory[date]
 }else{
 this.remember()
 s.swaps[date]=(s.swaps[date]||0)+1
 delete s.selected[date]
 }
 delete this.history[date]
 this.setData({showMacros:false})
 this.plans[i]=plan(i);this.refresh(i,1)
 tt.showToast({title:restore?'已还原':'已换餐单',icon:'none',duration:800})
 }
 if(!restore&&this.data.mealCount)tt.showModal({title:'更换全天餐单？',content:'已打卡的餐食也会更换，打卡保留。',success:r=>{if(r.confirm)apply()}})
 else apply()
 },
 shop(){
 let o={};this.plans[this.data.i].meals.forEach(a=>a.forEach(([n,g])=>{if(g)o[n]=(o[n]||0)+g}))
 this.setData({shopping:Object.keys(o).map(n=>({name:n,g:o[n],img:picture(n)})),showShop:true})
 },
 close(){this.setData({showShop:false,all:false})},
 noop(){}
})
