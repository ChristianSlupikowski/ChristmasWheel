const $=s=>document.querySelector(s), tau=Math.PI*2
const canvas=$('#disc'), ctx=canvas.getContext('2d')
const cards=[...questions,...challenges]
const defaultNames=['Theresa','Christian','Anna','Daniel','Monika','Martin']
let state={names:[...defaultNames],used:[],demo:true}
try{state=JSON.parse(localStorage.getItem('fest1'))||state}catch{$('#warning').hidden=false}
if(state.demo)state.names=[...defaultNames]
function save(){
 try{localStorage.setItem('fest1',JSON.stringify(state))}catch{$('#warning').hidden=false}
}
function landscape(){
 const el=$('#forest'), c=el.getContext('2d'), w=el.width=innerWidth*2,h=el.height=innerHeight*2
 for(let i=0;i<w*h/8000;i++){
  c.fillStyle='rgba(255,244,204,'+Math.random()*.65+')'
  c.beginPath();c.arc(Math.random()*w,Math.random()*h,Math.random()*3+1,0,tau);c.fill()
 }
 for(let layer=0;layer<3;layer++){
  for(let x=0;x<w+120;x+=40+Math.random()*75){
   let size=(.08+.36*Math.abs(x/w-.5)*2)*h*(.5+Math.random()*.6)*(1-layer*.23)
   c.fillStyle=['#15534d','#093e39','#032d2c'][layer]
   for(let j=0;j<6;j++){
    let y=h-size+j*size*.14,b=size*(.08+j*.026)
    c.beginPath();c.moveTo(x,y);c.lineTo(x-b,y+size*.34);c.lineTo(x+b,y+size*.34);c.fill()
   }
  }
 }
}
landscape();window.addEventListener('resize',landscape)
function circle(radius,color,x=0,y=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fill()
}
function draw(){
 const names=state.names,n=names.length||6
 ctx.setTransform(1,0,0,1,600,600)
 const gold=ctx.createLinearGradient(0,-600,0,600)
 ;['#fff2bb','#d99c44','#ffdf91','#aa682c','#ffe59b'].forEach((v,i)=>gold.addColorStop(i/4,v))
 circle(595,gold);circle(583,'#67381d');circle(546,gold)
 for(let i=0;i<48;i++){
  ctx.save();ctx.rotate(i*tau/48);ctx.shadowColor='#ffad34';ctx.shadowBlur=15
  circle(9,'#fff6bb',0,-564);ctx.restore()
 }
 ctx.save();ctx.rotate(-Math.PI/2)
 for(let i=0;i<n;i++){
  let k=i===n-1&&n%2?3:i%3
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,536,-Math.PI/n,Math.PI/n);ctx.closePath()
  ctx.fillStyle=['#b92e40','#f9e6bd','#087064','#71415d'][k];ctx.fill()
  ctx.lineWidth=4;ctx.strokeStyle='#ffd38a';ctx.stroke()
  ctx.fillStyle=k===1?'#522b21':'#fff6dc';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+Math.min(67,1450/n)+'px Georgia'
  ctx.fillText(names[i]||'✦',332,0,340)
  if(n<=16){ctx.font='38px Georgia';ctx.fillText('✦',483,0)}
  ctx.rotate(tau/n)
 }
 ctx.restore()
 circle(135,'#73361c');circle(128,gold);circle(109,'#073e38')
 ctx.fillStyle='#ffde96';ctx.fillRect(-53,-6,106,65);ctx.fillRect(-62,-27,124,19)
 ctx.strokeStyle='#073e38';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(0,60);ctx.stroke()
 ctx.strokeStyle='#ffde96';ctx.lineWidth=9
 for(let s of [-1,1]){
  ctx.beginPath();ctx.moveTo(0,-29);ctx.bezierCurveTo(65*s,-25,30*s,-101,0,-29);ctx.stroke()
 }
 canvas.setAttribute('aria-label','Rad mit '+names.join(', '))
 $('#count').textContent=names.length
 $('#spin').textContent=names.length?'Rad drehen':'Namen hinzufügen'
}
draw()
for(const dialog of document.querySelectorAll('dialog')){
 let b=document.createElement('button');b.className='close';b.textContent='×';b.ariaLabel='Schließen'
 b.onclick=()=>dialog.close();dialog.append(b)
}
const input=$('input')
function renderList(){
 $('#list').replaceChildren()
 state.names.forEach((name,i)=>{
  let b=document.createElement('button');b.textContent=name+' ×';b.ariaLabel=name+' entfernen'
  b.onclick=()=>{state.names.splice(i,1);changed()}
  $('#list').append(b)
 })
 $('#demo').textContent=state.demo?'Die Standardnamen sind aktiv.':'Deine eigene Liste ist aktiv.'
 $('#switchNames').hidden=state.demo&&!state.customNames
 $('#switchNames').textContent=state.demo?'Eigene Liste wiederherstellen':'Standardnamen verwenden'
 $('#restoreNames').hidden=state.demo||!state.customNames
 $('#clear').hidden=!state.names.length
}
function changed(){
 state.demo=false;refreshNames()
}
function refreshNames(){
 save();renderList();angle=0;rotate();draw();input.setCustomValidity('')
}
$('#restoreNames').onclick=()=>{
 if(!confirm('Aktuelle Namen durch die gesicherte eigene Liste ersetzen?'))return
 state.names=state.customNames
 delete state.customNames
 changed()
}
$('#switchNames').onclick=()=>{
 if(state.demo){
  state.names=state.customNames
  delete state.customNames
 }else{
  if(state.customNames&&!confirm('Die bisher gesicherte eigene Liste durch die aktuelle Liste ersetzen?'))return
  state.customNames=state.names
  state.names=[...defaultNames]
 }
 state.demo=!state.demo
 refreshNames()
}
$('#people').onclick=()=>{renderList();$('#edit').showModal()}
$('#clear').onclick=()=>{
 if(state.demo||confirm('Alle Namen entfernen?')){state.names=[];changed()}
}
input.oninput=()=>input.setCustomValidity('')
$('form').onsubmit=e=>{
 e.preventDefault()
 let name=input.value.trim()
 if(!name||state.names.some(v=>v.toLowerCase()===name.toLowerCase())){
  input.setCustomValidity(name?'Dieser Name ist schon dabei.':'Bitte einen Namen eingeben.');input.reportValidity();return
 }
 state.names.push(name);input.value='';changed();input.focus()
}
function remaining(){return cards.filter(v=>!state.used.includes(v))}
function stats(){
 let n=remaining().length
 $('#stats').textContent=n?n+' von '+cards.length+' Karten übrig.':'Alle Karten gespielt! Aktiviere sie für eine neue Runde.'
 $('#reset').disabled=n===cards.length
}
$('#settings').onclick=()=>{stats();$('#prefs').showModal()}
$('#reset').onclick=()=>{
 if(confirm('Alle Fragen und Aufgaben wieder freigeben?')){state.used=[];save();stats();$('#prefs').close()}
}
let angle=0,drag=null,busy=false
function rotate(){canvas.style.transform='rotate('+angle+'rad)'}
function spin(direction=1){
 if(busy||drag)return
 const n=state.names.length,pool=remaining()
 if(!n)return $('#people').click()
 if(!pool.length)return $('#settings').click()
 busy=true
 for(let b of document.querySelectorAll('main button'))b.disabled=true
 let i=Math.floor(Math.random()*n),start=angle,target=-tau*i/n
 let delta=direction*(4*tau+((direction*(target-start)%tau)+tau)%tau)
 let t0=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?120:3400
 function frame(t){
  let p=Math.min(1,Math.max(0,(t-t0)/duration))
  angle=start+delta*(1-(1-p)**3);rotate()
  if(p<1)return requestAnimationFrame(frame)
  angle=target;rotate()
  let card=pool[Math.floor(Math.random()*pool.length)]
  state.used.push(card);save()
  $('#who').textContent=state.names[i]+', du bist dran!'
  $('#kind').textContent=questions.includes(card)?'FAMILIENFRAGE':'MINI-AUFGABE'
  $('#task').textContent=card
  busy=false
  for(let b of document.querySelectorAll('main button'))b.disabled=false
  $('#result').showModal()
 }
 requestAnimationFrame(frame)
}
$('#spin').onclick=()=>spin()
canvas.onpointerdown=e=>{
 if(busy||drag||e.button!==0)return
 let r=$('#wheel').getBoundingClientRect()
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:r.left+r.width/2,cy:r.top+r.height/2,total:0}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 let d=drag,x=d.x-d.cx,y=d.y-d.cy,u=e.clientX-d.cx,v=e.clientY-d.cy
 let step=Math.atan2(x*v-y*u,x*u+y*v)
 if(Math.hypot(x,y)<24||Math.hypot(u,v)<24)step=(u-x)/150
 angle+=step;d.total+=step;d.x=e.clientX;d.y=e.clientY;rotate()
}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 let sign=Math.sign(drag.total)||1;drag=null;spin(sign)
}
canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
