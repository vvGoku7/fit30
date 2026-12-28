const seq=n=>Array.from({length:n},(_,i)=>i),pad=x=>String(x).padStart(2,'0'),rnd=x=>Math.round(x*10+1e-9)/10,key='xunlian30v1'
const now=new Date(),iso=d=>d.toISOString().slice(0,10),today=iso(new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))),add=(d,i)=>iso(new Date(Date.parse(d)+86400000*i))
let s={kg:80,sex:'m',start:today,pace:2,protein:1.6,high:5,place:'健身房',freq:6,cardio:'快走',target:'',checks:{},swaps:{},log:{}},stored=true
const foods={
红薯:[20.1,1.6,.1],土豆:[17.5,2,.1],燕麦片:[66,13,7],全麦馒头:[47,7,1.5],大米:[78,7,.7],糙米:[76,7.5,2.7],玉米粒:[19,3.2,1.2],意面干:[75,13,1.5],
鸡蛋:[.7,12.6,9.5],蛋清:[.7,11,.2],鸡胸肉:[0,23,2.5],瘦牛肉:[0,21,5],鸡腿肉:[0,20,5],虾仁:[.2,20,.6],鳕鱼:[0,18,.7],里脊肉:[0,21,4],
番茄:[3.9,.9,.2],西兰花:[6.6,2.8,.4],小白菜:[2.2,1.5,.2],黄瓜:[3.6,.7,.1],菠菜:[3.6,2.9,.4],彩椒:[6,1,.3],生菜:[2.9,1.4,.2],西葫芦:[3.1,1.2,.3],
蓝莓:[14.5,.7,.3],苹果:[13.8,.3,.2],橙子:[11.8,.9,.1],草莓:[7.7,.7,.3],低脂牛奶:[5,3.4,1.5],菜籽油:[0,0,100],橄榄油:[0,0,100]}
const energy=a=>4*a[0]+4*a[1]+9*a[2],sum=items=>[0,1,2].map(j=>items.reduce((v,[n,g])=>v+foods[n][j]*g/100,0))
const parts=['胸肩手臂','背肩手臂','腿腹','力量休息'],names=['早餐','午餐','晚餐','加餐']
const gym=[['哑铃卧推','上斜哑铃推胸','哑铃侧平举','绳索下压'],['高位下拉','坐姿划船','反向飞鸟','哑铃弯举'],['杯式深蹲','哑铃罗马尼亚硬拉','臀桥','死虫式']]
const home=[['上斜俯卧撑','水瓶地板卧推','水瓶侧平举','窄距墙壁俯卧撑'],['背包俯身划船','单臂背包划船','俯身反向飞鸟','水瓶弯举'],['椅子深蹲','背包髋铰链','臀桥','死虫式']]
const book=require('./recipes')
const extra=require('./extra')
const foodNames=Object.keys(foods)
const groups=[
 ['主食',foodNames.slice(0,8)],['肉类与海鲜',foodNames.slice(10,16)],
 ['蔬菜',foodNames.slice(16,24)],['水果',foodNames.slice(24,28)],
 ['食用油',foodNames.slice(29)],['蛋奶与豆浆',['鸡蛋','蛋清','低脂牛奶']]
]
extra.forEach((items,k)=>{
 Object.assign(foods,items)
 groups[k][1].push(...Object.keys(items))
 foodNames.push(...Object.keys(items))
})
s.selected={}
s.preferences={}
const available=(n,p=s.preferences)=>p[n]!==-1&&!(n==='蛋清'&&p['鸡蛋']===-1)
function fits(row,p=s.preferences){
 return (!row.needsEgg||available('鸡蛋',p))&&row.slice(0,-1).every(n=>available(n,p))
}
function invalidGroup(p){
 const blocked=groups.slice(0,5).find(([_,a])=>a.every(n=>!available(n,p)))
 if(blocked)return blocked[0]
 const empty=book.findIndex(rows=>!rows.some(row=>fits(row,p)))
 return empty<0?'':(empty===1?'正餐':names[empty])+'食谱'

}
const picture=n=>'/food/'+foodNames.indexOf(n)+'.png'
function nutrients(a){
 const [carb,protein,fat]=sum(a).map(rnd)
 return {carb,protein,fat}
}
function ingredient([name,g]){
 return {name,g,img:picture(name),...nutrients([[name,g]])}
}
function compute(i,options){
let date=add(s.start,i),check=(i+1)%10===0,hi=check&&+s.high>0,w=+s.kg,m=s.sex==='m',base=[w*(hi?+s.high:m?2.5:2),w*s.protein,w*(m?.6:.8)],macro=base.slice()
let impossible=false
if(s.target){let diff=(+s.target-energy(macro))/13;macro[0]+=diff*2.25;macro[2]+=diff*4/9
if(macro[2]<.4*w||macro[0]<0||macro[2]>base[2]+55){impossible=true;macro=base.slice()}}
let kcal=Math.round(energy(macro)),cycle=+s.pace+1,part=i%cycle===cycle-1?3:(i-Math.floor(i/cycle))%3
let week=Math.floor(i/7)*7,off=seq(7).reverse().find(k=>(week+k)%cycle===cycle-1),aer=+s.freq===6?i%7!==off:+s.freq===3&&[0,2,4].includes(i%7)
let minutes=aer?(i<3?20:i<10?30:i<20?35:40):0
let sets=i<10?2:i<27?3:2,ex=part===3?[]:(s.place==='居家'?home:gym)[part].map((n,k)=>[n,sets+' 组 × '+(n==='死虫式'?'每侧 8':n.startsWith('单臂')?'每侧 10':k<2?'8–12':'12–15')+' 次'])
const j=i+11*(s.swaps[date]||0),scale=Math.min(1,w/75)
const chosen=options||s.selected[date]||[]
const used=new Set()
function select(k){
 const recipes=book[k],pos=k===1?2*j:k===2?2*j+1:j
 if(chosen[k])return chosen[k]
 const valid=recipes.filter(a=>fits(a))
 const fit=valid.filter(a=>k!==2||!used.has(a[1])||!Object.keys(s.preferences).length)
 const pool=fit.length?fit:valid
 const liked=pool.filter(a=>a.some(n=>s.preferences[n]===1&&!used.has(n)))
 const picks=liked.length&&j%3!==2?liked:pool
 if(picks.length)return picks[(pos+k*Math.floor(j/30))%picks.length]
 return null
}
const rows=seq(4).map(k=>{const row=select(k);if(row)row.forEach(n=>used.add(n));return row})
if(rows.includes(null))return {date,check,hi,base,macro,kcal,part,minutes,ex,rows,meals:[],recipes:[],titles:[],err:'没有符合偏好的食谱，请调整饮食偏好。'}
const [breakfast,lunch,dinner,snack]=rows
const eggs=available('鸡蛋')?[['鸡蛋',w>=70?100:50]]:[]
if(available('蛋清'))eggs.push(['蛋清',66])
const morning=eggs
const fruit=snack[0],milk=snack[1]&&available(snack[1])?[[snack[1],Math.round(180*scale)]]:[]
const oils=groups[4][1].filter(n=>available(n))
const preferred=oils.filter(n=>s.preferences[n]===1)
const oilOptions=preferred.length&&j%3!==2?preferred:oils
const carbs=[breakfast[0],lunch[0],dinner[0]]
const meat=[lunch[1],dinner[1]]
const all=a=>[].concat(...a)
let left,protein,oil,meals
// 海鲜也含碳水，主食也含蛋白质。先迭代分配，再统一取整。
function balance(){
 const fixed=[[...morning,[breakfast[1],100]],[[lunch[2],150]],[[dinner[2],150]],[[fruit,Math.round(150*scale)],...milk]]
 const base=sum(all(fixed))
 const needC=macro[0]-base[0],needP=macro[1]-base[1]
 left=needC
 for(let pass=0;pass<5;pass++){
  meals=fixed.map(a=>a.slice())
  const extra=left>195?left-190:0
  const portions=[.23,.4,.37].map((r,k)=>r*(left-extra)+extra*[.16,.3,.27][k])
  if(extra>0)portions.push(extra*.27)
  // 高碳日把大份薯类超出的碳水分给现有主食，保留菜谱原料。
  const room=carbs.map((n,k)=>foods[n][0]*(k===0?3:4)-portions[k])
  const spare=room.reduce((v,x)=>v+Math.max(0,x),0)
  const excess=room.reduce((v,x)=>v+Math.max(0,-x),0)
  room.forEach((r,k)=>{portions[k]+=r<0?r:r*Math.min(excess,spare)/(spare||1)})
  if(excess>spare)portions[3]=(portions[3]||0)+excess-spare
  let grainP=0
  portions.forEach((amount,k)=>{
   let n=carbs[k]
   if(!n){
    const dense=['全麦馒头','大米','黑米','燕麦片','米粉干'].concat(groups[0][1]).filter(t=>available(t)&&foods[t][0]>=45)
    n=dense[k===3?0:1]||dense[0]||n||carbs[0]
   }
   const grams=Math.round(amount*100/foods[n][0])
   grainP+=grams*foods[n][1]/100
   meals[k].unshift([n,grams])
  })
  protein=needP-grainP
  let meatC=0
  meat.forEach((n,k)=>{
   const grams=Math.round(protein*50/foods[n][1])
   meals[k+1].push([n,grams])
   meatC+=grams*foods[n][0]/100
  })
  if(Math.abs(left-(needC-meatC))<.01)break
  left=needC-meatC
 }
 oil=Math.round(macro[2]-sum(all(meals))[2])
}
balance()
if(oil<0&&morning.length&&morning[0][0]==='鸡蛋'&&morning[0][1]===100){morning[0][1]=50;balance()}
if(oil<0&&milk.length){milk[0][1]=Math.round(milk[0][1]*.5);balance()}
if(oil<0&&!breakfast.needsEgg&&morning.length>1){morning.shift();balance()}
if(oil>1)meals[1].push([oilOptions[j%oilOptions.length],Math.floor(oil/2)])
if(oil>0)meals[2].push([oilOptions[(j+1)%oilOptions.length],Math.ceil(oil/2)])
let err=impossible?'自定热量与当天公式相差过大，已显示原公式并暂停配餐。请调整热量、关闭高碳或清空自定值。':kcal<1000?'公式结果不足 1,000 千卡，已暂停配餐。请营养师评估能量需求。':left<35||protein<15||oil< -1||oil>85||Math.max(...[].concat(...meals).map(x=>x[1]))>650?'当前目标无法合理拆成这份菜单，请调整热量、蛋白质或高碳设置。':''
const recipes=rows.map(row=>row.info)
const titles=recipes.map(r=>r.title)
return {date,check,hi,base,macro,kcal,part,minutes,ex,meals,titles,recipes,rows,err}}
function plan(i){
 const initial=compute(i)
 if(!initial.meals.length||!initial.err||initial.kcal<1000||initial.err.startsWith('自定'))return initial
 for(let n=0;n<20;n++){
  const options=initial.rows.slice()
  const valid=book[1].filter(row=>fits(row))
  if(!valid.length)break
  options[1]=valid[(i+n)%valid.length]
  options[2]=valid[(i+n+7)%valid.length]
  const alt=compute(i,options)
  if(!alt.err)return alt
 }
 return initial
}
function alternatives(i,k,p){
 const list=[]
 book[k].forEach((row,id)=>{
  if(!fits(row))return
  const options=p.rows.slice()
  options[k]=row
  const candidate=compute(i,options)
  if(candidate.err||(candidate.meals[k][0][0]!==row[0]&&k!==3))return
  if(candidate.titles.some((v,j)=>j!==k&&v!==p.titles[j]))return
  const a=candidate.meals[k],recipe=candidate.recipes[k]
  const current=p.rows[k].join()===row.join()
  list.push({id,video:!!recipe.video,title:recipe.title,method:recipe.method,ingredients:a.map(t=>t[0]).join(' · '),kcal:Math.round(energy(sum(a))),img:picture(a[k===1||k===2?2:0][0]),current,liked:row.some(n=>s.preferences[n]===1)})
 })
 return list.sort((a,b)=>Number(b.liked)-Number(a.liked))
}
const format=items=>items.filter(x=>x[1]>0).map(([n,g])=>n+' '+g+' g').join(' · '),mac=a=>['碳水','蛋白质','脂肪'].map((n,k)=>n+' '+rnd(a[k])+' g').join(' / '),label=p=>p.hi?'高碳日':p.check?'复盘日':'常规日',aero=p=>p.minutes?s.cardio+' '+p.minutes+' 分钟':'有氧休息'
function mark(p,k){return !!s.checks[p.date+'-'+k]}
function keys(p){return [...(p.err?[]:[0,1,2,3]),4,...(p.minutes?[5]:[])]}
function done(p){return keys(p).every(k=>mark(p,k))}
module.exports={book,alternatives,groups,invalidGroup,picture,ingredient,nutrients,s,seq,add,today,plan,label,format,aero,parts,names,keys,done,mark,rnd,sum,energy,mac}
