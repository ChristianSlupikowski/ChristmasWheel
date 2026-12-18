// Sonderrunden teilen sich den lokalen Spielstand mit dem Rad.
const games=[
 ['🎵','Lieder raten','Eine Person summt. Wer zuerst den Titel erkennt, gewinnt. Bleibt das Lied 30 Sekunden unerkannt, gewinnt die summende Person.',()=>secret('Summe',songs)],
 ['⏱️','Zehn Sekunden','Gebt das Gerät reihum. Startet die unsichtbare Uhr und stoppt sie nach genau zehn Sekunden. Die kleinste Abweichung gewinnt.',()=>timing(false)],
 ['💬','Kategorien-Duell','Nennt reihum passende Begriffe. Wer etwas wiederholt oder fünf Sekunden braucht, scheidet aus. Gebt nach jeder Runde eine neue Kategorie vor.',categories],
 ['🎭','Pantomime','Eine Person spielt ohne Worte. Wer zuerst richtig rät, gewinnt. Nach 30 Sekunden ohne Treffer gewinnt die darstellende Person.',()=>secret('Zeige',['Schneeschaufeln','Rentier auf Glatteis','Kaminfeger','Geschenk einpacken','Schlittenfahrt','Plätzchen ausstechen','Schneeballschlacht'])],
 ['🔢','Schätzmeister','Gebt eure Schätzungen verdeckt nacheinander ein. Wer der Lösung am nächsten kommt, gewinnt.',estimate],
 ['🤐','Verbotenes Wort','Antwortet reihum in ganzen Sätzen. Wer „Ja“ oder „Nein“ sagt oder zu lange zögert, scheidet aus.',forbidden],
 ['⚡','Reaktionstest','Tippt erst, wenn das Feld grün ist. Der schnellste gültige Versuch gewinnt. Ein Frühstart kostet den Versuch.',()=>timing(true)],
 ['🔤','Buchstabensalat','Entwirrt das Weihnachtswort. Ruft die Lösung laut in die Runde. Der erste richtige Zuruf gewinnt.',scramble],
 ['🎁','Geschenkepoker','Wählt nacheinander je ein Päckchen. Erst am Ende erfahrt ihr, wer den goldenen Stern gefunden hat.',gifts],
 ['🖐️','Finger-Roulette','Legt je einen Finger auf das Feld und haltet ihn ruhig. Nach drei Sekunden leuchtet der Gewinnerfinger golden. Ohne Multitouch könnt ihr stattdessen losen.',fingers],
 ['🧠','Wichtelgedächtnis','Prägt euch nacheinander eine Symbolfolge ein. Tippt sie danach aus dem Gedächtnis nach. Jeder richtige Platz zählt.',memory],
 ['🎯','Punktlandung','Stoppt den wandernden Stern möglichst genau in der Mitte. Wer den geringsten Abstand hat, gewinnt.',aim],
 ['🥁','Trommelwirbel','Tippt nacheinander fünf Sekunden lang so oft wie möglich auf die Trommel. Die meisten Treffer gewinnen.',drum],
 ['🎲','Würfelglück','Würfelt reihum bis zu dreimal. Behaltet euren Wurf oder riskiert ihn für einen neuen. Der höchste Wert gewinnt.',dice],
 ['🎄','Baumschmuck','Ab „Bereit“ habt ihr jeweils 5 Sekunden zum Zählen. Nur ⭐ zählt, 🌟 zählt nicht. Danach verschwindet das Feld und ihr gebt euren Tipp ab. Die beste Schätzung gewinnt.',stars],
 ['🧮','Kopfrechnen','Alle rechnen gleichzeitig ohne Hilfsmittel. Wer zuerst das richtige Ergebnis ruft, gewinnt.',mathGame],
 ['🧳','Mein Weihnachtssack','Wiederholt reihum die ganze Packliste in der richtigen Reihenfolge und fügt einen Gegenstand hinzu. Bei einem Fehler scheidet ihr aus.',()=>elimination(()=> 'Ich packe in meinen Sack …',12)],
 ['🎤','Reimduell','Findet reihum neue Reime auf das angezeigte Wort. Wiederholungen und Zeitüberschreitungen kosten euch den Platz.',()=>elimination(()=> 'Reimt euch auf „'+rhyme+'“',7)],
 ['🔎','Blitzsuche','Zeigt gleichzeitig auf einen passenden Gegenstand im Raum. Wer zuerst einen gültigen Treffer zeigt, gewinnt. Bleibt dabei an eurem Platz.',()=>manual(pick(['Etwas mit einem Stern','Etwas Rundes aus Holz','Etwas mit drei Farben','Etwas mit einem Buchstaben','Etwas, das Licht spiegelt','Etwas mit Streifen']))],
 ['🕵️','Ein Wort zu viel','Drei Wörter haben etwas gemeinsam. Wer zuerst den Außenseiter nennt und die Gemeinsamkeit erklärt, gewinnt.',odd]
]
const songs=['Stille Nacht','O Tannenbaum','Jingle Bells','Last Christmas','Kling, Glöckchen','Alle Jahre wieder','Schneeflöckchen, Weißröckchen']
const pick=a=>a[Math.floor(Math.random()*a.length)]
const range=n=>Array.from({length:n},(_,i)=>i)
function shuffle(a){
 const b=[...a]
 for(let i=b.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[b[i],b[j]]=[b[j],b[i]]
 }
 return b
}
const party=$('#party'),stage=$('#stage'),prefs=$('#prefs')
party.querySelector('.close').remove()
prefs.insertAdjacentHTML('beforeend',`<hr>
<label><input type="checkbox" id="autoGames"> Automatische Sonderrunden</label>
<fieldset id="interval"><legend>Normale Drehungen dazwischen</legend>
<label>Mindestens<input type="number" inputmode="numeric" min="1" required id="minRounds"></label>
<label>Höchstens<input type="number" inputmode="numeric" min="1" required id="maxRounds"></label>
</fieldset>
<p id="rangeHint" role="status"></p>
<label><input type="checkbox" id="sound"> Klang bei Sonderrunden</label>
<p id="progress" role="status"></p>
<button id="resetGames">Minispiele zurücksetzen</button>
<button class="gold" id="now">Sonderrunde starten</button>`)
const fixedInterval=Number(state.frequency)
state.minRounds??=fixedInterval||3
state.maxRounds??=fixedInterval||5
state.frequency=state.frequency==='off'?'off':'range'
state.played??=[]
state.sound??=true
function schedule(){
 state.until=state.minRounds+Math.floor(Math.random()*(state.maxRounds-state.minRounds+1))
 save()
}
if(state.until==null)schedule()
const low=$('#minRounds'),high=$('#maxRounds'),autoGames=$('#autoGames')
function showInterval(){
 low.value=state.minRounds
 high.value=state.maxRounds
 autoGames.checked=state.frequency!=='off'
 $('#interval').disabled=!autoGames.checked
 $('#rangeHint').textContent=''
}
low.oninput=high.oninput=()=>{
 const min=low.valueAsNumber,max=high.valueAsNumber
 const valid=Number.isSafeInteger(min)&&Number.isSafeInteger(max)&&min>=1&&max>=min
 $('#rangeHint').textContent=valid?'': 'Nicht gespeichert. Gib ganze Zahlen ab 1 ein. Das Maximum darf nicht kleiner als das Minimum sein.'
 if(!valid||min===state.minRounds&&max===state.maxRounds)return
 state.minRounds=min
 state.maxRounds=max
 schedule()
}
autoGames.onchange=()=>{
 state.frequency=autoGames.checked?'range':'off'
 showInterval()
 schedule()
}
$('#sound').checked=state.sound
$('#sound').onchange=e=>{state.sound=e.target.checked;save()}
function gameProgress(){
 $('#progress').textContent=state.played.length+' von '+games.length+' Minispielen gespielt.'+(state.names.length<2?' Mindestens zwei Namen erforderlich.':'')
 $('#resetGames').disabled=!state.played.length
 $('#now').disabled=state.names.length<2
}
$('#resetGames').onclick=()=>{
 if(!confirm('Alle Minispiele wieder freigeben? Fragen und Aufgaben bleiben unverändert.'))return
 state.played=[]
 save()
 gameProgress()
}
$('#settings').addEventListener('click',()=>{
 showInterval()
 gameProgress()
 prefs.scrollTop=0
})
function specialDue(){
 return state.names.length>=2 && state.frequency!=='off' && state.until<=0
}
$('#now').onclick=()=>{
 prefs.close()
 if(specialDue())schedule()
 startGame()
}
let players,rhyme,timer,animation,audio
function chime(){
 if(!state.sound||!window.AudioContext)return
 try{
  audio??=new AudioContext()
  audio.resume().catch(()=>{})
  ;[523,659,784,1047].forEach((hz,i)=>{
   const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.12
   tone.frequency.value=hz;tone.connect(gain);gain.connect(audio.destination)
   gain.gain.setValueAtTime(.08,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.55)
   tone.start(t);tone.stop(t+.6)
  })
 }catch{}
}
function stopGame(){clearInterval(timer);cancelAnimationFrame(animation)}
party.onclose=()=>{if(!party.open)stopGame()}
$('#leave').onclick=()=>party.close()
function el(tag,text,cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;stage.append(e);return e
}
function page(title,body,icon){
 stopGame();stage.replaceChildren()
 if(icon)el('div',icon,'symbol')
 el('h2',title)
 if(body)el('p',body)
 party.scrollTop=0
}
function button(label,fn,cls='gold'){
 const b=el('button',label,cls);b.onclick=fn;return b
}
function startGame(){
 players=shuffle(state.names)
 rhyme=pick(['Haus','Stern','Licht','Schnee','Baum','Maus','Nacht'])
 if(state.played.length>=games.length)state.played=[]
 const id=pick(range(games.length).filter(i=>!state.played.includes(i)))
 state.played.push(id);save()
 const [icon,name,rules,play]=games[id]
 page(name,rules,icon)
 $('#leave').hidden=false
 button('Los geht’s',()=>play())
 party.showModal();chime()
}
function win(name,detail=''){
 page(name+' gewinnt!',(detail?detail+'\n\n':'')+'Du darfst direkt ein Geschenk öffnen!','🏆')
 $('#leave').hidden=true
 button('Zurück zum Rad',()=>party.close());chime()
}
function manual(question,answer){
 page(question)
 function choose(){
  if(answer)el('p',answer)
  el('p','Wer hat gewonnen?')
  players.forEach(n=>button(n,()=>win(n)))
 }
 if(answer)button('Lösung zeigen',e=>{e.currentTarget.remove();choose()})
 else choose()
}
function countdown(seconds,done){
 let end=performance.now()+seconds*1000
 const label=el('p',seconds+' s')
 timer=setInterval(()=>{
  const left=Math.max(0,Math.ceil((end-performance.now())/1000))
  label.textContent=left+' s'
  if(!left){stopGame();done()}
 },100)
 return label
}
function secret(verb,words){
 const actor=players[0]
 page(actor+' ist dran','Nur du darfst jetzt auf den Bildschirm schauen.')
 button('Geheimen Begriff zeigen',()=>{
  page(verb+' „'+pick(words)+'“','Merk dir den Begriff und verdecke ihn vor dem Start.')
  button('Verdecken und starten',()=>{
   page(actor+' legt los!')
   countdown(30,()=>win(actor))
   button('Erraten!',()=>manual('Richtig geraten!'))
  })
 })
}
function elimination(prompt,seconds){
 let active=players.slice()
 function turn(){
  const n=active[0]
  page(n,prompt(active.length))
  function fail(){
   active.shift()
   if(active.length===1)win(active[0]);else turn()
  }
  button('Zeit starten',e=>{
   e.currentTarget.remove()
   countdown(seconds,fail)
   button('Geschafft',()=>{active.push(active.shift());turn()})
   button('Ausgeschieden',fail,'')
  })
 }
 turn()
}
function categories(){
 const list=shuffle(['Biermarken','Städte','Weihnachtslieder','Obstsorten','Filme','Tiere','Getränke','Sportarten'])
 let i=0,left=players.length
 elimination(size=>{
  if(!left){i=(i+1)%list.length;left=size}
  left--
  return list[i]
 },5)
}
function forbidden(){
 let i=0
 const qs=shuffle(['Magst du Kekse?','Ist heute Montag?','Hast du Hunger?','Bist du wach?','Hast du ein Tier?','Ist Schnee kalt?','Trinkst du Kaffee?','Warst du brav?','Kennst du meinen Namen?','Magst du Geschenke?'])
 elimination(()=>qs[i++%qs.length],4)
}
// Jeder erhält einen Versuch. Bei Gleichstand entscheidet das Los.
function turns(play,format,solution=''){
 const results=[]
 function next(){
  const name=players[results.length]
  if(!name){
   const best=Math.max(...results.map(r=>r.score))
   if(best===-Infinity){page('Alle zu früh!');button('Noch einmal',()=>turns(play,format,solution));return}
   const tied=results.filter(r=>r.score===best)
   win(pick(tied).name,[solution,...results.map(r=>r.name+' · '+format(r.value)),tied.length>1?'Gleichstand – das Los hat entschieden.':''].filter(Boolean).join('\n').trim())
   return
  }
  page(name+' ist dran','Versuch '+(results.length+1)+' von '+players.length+' · Gerät weitergeben')
  button('Bereit',()=>{
   let finished=false
   play((score,value=score)=>{
    if(finished)return
    finished=true;results.push({name,score,value});next()
   },name)
  })
 }
 next()
}
function timing(reaction){
 turns((done,name)=>{
  page(name,reaction?'Warte auf Grün!':'Die Uhr läuft seit „Bereit“.')
  let start=reaction?null:performance.now()
  const b=button(reaction?'Warten …':'Stopp!',null,'signal')
  if(reaction)timer=setTimeout(()=>{
   b.classList.add('go');b.textContent='JETZT!';start=performance.now()
  },1500+Math.random()*3500)
  function hit(){
   if(start===null)return done(-Infinity,null)
   const ms=Math.round(performance.now()-start)
   done(reaction?-ms:-Math.abs(ms-10000),ms)
  }
  b.onpointerdown=e=>{e.preventDefault();hit()}
  b.onclick=e=>{if(e.detail===0)hit()}
 },v=>v===null?'Frühstart':reaction?v+' ms':(v/1000).toFixed(3).replace('.',',')+' s')
}
function guess(question,answer,icons){
 turns(done=>{
  function showInput(){
   page(icons?'Wie viele ⭐ waren es?':question)
   const f=el('form',''),input=document.createElement('input')
   input.type='number';input.inputMode='numeric';input.min=0;input.required=true;input.placeholder='Deine Zahl';input.autocomplete='off'
   f.append(input,button('Abgeben',null))
   f.onsubmit=e=>{e.preventDefault();let v=input.valueAsNumber;done(-Math.abs(v-answer),v)}
  }
  if(!icons)return showInput()
  page(question)
  countdown(5,showInput)
  const grid=el('div','')
  grid.style.cssText='font-size:clamp(16px,4svh,26px);display:grid;grid-template-columns:repeat(6,1fr)'
  for(const icon of icons){const s=document.createElement('span');s.textContent=icon;grid.append(s)}
 },String,'Lösung: '+answer)
}
function estimate(){
 const [q,a]=pick([['Wie viele Minuten haben 24 Tage?',34560],['Wie viele Sekunden hat eine Woche?',604800],['Wie viele Geschenke sind es insgesamt, wenn an Tag 1 eines, an Tag 2 zwei und so weiter bis Tag 24 verschenkt werden?',300],['Wie viele Stunden hat ein Jahr mit 365 Tagen?',8760],['Wie viele Augen zeigen alle Seiten von 17 normalen Würfeln zusammen?',357],['Wie viele Zentimeter Schleife braucht man für 48 Päckchen mit je 85 cm Band?',4080]])
 guess(q,a)
}
function stars(){
 const count=8+pick(range(14))
 guess('Wie viele ⭐ siehst du im Feld?',count,shuffle(range(42).map(i=>i<count?'⭐':pick(['🎁','🌟','🎄','🔔']))))
}
function drum(){
 turns(done=>{
  page('Trommelwirbel!')
  let n=0
  const pad=button('🥁 0',e=>{e.currentTarget.textContent='🥁 '+(++n)},'signal')
  const status=countdown(5,()=>{
   pad.disabled=true
   pad.textContent='🥁 '+n+' Treffer'
   status.textContent='Zeit vorbei!'
   proceed.style.visibility='visible'
   timer=setTimeout(()=>{proceed.disabled=false},1000)
  })
  // Platz schon vor dem ersten Schlag reservieren, damit das Spielfeld stehen bleibt.
  const proceed=button('Weiter',()=>done(n))
  proceed.disabled=true
  proceed.style.visibility='hidden'
 },n=>n+' Treffer')
}
function aim(){
 turns(done=>{
  page('Triff die Mitte!')
  const track=el('div','')
  track.style.cssText='position:relative;margin:35px auto;width:85%;height:50px;background:linear-gradient(90deg,#052523 49%,gold 49% 51%,#052523 51%);border-radius:24px'
  const star=el('span','⭐');track.append(star)
  star.style.cssText='position:absolute;top:50%;transform:translate(-50%,-50%);font-size:32px'
  let pos,offset=Math.random()*6
  function move(){
   pos=50+47*Math.sin(performance.now()/340+offset)
   star.style.left=pos+'%';animation=requestAnimationFrame(move)
  }
  move();button('Stopp!',()=>done(-Math.round(Math.abs(pos-50)*10)))
 },n=>(-n/10)+' % Abstand')
}
function dice(){
 turns((done,name)=>{
  let attempts=0
  function roll(){
   const value=1+pick(range(6))
   page(name,'Wurf '+(++attempts)+' von 3',String.fromCodePoint(0x267f+value))
   button(value+' behalten',()=>done(value))
   if(attempts<3)button('Neu würfeln',roll,'')
  }
  roll()
 },n=>n+' Augen')
}
function gifts(){
 const winner=pick(range(players.length)),taken=new Set()
 function turn(){
  page(players[taken.size]+', wähle ein Geschenk!')
  for(const i of range(players.length)){
   const b=button(taken.has(i)?'✓':'🎁',()=>{
    taken.add(i)
    if(taken.size===players.length)win(players[[...taken].indexOf(winner)],'⭐ Päckchen Nr. '+(winner+1))
    else turn()
   },'gift')
   b.disabled=taken.has(i);b.ariaLabel='Päckchen '+(i+1)
  }
 }
 turn()
}
function fingers(){
 page('Alle Finger aufs Feld')
 const count=el('p','0 von '+players.length),field=el('div','')
 field.id='field'
 const points=new Map()
 let selected=false
 function update(){
  if(selected)return
  stopGame();count.textContent=points.size+' von '+players.length
  if(points.size!==players.length)return
  let left=3
  count.textContent='Halten … '+left
  timer=setInterval(()=>{
   count.textContent='Halten … '+(--left)
   if(!left){
    stopGame();selected=true
    pick([...points.values()]).className='chosen'
   count.textContent='Gold gewinnt! Du darfst ein Geschenk öffnen.'
    $('#leave').hidden=true
    button('Zurück zum Rad',()=>party.close());chime()
   }
  },1000)
 }
 field.onpointerdown=e=>{
  e.preventDefault()
  if(selected||points.size>=players.length)return
  field.setPointerCapture(e.pointerId)
  const dot=document.createElement('span');field.append(dot)
  points.set(e.pointerId,dot);field.onpointermove(e);update()
 }
 field.onpointermove=e=>{
  const dot=points.get(e.pointerId)
  if(!dot||selected)return
  const r=field.getBoundingClientRect()
  dot.style.left=e.clientX-r.left+'px';dot.style.top=e.clientY-r.top+'px'
 }
 field.onlostpointercapture=e=>{
  if(selected)return
  points.get(e.pointerId)?.remove();points.delete(e.pointerId);update()
 }
 const fallback=button('Stattdessen losen',()=>win(pick(players)),'')
 field.addEventListener('pointerdown',()=>{fallback.hidden=points.size===players.length})
 field.addEventListener('lostpointercapture',()=>{if(!selected)fallback.hidden=false})
}
function memory(){
 const icons=['🎄','🎁','⭐','🔔','🎅','🦌']
 turns(done=>{
  const seq=range(7).map(()=>pick(icons))
  page('Merk dir die Reihenfolge!')
  el('p',seq.join(' ')).style.fontSize='24px'
  countdown(5,()=>{
   page('Tippe die Folge nach')
   let answer=[]
   const line=el('p','0 / 7')
   icons.forEach(icon=>button(icon,()=>{
    answer.push(icon);line.textContent=answer.join(' ')
    if(answer.length===seq.length)done(answer.filter((v,i)=>v===seq[i]).length)
   },'gift'))
  })
 },n=>n+' von 7')
}
function mathGame(){
 let a=12+pick(range(30)),b=4+pick(range(9)),c=pick(range(40))
 manual(a+' × '+b+' + '+c+' = ?',String(a*b+c))
}
function scramble(){
 const word=pick(['RENTIER','ZIMTSTERN','KERZE','WICHTEL','SCHLITTEN','NUSSKNACKER','TANNENBAUM'])
 let letters=shuffle(word).join('')
 if(letters===word)letters=word.slice(1)+word[0]
 manual(letters.split('').join(' '),word)
}
function odd(){
 const [words,why]=pick([
  [['Zimt','Nelke','Kardamom','Mehl'],'Mehl ist kein Gewürz.'],
  [['Schlitten','Ski','Snowboard','Schlittschuh'],'Schlittschuhe sind für Eis gemacht, die anderen für Schnee.'],
  [['Tanne','Fichte','Kiefer','Birke'],'Die Birke ist ein Laubbaum.'],
  [['Advent','Ostern','Nikolaus','Heiligabend'],'Ostern liegt im Frühling.']
 ])
 manual(shuffle(words).join(' · '),why)
}
