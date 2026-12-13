// ---- チャームをつける場所（バッグの上で動かす） ----
let spotDraft,spotView
function spotPage(){
 if(!me.wear)return types()
 spotDraft=Array.isArray(me.spot)?me.spot.slice():spotHome[me.d].slice()
 page(head('つける場所')+'<p>チャームを指でうごかしてね</p><div class="stage spot-stage">'+cv('spot',720)+'</div>'+
  row(btn('左はし','spotPreset(0)','tiny'),btn('まんなか','spotPreset(1)','tiny'),btn('右はし','spotPreset(2)','tiny'),btn('もとに','spotPreset(3)','tiny'))+
  btn('ここにつける','spotOK()','hot'),'spot')
 const W=720,[mid]=anchors[me.d],h=W*2.3,s=h/1024,[cx,cy]=spotPoint(me.d,.5,.5)
 spotView={W,mid,s,x0:W/2-(cx-mid)*s,y0:W*.42-cy*s}
 drawSpot()
 const el=$('spot')
 let grab=null
 const at=e=>{
  const box=el.getBoundingClientRect(),size=Math.min(box.width,box.height)
  return [(e.clientX-box.x-box.width/2)*W/size+W/2,(e.clientY-box.y-box.height/2)*W/size+W/2]
 }
 const rawUV=([px,py])=>{const {mid,s,x0,y0}=spotView;return spotUV(me.d,mid+(px-x0)/s,(py-y0)/s)}
 const toSpot=p=>rawUV(p).map(clamp01)
 const ringAt=()=>{const {mid,s,x0,y0}=spotView,[,ax,ay]=anchorOf({d:me.d,spot:spotDraft});return [x0+(ax-mid)*s,y0+ay*s]}
 el.onpointerdown=e=>{
  const p=at(e),[rx,ry]=ringAt()
  // 金具の近くをつかんだら少しずつ、離れた所をさわったらそこへ動かす
  grab=Math.hypot(p[0]-rx,p[1]-ry)<70?{p:rawUV(p),start:spotDraft.slice()}:{p:null}
  if(!grab.p)spotDraft=toSpot(p)
  el.setPointerCapture(e.pointerId);drawSpot()
 }
 el.onpointermove=e=>{
  if(!grab)return
  const p=at(e)
  if(grab.p){const [u,v]=rawUV(p);spotDraft=[clamp01(grab.start[0]+u-grab.p[0]),clamp01(grab.start[1]+v-grab.p[1])]}
  else spotDraft=toSpot(p)
  drawSpot()
 }
 el.onpointerup=el.onpointercancel=()=>{if(grab){grab=null;note(79,.12)}}
}
function drawSpot(){
 const el=$('spot');if(!el)return
 const g=el.getContext('2d'),{W,mid,s,x0,y0}=spotView
 g.clearRect(0,0,W,W)
 const bg=g.createRadialGradient(W/2,W*.45,40,W/2,W*.45,W*.7);bg.addColorStop(0,'#fffaf0');bg.addColorStop(1,'#f8dccf');g.fillStyle=bg;g.fillRect(0,0,W,W)
 avatar(g,{...me,spot:spotDraft},me.wear,x0,y0,W*2.3)
 // うごかせる範囲
 g.save();g.setLineDash([10,9]);g.lineWidth=4;g.strokeStyle='#ffffffcc';g.lineJoin='round';g.beginPath()
 ;[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],i)=>{const [X,Y]=spotPoint(me.d,u,v);g[i?'lineTo':'moveTo'](x0+(X-mid)*s,y0+Y*s)})
 g.closePath();g.stroke();g.restore()
 const [,ax,ay]=anchorOf({d:me.d,spot:spotDraft}),rx=x0+(ax-mid)*s,ry=y0+ay*s
 g.save();g.lineWidth=5;g.strokeStyle='#e8557d';g.setLineDash([9,7]);g.beginPath();g.arc(rx,ry,34,0,7);g.stroke();g.restore()
}
function spotPreset(i){spotDraft=i===3?spotHome[me.d].slice():[[.04,.35],[.5,.22],[.96,.35]][i];note(76,.12);drawSpot()}
function spotOK(){
 const [hx,hy]=spotHome[me.d]
 me.spot=Math.hypot(spotDraft[0]-hx,spotDraft[1]-hy)<.01?null:spotDraft.slice()
 cheer();home();tip('ここにつけたよ！')
}

// ---- ガチャの演出（回す → カプセルが出る → タップであける → 1こずつ出る） ----
const capColors=[['#ff9fbe','#ffd6e4'],['#ffc24d','#fff0bd'],['#79c6f2','#dcf3ff'],['#a98be8','#ebe2ff']]
let rolling=null,rollTimers=[]
function later(f,ms){rollTimers.push(setTimeout(f,ms))}
function roll(k){
 if(rolling&&M.open)return
 rollDone()
 if(!me.g)return
 // 先に券を使って素材を入れ、保存する（途中で閉じても消えない・二重にならない）
 me.g--;const arr=range(5).map(()=>k*4+Math.floor(Math.random()*4));arr.forEach(i=>me.stock[i]++)
 gacha()
 rolling={k,arr,phase:0}
 const [c1,c2]=capColors[k]
 const balls=range(11).map(i=>'<span class=ball style="left:'+(12+i*37%118)+'px;top:'+(52+i*23%62)+'px;background:'+capColors[(i+k)%4][i%2]+';animation-delay:'+(i%5)*.06+'s"></span>').join('')
 M.innerHTML='<div class=gacha-fx style="--c1:'+c1+';--c2:'+c2+'"><h2 id=gtitle>ガチャガチャ…</h2>'+
  '<div class="machine spin" id=machine onclick="gachaTap()"><div class=dome>'+balls+'</div><div class=mbody><div class=knob></div><div class=chute></div></div></div>'+
  '<div class=cap-wrap onclick="gachaTap()"><div class=cap id=cap hidden><div class=cap-top></div><div class=cap-bottom></div></div><div class=burst id=burst hidden></div></div>'+
  '<p id=ghint>ハンドルを回しているよ</p><div id=gitems class=drop hidden></div><div id=gbtns hidden></div></div>'
 if(!M.open)M.showModal()
 M.oncancel=e=>{if(rolling&&rolling.phase<3)e.preventDefault()}
 ;[0,230,460,690,920].forEach((ms,i)=>later(()=>note(i%2?79:76,.1),ms))
 later(capsuleOut,1250)
}
function capsuleOut(){
 if(!rolling||rolling.phase>0)return
 rolling.phase=1
 $('machine')?.classList.remove('spin')
 const cap=$('cap');if(!cap)return
 cap.hidden=false;cap.classList.add('fall')
 note(57,.25);later(()=>note(64,.15),180)
 later(()=>{if(rolling?.phase===1){cap.classList.remove('fall');cap.classList.add('wiggle')}},700)
 $('gtitle').textContent='カプセルが出たよ！'
 $('ghint').textContent='👆 タップしてあけてね'
 $('ghint').className='tap-hint'
}
function gachaTap(){
 if(!rolling)return
 if(rolling.phase===0){rollTimers.forEach(clearTimeout);rollTimers=[];return capsuleOut()}
 if(rolling.phase!==1)return
 rolling.phase=2
 const cap=$('cap');cap.classList.remove('fall','wiggle');cap.classList.add('shake')
 $('ghint').textContent='';$('ghint').className=''
 ;[0,120,240].forEach((ms,i)=>later(()=>note(84+i*2,.08),ms))
 later(openCapsule,520)
}
function openCapsule(){
 const cap=$('cap');if(!cap||!rolling)return
 cap.classList.remove('shake');cap.classList.add('open')
 const burst=$('burst');burst.hidden=false
 cheer()
 // 動きを減らす設定の端末でも、光とカプセルが残って文字を隠さないようにする
 later(()=>{burst.hidden=true;cap.hidden=true;$('machine').hidden=true;$('cap').parentNode.classList.add('done')},900)
 $('machine').classList.add('away')
 $('gtitle').textContent='なにが入ってたかな？'
 const box=$('gitems');box.hidden=false
 rolling.arr.forEach((n,i)=>later(()=>{
  const d=document.createElement('div');d.innerHTML=icon(n)+'<small>'+names[n]+'</small>';box.appendChild(d)
  note(76+i*3,.22)
 },950+i*300))
 later(()=>{
  if(!rolling)return
  rolling.phase=3
  $('gtitle').textContent='5こ 手に入れたよ！'
  const b=$('gbtns');b.hidden=false
  b.innerHTML='<small>素材箱に入れたよ</small>'+btn('さっそく作る','rollDone();types()','hot')+row(btn('もう1回（🎟 '+me.g+'）','rollDone();roll('+rolling.k+')','mint',!me.g),btn('とじる','rollDone();M.close()'))
 },950+rolling.arr.length*300+250)
}
function rollDone(){rollTimers.forEach(clearTimeout);rollTimers=[];rolling=null;M.oncancel=null}

// ---- できた！のお祝い（保存してつけた直後） ----
function celebrate(o){
 const box=document.createElement('div');box.className='yay'
 const bits=range(22).map(i=>'<span style="left:'+(4+i*4.4)+'%;background:'+colors[i%colors.length]+';animation-delay:'+(i%7)*.07+'s;--r:'+(i%2?1:-1)*(200+i*23)+'deg"></span>').join('')
 box.innerHTML=bits+'<div class=yay-card><b>できた！</b><small>'+esc(o.label||'チャーム')+' を バッグに つけたよ</small></div>'
 A.parentNode.appendChild(box)
 ;[84,88,91,96].forEach((n,i)=>setTimeout(()=>note(n,.3),160+i*120))
 const end=()=>box.remove()
 box.onclick=end;setTimeout(end,2600)
}
