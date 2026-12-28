let app,timer
const main=document.querySelector('main')
const tt={
 pageScrollTo:()=>scrollTo(0,0),
 showToast({title,duration=1800}){
  const box=document.querySelector('aside')
  box.textContent=title
  clearTimeout(timer)
  timer=setTimeout(()=>box.textContent='',duration)
 },
 showModal({title,content,success}){
  const msg=title+'\n\n'+content
  if(success)success({confirm:confirm(msg)})
  else alert(msg)
 }
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function markup({tab,tabs,icons,i,all,more,open,showShop,showMacros,editing,browsing,prefCount,days,week,date,shortDate,kg,start,end,target,fields,title,kind,aero,done,count,total,progress,stats,warn,mealCount,meals,finished,tasks,rest,err,canUndo,canRestore,nextMeal,nextJob,shopping,mode,likes,dislikes,choices=[],results,slot,videoOnly}){
 return `/*MARKUP*/`
}
function Page(page){
 app=page
 app.setData=(changes,cb)=>{
  Object.assign(app.data,changes)
  const list=main.querySelector('.picklist')
  const y=list?.scrollTop||0
  const find=main.querySelector('[data-find]')
  const focus=find&&find===document.activeElement
  const next=document.createElement('template')
  next.innerHTML=markup(app.data)
  const newList=next.content.querySelector('.picklist')
  if(focus&&list&&newList&&Object.keys(changes).every(k=>['search','results','videoOnly','choices','likes','dislikes'].includes(k))){
   list.replaceChildren(...newList.childNodes)
   list.scrollTop=0
   for(const selector of ['.counter','.videoFilter']){
    const el=main.querySelector(selector)
    if(el)el.replaceWith(next.content.querySelector(selector))
   }
  }else{
   main.replaceChildren(next.content)
   if(newList)newList.scrollTop=y
   const q=main.querySelector('[data-find]')
   if(q)q.value=app.data.editing?app.foodSearch:app.data.search
  }
  if(cb)cb()
 }
}
function eventFor(el){return {currentTarget:el,detail:{value:el.value}}}
main.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(!el||el.disabled)return
 app[el.dataset.act](eventFor(el))
})
main.addEventListener('keydown',e=>{
 if(e.target.matches('[role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
})
main.addEventListener('input',e=>{
 const name=e.target.dataset.find
 if(name&&!e.isComposing)app[name](eventFor(e.target))
})
main.addEventListener('compositionend',e=>{
 if(e.target.dataset.find)app[e.target.dataset.find](eventFor(e.target))
})
main.addEventListener('change',e=>{
 if(!e.target.dataset.k)return
 if(e.target.type==='date'&&!e.target.checkValidity()||e.target.type==='date'&&!e.target.value){app.setData({});return}
 app.change(eventFor(e.target))
})
main.addEventListener('touchstart',e=>{if(e.target.closest('.week'))app.touchStart(e)},{passive:true})
main.addEventListener('touchend',e=>{if(app.point)app.touchEnd(e)},{passive:true})
