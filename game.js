const $=id=>document.getElementById(id),A=$('app'),M=$('modal'),range=n=>Array.from({length:n},(_,i)=>i),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),titles=['ビーズ','わっか','チェーン','シャカシャカ'],fnames=['まる文字','明朝','筆記体','タイプ'],who=['あおい','れん','みお']
const starter=d=>({type:0,a:[{id:0},{id:[4,5,6][d]}],text:['AOI','REN','MIO'][d],font:1})
// 保存の読み込み。ブラウザが保存を許さない環境でも止まらないようにする
function readLocal(){try{return JSON.parse(localStorage.kirari1||'null')}catch{return null}}
const bootSave=readLocal(),bootSavedAt=bootSave?.savedAt||0
let state=bootSave||{players:who.map((name,d)=>({name,d,stock:range(16).map(i=>i<4?9:3),works:[],own:[],mail:[],sent:[],wear:starter(d),g:5,c:5,xp:0})),current:0},me=state.players[state.current],S=state.players
let timer,ac,beat=0,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7)
function note(n,len=.19){
 if(!ac||state.mute)return
 let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=440*2**((n-69)/12);o.connect(g).connect(ac.destination);g.gain.value=.045;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+len);o.start();o.stop(ac.currentTime+len)
}
document.addEventListener('pointerdown',()=>{if(window.AudioContext&&!state.mute){ac??=new AudioContext();if(ac.state==='suspended')ac.resume();note(81,.08)}},true)
setInterval(()=>{if(!document.hidden&&ac&&!state.mute){let n=beat++%32;note([72,76,79,83,81,79,76,74,69,72,76,79,77,76,72,67,65,69,72,76,74,72,69,72,67,71,74,79,76,74,71,67][n],.68);if(n%4===0)note([48,52,45,48,41,45,43,47][n/4],1.5)}},410)
function cheer(){[72,76,79,84].forEach((n,i)=>setTimeout(()=>note(n,.5),100*i))}
function save(){state.savedAt=Date.now();try{localStorage.kirari1=JSON.stringify(state)}catch{};window.cloudSave?.()}
function tip(t){let e=$('msg');e.textContent=t;e.hidden=false;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,1900)}
function btn(t,f,k='',off=false){return '<button class="'+k+'" onclick="'+esc(f)+'" '+(off?'disabled':'')+'>'+t+'</button>'}
function icon(i){return '<i role="img" aria-label="'+names[i]+'" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'}
function cv(id,w=640,h=w){return '<canvas id="'+id+'" width="'+w+'" height="'+h+'"></canvas>'}
function ctx(id){return $(id).getContext('2d')}
function draw(id,w,sel=-1){charm(ctx(id),w,0,0,$(id).width/320,sel)}
function row(...a){return '<div class=row>'+a.join('')+'</div>'}
function page(h,k=''){M.close();A.parentNode.className=k;A.innerHTML=h;A.parentNode.scrollTop=0;save()}
function head(t,back='home()'){return '<header>'+btn('もどる',back,'tiny')+'<b>'+t+'</b>'+btn('お家','home()','tiny')+'</header>'}
function popup(t,h){M.innerHTML='<div><h2>'+t+'</h2>'+h+btn('とじる','M.close()')+'</div>';if(!M.open)M.showModal();M.scrollTop=0}
const lv=()=>1+[3,7,13,21,31].filter(n=>n<=me.xp).length,unlock=[1,2,3,4],dots=()=>me.mail.filter(x=>!x.read).length
function home(){
 duo=null;
 let next=[3,7,13,21,31][lv()-1]
 page('<div class=bar>'+btn('♛ Lv.'+lv()+' '+esc(me.name)+'<small>'+(state.family?'こうたい':'せってい')+'</small>','profile()','nokana')+btn('🎟 '+me.g+'　🎨 '+me.c,'tickets()','tag')+btn(state.mute?'消音':'♫','state.mute=!state.mute;home()')+btn('？','help()')+'</div><h1>✧ きらりチャーム工房 ✧</h1><div class=stage>'+cv('model',560,1060)+'<span class=spark style="left:26%;top:18%">✦</span><span class=spark style="right:26%;bottom:23%">✧</span><div class=goal>'+(dots()?'💌 お手紙が '+dots()+' 通 とどいたよ！':next?'あと '+(next-me.xp)+' 件で '+(titles[lv()]||'レベルアップ')+'！':'マスター作家になったよ！')+'</div><div class=side>'+btn(icon(7)+'着せかえ','stylePage()')+btn('<span>📷</span>写真','shoot()')+'</div><div class="side right">'+(state.family?btn('<span>💌</span>お手紙'+(dots()?' '+dots():' '),'mail()')+btn(icon(6)+'ペア工房','secret()'):'')+btn(icon(1)+'バッグ','openOnBag()')+'</div></div>'+btn('✦　アクセをつくる　✦','types()','hot')+'<nav>'+[ [5,'おしごと','jobs()'],[3,'ガチャ','gacha()'],[0,'素材箱','stock()'],[4,'作品集','album()'],...(state.family?[[8,'お願い','ask()']]:[]) ].map(([i,t,f])=>btn(icon(i)+t,f)).join('')+'</nav>','home')
 live('model',me)
}
function openOnBag(){
 if(!me.wear)return types()
 const gift=!!me.wear.gift
 popup('バッグのチャーム',cv('bagClose',640)+
  (gift?'<p>もらった作品はそのまま。色ちがいを作ろう。</p>':'<p>つけたまま、色やかざりをかえられるよ。</p>')+
  btn(gift?'おそろいを作る':'色やかざりをかえる','startBagEdit()','hot')+
  btn('📍 つける場所をうごかす','spotPage()','mint')+
  row(btn('新しくつくる','types()'),btn('写真をとる','shoot(true)')))
 photo(ctx('bagClose'),[me],[me.wear],1,true)
}
function startBagEdit(ok=false){
 let target=me.wear
 if(!target)return types()
 let index=target.gift?-1:me.works.findIndex(o=>o.key===target.key)
 if(me.draft?.w.a.length&&!ok&&!(index>=0&&me.draft.m.edit===target.key)){
  return popup('とちゅうの作品があるよ','<p>つづけるか、下書きを消してバッグのチャームをかえよう。</p>'+btn('下書きをつづける','resume()','mint')+btn('下書きを消して進む','startBagEdit(true)'))
 }
 if(index>=0&&ok)delete me.draft
 if(index>=0&&me.draft?.m.edit===target.key)return resume()
 if(index>=0){revise(index);zoom=true;edit();return}
 const keep=copy(target)
 delete keep.key;delete keep.gift;delete keep.label
 for(const p of keep.a){delete p.paid;delete p.dpaid}
 if(range(16).some(i=>used(keep,i)>me.stock[i]))
  return popup('素材がたりないよ','<p>同じ形をつくるには、素材箱で増やしてね。</p>'+btn('素材箱','stock()','mint')+btn('別のチャームをつくる','types()'))
 if(ok)delete me.draft
 begin(keep.type,{},keep);zoom=true;edit()
}
function help(){popup('あそびかた','<p>好きなビーズをタップして、バッグに付けよう。<br>パーツを選んで「かざる」で自分だけのチャームが作れるよ。</p><p>🎟 はガチャ、🎨 は色を変える券。おしごとでもらえるよ。お金はかからないよ。</p><p>左上の名前から、ふりがなの有り無しや、家族と交代で遊ぶ設定ができるよ。</p><p>作品は このスマホに 自動で保存されるよ。</p>'+btn('あそぶ人を選ぶ','profile()','mint')+'<small>バージョン 10（12月13日）</small>')}
function tickets(){popup('2つの券','<div class=card style="text-align:left"><p><b>🎟 ガチャ券</b>　ガチャを1回 回せるよ。いま '+me.g+' 枚</p><p><b>🎨 色かえ券</b>　ビーズやチャームの色を かえるときに 使うよ。いま '+me.c+' 枚</p></div><p>どちらも おしごとで もらえるよ。お金は かからないよ。</p>'+btn('おしごとへ','jobs()','mint'))}
function profile(){
 popup(state.family?'だれがあそぶ？':'せってい',(state.family?'<div class=grid>'+S.map((p,i)=>btn(cv('pr'+i,180,360)+esc(p.name)+'<small>💌 '+p.mail.filter(x=>!x.read).length+' 通</small>','swap('+i+')',p===me?'on':'')).join('')+'</div><p>3人の作品と素材は別々に保存されるよ</p>':'')+btn('自分の名前や服をかえる','stylePage()')+btn(me.kana===false?'ふりがなを つける':'ふりがなを 消す','me.kana=me.kana===false;save();home();profile()')+btn(state.family?'1人で あそぶ':'家族も いっしょに あそぶ（3人まで）','state.family=!state.family;home();profile()','mint'))
 S.forEach((p,i)=>$('pr'+i)&&avatar(ctx('pr'+i),p,p.wear,90,0,350))
}
function swap(i){state.current=i;me=S[i];if(!duo)home()}
function types(){
 page(head('どれをつくる？')+(me.draft?btn('とちゅうから作る','resume()','mint'):'')+'<div class="grid two">'+titles.map((t,i)=>btn(cv('ty'+i,300)+t+'<small>'+(lv()<unlock[i]?'Lv.'+unlock[i]+' から・おためし':'作れるよ！')+'</small>','begin('+i+')')).join('')+'</div><p>おためしは素材を使わず、試着までできるよ</p>'+btn('おしごとでレベルを上げる','jobs()','mint'))
 titles.forEach((t,i)=>draw('ty'+i,{type:i,a:[[0,1,8],[4,0,1,2,4,0,1,2],[5,6,7,12],[8,3,4,1,0,2,6]][i].map(id=>({id}))}))
}
let w,mode,sel,tab,hist=[],zoom=false,drag=null
function begin(type=0,m={},old=null){
 if(!old&&!m.kind&&me.draft?.w.a.length&&lv()>=unlock[type])return popup('とちゅうの作品があるよ',btn('つづきから','resume()','mint')+btn('下書きを消して新しく作る','delete me.draft;begin('+type+')'))
 mode={...m};if(!m.kind&&!old&&unlock[type]>lv())mode.kind='try'
 w=old?copy(old):{type,a:[],text:'',font:0,plate:0}
 sel=w.a.length-1;tab=mode.kind==='job'?req(mode.job)[0]>>2:0;hist=[];zoom=false;edit()
}
function resume(){let d=me.draft;begin(d.w.type,d.m,d.w)}
function used(obj,id){return obj.a.reduce((n,p)=>n+(p.id===id)+(p.deco===id),0)}
function left(i){return mode.kind?99:me.stock[i]+(mode.edit?used(me.works.find(x=>x.key===mode.edit),i):0)-used(w,i)}
function charge(){return mode.kind?0:w.a.reduce((n,p)=>n+(p.c!=null&&!p.paid)+(p.dc!=null&&!p.dpaid),0)}
function change(f){hist.push([copy(w),sel]);f();edit()}
function undo(){if(hist.length){[w,sel]=hist.pop();edit()}}
function reorder(to){if(to<0||to>=w.a.length||sel<0||to===sel)return;change(()=>{let p=w.a.splice(sel,1)[0];w.a.splice(to,0,p);sel=to})}
function edit(){
 let pos=$('parts')?.scrollLeft||0,scroll=$('tray')?.scrollTop||0,p=w.a[sel],txt=mode.info||titles[w.type]+'　'+w.a.length+'/8'
 if(!mode.kind)me.draft={w:copy(w),m:mode}
 page('<header>'+btn('もどる','exitEdit()','tiny')+'<b style="font-size:15px">'+(mode.kind==='try'?'おためし':esc(txt))+'</b>'+btn('完成','finish()','on',!w.a.length)+'</header><div class="stage desk">'+cv('design',720)+'<button class=corner onclick="undo()" '+(!hist.length?'disabled':'')+'>↶ 1つ前</button><button class=corner onclick="zoom=!zoom;edit()">'+(zoom?'作る':'試着')+'</button></div><div class=strip id=parts>'+(w.a.length?w.a.map((a,i)=>btn(cv('mini'+i,100),'sel='+i+';edit()',sel===i?'on':'')).join(''):'下の素材をタップしてね')+'</div><div class="row tools">'+[['左へ','reorder(sel-1)',sel<=0],['右へ','reorder(sel+1)',sel<0||sel===w.a.length-1],['外す','removeOne()',!p],['かざる','decorate()',!p],['色','paint()',!p],['文字','letter()',false]].map(([t,f,d])=>btn(t,f,t==='かざる'?'mint':'',d)).join('')+'</div><div class="row tabs">'+['ビーズ','チャーム','どうぶつ','おやつ','マイ'].map((n,i)=>btn(n,'tab='+i+';edit()',tab===i?'on':'')).join('')+'</div><div class=tray id=tray></div><small>'+(mode.kind==='job'?customer(mode.job).name+'さんの おねがい：'+askJob(mode.job):mode.kind?'専用の材料で作れるよ':charge()?'🎨 色かえ券を '+charge()+' 枚 使うよ（のこり '+(me.c-charge())+' 枚）':'')+'</small>','edit')
 let g=ctx('design'),el=$('design')
 const shakeCharm=()=>{let time=performance.now()
 function shake(t){if(!el.isConnected||drag?.moved)return
 let u=Math.min(1,(t-time)/1200)
 g.clearRect(0,0,720,720);charm(g,w,0,0,2.25,sel,u)
 if(u<1)requestAnimationFrame(shake)}
 requestAnimationFrame(shake)}
 if(zoom)photo(g,[me],[w],2,true)
 else{
 charm(g,w,0,0,2.25,sel)
 const point=e=>{let r=el.getBoundingClientRect(),size=Math.min(r.width,r.height);return [(e.clientX-r.x-r.width/2)*320/size+160,(e.clientY-r.y-r.height/2)*320/size+160]}
 // 上に描かれているもの（えらんでいるもの→あとに置いたもの）から先につかむ
 const pick=e=>{let [x,y]=point(e),L=layout(w),hit=k=>L[k]&&Math.hypot(x-L[k][0],y-L[k][1])<L[k][2]*.64
 if(sel>=0&&hit(sel))return sel
 for(let k=L.length-1;k>=0;k--)if(hit(k))return k
 return -1}
 // ビーズは通す順番を入れかえる。わっか・チェーン・シャカシャカは指で好きな場所へ動かせる
 const free=w.type>0
 el.onpointerdown=e=>{
  let i=pick(e)
  if(i<0){drag=null;if(w.type===3)shakeCharm();return}
  const [x,y]=point(e),[px,py]=layout(w)[i]
  drag={i,before:copy(w),sel,dx:px-x,dy:py-y,start:[x,y],moved:false}
  el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
  if(!drag||!free)return
  const [x,y]=point(e)
  if(!drag.moved&&Math.hypot(x-drag.start[0],y-drag.start[1])<4)return
  drag.moved=true
  const p=w.a[drag.i],[nx,ny]=placeOn(w,x+drag.dx,y+drag.dy,layout(w)[drag.i][2])
  p.x=Math.round(nx*10)/10;p.y=Math.round(ny*10)/10
  g.clearRect(0,0,720,720);charm(g,w,0,0,2.25,drag.i)
 }
 el.onpointerup=el.onpointercancel=e=>{
  const d=drag;drag=null
  if(!d)return
  if(d.moved){hist.push([d.before,d.sel]);sel=d.i;note(74,.12);return edit()}
  if(free){sel=d.i;return edit()}
  let i=pick(e);sel=d.i;if(i>=0&&i!==sel)reorder(i);else edit()
 }
 }
 w.a.forEach((a,i)=>piece(ctx('mini'+i),a,46,54,78))
 $('parts').scrollLeft=pos;if(sel>=0)$('parts').children[sel].scrollIntoView({block:'nearest',inline:'nearest'})
 if(w.a.length&&!mode.info&&!mode.kind){let b=A.querySelector('header b');b.textContent=titles[w.type]+' '+w.a.length+'/8'+(p?'・'+names[p.id]:'')}
 if(mode.kind==='job'){
  let j=mode.job
  A.querySelector('header b').innerHTML='<span class="steps">'+req(j).map((n,i)=>'<span>'+icon(n)+((j===2?w.a[i]?.id===n:w.a.some(a=>a.id===n))?'✓':'')+'</span>').join(j===2?'→':' ')+'<span class=need>'+Math.min(w.a.length,minParts[j])+'/'+minParts[j]+'こ'+(w.a.length>=minParts[j]?'✓':'')+'</span>'+(jobExtra(j)?'<span class=need>'+(jobExtra(j)==='text'?'文字':'色')+(extraDone(j)?'✓':'')+'</span>':'')+'</span>'
 }
 let list=tab===4?me.own:range(4).map(i=>({id:tab*4+i}))
 $('tray').innerHTML=list.length?list.map((o,i)=>btn(cv('mat'+i,110)+'<small>'+names[o.id]+(mode.kind?'':' ×'+left(o.id))+'</small>','add('+i+')','',left(o.id)<=0)).join(''):'<p style="grid-column:1/-1">「かざる」で作ったチャームを登録しよう</p>'
 list.forEach((o,i)=>piece(ctx('mat'+i),o,52,60,85))
 $('tray').scrollTop=scroll
}
function exitEdit(){popup('工房にもどる？','<p>'+(mode.kind?'この制作は終わるよ':'つづきは「アクセをつくる」から開けるよ')+'</p>'+btn('もどる','duo=null;home()','mint'))}
function removeOne(){change(()=>{w.a.splice(sel,1);sel=Math.min(sel,w.a.length-1)})}
function add(i){
 if(w.a.length>=8)return tip('8こまで。ひとつ外してね')
 let a=tab===4?copy(me.own[i]):{id:tab*4+i}
 if(left(a.id)<1)return tip('素材が足りないよ')
 if(!w.a.length&&mode.kind==='wish'&&mode.color!=null)a.c=mode.color
 if(a.deco!=null&&left(a.deco)<1+(a.id===a.deco))return tip('かざりが足りないよ')
 note(67+w.a.length*2);zoom=false
 change(()=>{w.a.push(a);sel=w.a.length-1})
 if(w.type&&w.a.length===1)tip('おいたパーツは 指でうごかせるよ')
}
function trims(){return [7,15,6,4,...(lv()>=5?[5,12]:[]),...(lv()>=6?[0,13]:[])]}
function decorate(){
 let p=w.a[sel]
 popup('チャームをかざろう',cv('deco',220)+'<div class=trims>'+trims().map(i=>btn(icon(i),'attach('+i+')',p.deco===i?'on tiny':'tiny',p.deco!==i&&left(i)<1)).join('')+'</div>'+row(btn('かざりを外す','attach(null)'),btn('マイに登録','registerPart()','mint',p.deco==null))+'<p>マイには作り方が残るよ。使うときに素材と、色を変えた分の券がいるよ。</p>')
 piece(ctx('deco'),p,102,124,166)
}
function attach(i){change(()=>{let p=w.a[sel];if(p.deco!==i){p.deco=i;delete p.dc;delete p.dpaid}});decorate()}
function registerPart(){let {id,deco,c,dc}=w.a[sel];me.own=me.own.filter(a=>a.id!==id||a.deco!==deco||a.c!==c||a.dc!==dc);me.own.unshift({id,deco,c,dc});save();M.close();tip('マイに作り方を登録したよ')}
let trial,field
const colorWords=['ピンク','空色','すみれ','ミント','きいろ','あか','さくら','青みどり','むらさき','若葉','キャラメル','青ねずみ']
const swatches=f=>'<div class="grid gem-palette">'+colors.map((c,i)=>btn('<span class=sw aria-hidden=true style="background:'+c+'"></span><small>'+colorWords[i]+'</small>',f+'('+i+')')).join('')+'</div>'
function paint(k='c',keep=false){
 if(!keep)trial=copy(w)
 field=k
 popup('色をえらぼう',row(cv('a1',340),cv('a2',340))+(w.a[sel].deco!=null?row(btn('本体',"paint('c',true)",k==='c'?'on':''),btn('かざり',"paint('dc',true)",k==='dc'?'on':'')):'')+swatches('tryColor')+row(btn('もとの色','tryColor(null)'),btn('この色にする','colorOK()','mint'))+'<p>'+(mode.kind?'この制作では色かえ無料だよ':'試すのは無料。初めて色を変える部分ごとに<br>完成のとき 🎨 1枚。同じ部分は次から無料。')+'</p>')
 previewColor()
}
function previewColor(){draw('a1',trial);photo(ctx('a2'),[me],[trial],1,true)}
function tryColor(i){trial.a[sel][field]=i;ctx('a1').clearRect(0,0,340,340);previewColor()}
function colorOK(){change(()=>w=trial)}
function letter(){
 popup('名前やことばを入れよう','<input id=word maxlength=10 value="'+esc(w.text)+'" placeholder="あだ名など 10文字まで" oninput="sampleText()">'+row(...['ママ','だいすき','♡','AOI'].map(t=>btn(t,"$('word').value='"+t+"';sampleText()",'tiny')))+'<div id=samples class="grid two"></div>'+row(...['金','ピンク','水色','むらさき'].map((t,i)=>btn(t,'plate='+i+';sampleText()','tiny')))+btn('これにする','letterOK()','hot')+btn('文字を外す',"$('word').value='';letterOK()"))
 font=w.font;plate=w.plate;sampleText()
}
let font,plate
function sampleText(){$('samples').innerHTML=fnames.map((t,i)=>btn('<span style="font: bold 20px '+fonts[i]+';background:'+['#fff0cd','#ffbad5','#b7e5fc','#ebd5ff'][plate]+';color:#52322c;overflow-wrap:anywhere">'+esc($('word').value||'Aoi')+'</span><small>'+t+'</small>','font='+i+';sampleText()',i===font?'on':'')).join('')}
function letterOK(){let text=$('word').value.trim();change(()=>Object.assign(w,{text,font,plate}))}
let duo=null
function finish(){
 if(!w.a.length)return
 if(mode.kind==='try'){zoom=true;edit();return popup('おためし完成！','<p>Lv.'+unlock[w.type]+' から作品集に保存できるよ。</p>'+btn('おしごとへ','jobs()','mint'))}
 if(mode.kind==='job'){
 let j=mode.job
 if(!meets(j))return tip('もう少し！ '+askJob(j))
 let who=customer(j),prev=lv();me.xp++;me.g+=1+j;me.c+=me.xp%3===0?1:0
 if(lv()>prev)me.c+=2
 me.done=[copy(w),...(me.done||[])].slice(0,30);cheer()
 page(head('おしごと成功！')+'<h1>'+who.name+'さん「ありがとう！」</h1><p class=say>'+who.thanks+'</p><div class=stage>'+cv('client',540,1024)+'</div><div class=card>🎟 ガチャ券 +'+(1+j)+(me.xp%3===0?'　🎨 +1':'')+(prev!==lv()?'<h2>Lv.'+lv()+'！ '+(titles[lv()-1]||(lv()===5?'星といちごでかざれるよ！':'パールとドーナツでかざれるよ！'))+'　🎨 +2</h2>':'')+'</div>'+row(btn('もう1件','jobs()'),btn('ガチャへ','gacha()','hot')))
 avatar(ctx('client'),who.look,w,270,0,1024);return
 }
 if(mode.kind==='secret'){
 if(!duo.first){duo.first=copy(w);handoff(duo.other,'secondHalf()');return}
 let {other,first}=duo;duo=null;let a=me,b=S[other]
 receive(a,first);receive(b,w);cheer();shoot(false,other);return
 }
 if(mode.kind==='wish')return wrap(w,mode.to,mode.request)
 let short=range(16).find(i=>left(i)<0);if(short!=null)return tip(names[short]+'が足りないよ。外すか、素材箱を見てね')
 if(charge()>me.c)return tip('色かえ券が不足。色を戻すかおしごとへ')
 popup('これで完成？',row(cv('original',360),cv('fitting',360))+'<input id=label maxlength=14 placeholder="作品の名前（おまかせOK）" value="'+esc(w.label||w.text||'')+'"><p>🎨 色かえ券 '+charge()+'枚　残り '+(me.c-charge())+'枚</p>'+btn('保存して つける','commit()','hot'))
 draw('original',w);photo(ctx('fitting'),[me],[w],3,true)
}
function commit(){
 if(charge()>me.c||range(16).some(i=>left(i)<0))return
 me.stock=me.stock.map((n,i)=>left(i));me.c-=charge()
 w.a.forEach(p=>{if(p.c!=null)p.paid=true;if(p.dc!=null)p.dpaid=true})
 w.label=$('label').value.trim()||titles[w.type];w.key=mode.edit||uid()
 me.works=[w,...me.works.filter(a=>a.key!==w.key)];me.wear=w;delete me.draft;cheer();detail(0,true)
}
function album(group='works'){
 let l=me[group]||[]
 page(head('わたしの作品集')+row(...['works','sent','done'].map((a,i)=>btn(['作品・ギフト','贈ったもの','おしごと'][i],"album('"+a+"')",a===group?'on tiny':'tiny')))+(l.length?'<div class="grid two">'+l.map((o,i)=>btn(cv('art'+i,300)+esc(o.label||o.text||titles[o.type])+(o.gift?'<small>プレゼント</small>':''),group==='works'?'detail('+i+')':"viewArt('"+group+"',"+i+")")).join('')+'</div>':'<p>ここに完成した作品がならぶよ</p>')+btn('アクセをつくる','types()','hot'))
 l.forEach((o,i)=>draw('art'+i,o))
}
function viewArt(k,i){popup('思い出',cv('memory',310));draw('memory',me[k][i])}
function detail(i,fresh=false){
 let o=me.works[i]
 page(head(esc(o.label||titles[o.type]),'album()')+'<div class="card pop">'+row(cv('flat',500),cv('worn',500))+'</div><div class="stage room">'+cv('full',540,1024)+'</div>'+btn('📍 つける場所をうごかす','me.wear=me.works['+i+'];spotPage()','tiny spot-link')+row(btn('つけて写真','me.wear=me.works['+i+'];shoot()','mint'),btn('プレゼント','giveTo('+i+')','hot',o.gift))+(o.gift?'<p>もらった作品は大切に使ってね</p>':row(btn('作り直す','revise('+i+')'),btn('ほどく','recycle('+i+')'))))
 draw('flat',o);photo(ctx('worn'),[me],[o],2,true)
 // つけている作品なら、ドールがゆれて動く。できたてのときはお祝いする
 if(me.wear===o)live('full',me);else avatar(ctx('full'),me,o,270,0,1024)
 if(fresh)celebrate(o)
}
function revise(i){
 let o=me.works[i]
 if(me.draft?.m.edit===o.key)return resume()
 if(me.draft?.w.a.length)return popup('作りかけがあるよ',btn('つづきから','resume()','mint')+btn('下書きを消して作り直す','delete me.draft;revise('+i+')'))
 begin(o.type,{edit:o.key},o)
}
function recycle(i){popup('作品をほどく？','<p>素材は戻るよ。色かえ券は戻らないよ。</p>'+btn('ほどいて素材にもどす','breakUp('+i+')','hot'))}
function breakUp(i){
 let o=me.works[i];if(o.gift)return
 me.stock=me.stock.map((n,k)=>n+used(o,k))
 if(me.wear?.key===o.key)me.wear=null
 if(me.draft?.m.edit===o.key)delete me.draft
 me.works.splice(i,1);album()
}
function stock(){page(head('素材箱')+'<p>持っている数だよ。制作中の分もふくむよ。</p><div class=grid style="grid-template-columns:repeat(4,1fr)">'+me.stock.map((n,i)=>'<div class=card style="padding:7px 1px">'+icon(i)+'<small>'+names[i]+'</small>×'+n+'</div>').join('')+'</div>'+btn('ガチャへ','gacha()','hot')+btn('余った素材を交換する','trade()'))}
function tradable(i){
 let d=me.draft,base=d&&me.works.find(o=>o.key===d.m.edit)
 return Math.max(0,me.stock[i]-(d?Math.max(0,used(d.w,i)-(base?used(base,i):0)):0))
}
function trade(i){
 popup(i==null?'5こ出す素材を選ぶ':'1こもらう素材を選ぶ','<small>作りかけの分は取ってあるよ</small><div class=grid>'+me.stock.map((n,j)=>btn(icon(j)+'×'+tradable(j),i==null?'trade('+j+')':'exchange('+i+','+j+')','',i==null?tradable(j)<5:i===j)).join('')+'</div>')
}
function exchange(i,j){if(tradable(i)<5||i===j)return;me.stock[i]-=5;me.stock[j]++;stock();tip('交換したよ！')}
function gacha(){
 page(head('素材ガチャ')+'<h1>キラキラを集めよう</h1><div class=tag>🎟 ガチャ券 '+me.g+' 枚</div><p>1枚で5こ！　どれが出るかな？</p><div class="grid two">'+['ビーズ','ハートと星','どうぶつ','おやつと王かん'].map((n,i)=>btn('<div style="font-size:24px">'+range(4).map(k=>icon(i*4+k)).join('')+'</div>'+n+'<small>🎟 1 枚</small>','roll('+i+')','',!me.g)).join('')+'</div>'+btn('おしごとで券をもらう','jobs()','mint')+btn('素材箱を見る','stock()'))
}
// roll() はガチャの演出つきで fx.js にある
const tasks=[[0,4,8,12,5,6,3,14],[5,0,6,7,13,4,8,1],[1,5,7,2,0,9,6,3]]
// お客さん：それぞれ見た目・名前・ひとことがちがう（自分のドールと見分けがつくように）
const looks={hair:null,tint:0,eye:0,nose:0,lip:0,pin:null,extra:0,collar:0,bagStyle:0,clothColor:null,bagColor:null}
const customers=[
 {name:'ももか',look:{d:0,tint:3,extra:1,clothColor:2,eye:1,collar:1},say:'ピクニックに 持っていきたいな',thanks:'みんなに じまんしちゃう！'},
 {name:'そら',look:{d:1,tint:5,clothColor:3,eye:2,bagColor:3,collar:3},say:'あたらしい バッグに つけたいんだ',thanks:'すっごく かっこいい！'},
 {name:'ひなた',look:{d:2,tint:2,extra:4,clothColor:5,nose:1,collar:2},say:'お友だちと おそろいに したいの',thanks:'おそろいで つけるね！'},
 {name:'りん',look:{d:0,tint:1,extra:3,clothColor:6,lip:2,bagStyle:1},say:'おばあちゃんに プレゼントするの',thanks:'きっと よろこぶよ！'},
 {name:'ゆい',look:{d:2,tint:4,extra:5,clothColor:1,eye:1,pin:5,bagStyle:3},say:'たんじょうびの お祝いに ほしいな',thanks:'さいこうの たんじょうびに なりそう！'},
 {name:'かい',look:{d:1,tint:1,clothColor:4,lip:1,bagColor:4,bagStyle:2},say:'えんそくに 持っていくんだ',thanks:'はやく つけて 出かけたい！'}].map(c=>({...c,look:{...looks,...c.look}}))
function customer(j){return customers[(me.xp+j*2)%customers.length]}
const minParts=[3,4,3]
function jobExtra(j){return j===1?(me.xp%2?'text':'color'):j===2?'text':null}
function extraDone(j){let x=jobExtra(j);return !x||(x==='text'?!!w.text:w.a.some(p=>p.c!=null||p.dc!=null))}
function req(j){let a=tasks[j],n=me.xp%8;return range(j+1).map(k=>a[(n+k)%8])}
function askJob(j){
 let x=jobExtra(j)
 return (j===2?req(j).map(i=>names[i]).join('→')+' の順に':req(j).map(i=>names[i]).join('と')+'を入れて')+'、'+minParts[j]+'こ以上'+(x==='text'?'・文字も入れてね':x==='color'?'・どれか1つ色をかえてね':'で作ってね')
}
function meets(j){return req(j).every((n,i)=>j===2?w.a[i]?.id===n:w.a.some(a=>a.id===n))&&w.a.length>=minParts[j]&&extraDone(j)}
function shortJob(j){let x=jobExtra(j);return minParts[j]+'こ以上'+(j===2?'・この順':'')+(x==='text'?'・文字':x==='color'?'・色かえ':'')}
function jobs(){
 page(head('おしごと')+'<p>お客さんの おねがいを かなえよう</p>'+range(3).map(j=>{let c=customer(j);return btn('<div class=row>'+cv('client'+j,120,172)+'<div class=order><b>'+c.name+'さん　'+'★'.repeat(j+1)+'</b><small class=say>「'+c.say+'」</small><div>'+req(j).map(icon).join(j===2?'→':'')+'</div><small>'+shortJob(j)+'　🎟 +'+(j+1)+'</small></div></div>','job('+j+')')}).join('')+'<small>材料は お店のもの。3件ごとに 🎨 も もらえるよ</small>')
 range(3).forEach(j=>avatar(ctx('client'+j),customer(j).look,null,60,0,172))
}
function job(j){begin(0,{kind:'job',job:j,info:askJob(j)})}
function others(f){return row(...S.map((p,i)=>p===me?'':btn(esc(p.name),f+'('+i+')','mint')).filter(Boolean))}
let wish={}
function ask(){
 wish={from:state.current}
 page(head('お願いカード')+'<p>送ったお願いは相手の「お手紙」に届くよ</p><div class=card><h2>どの形がいい？</h2><div class=grid style="grid-template-columns:repeat(4,1fr);margin:10px 0">'+[4,5,6,8,9,10,11,12].map(i=>btn(icon(i),'wish.id='+i+';wishPreview()')).join('')+'</div><h2>好きな色は？</h2>'+swatches('wishColor')+'</div><input id=asktext placeholder="入れてほしい文字（空でもOK）" maxlength=10><div id=wishpreview></div><b>だれにお願いする？</b>'+others('sendWish')+btn('おまかせにもどす','ask()'))
 wishPreview()
}
function wishColor(i){wish.c=i;wishPreview()}
function wishPreview(){$('wishpreview').innerHTML=(wish.id==null?'形はおまかせ':icon(wish.id))+'　'+(wish.c==null?'色はおまかせ':'<span class=sw style="background:'+colors[wish.c]+'"></span>')}
function sendWish(i){
 wish.text=$('asktext').value.trim();wish.key=uid();S[i].mail.unshift(wish);save();handoff(i,'mail()')
}
function handoff(i,go){
 page('<div style="margin:auto 0;display:grid;gap:25px"><div style="font-size:70px">💌</div><h1>'+esc(S[i].name)+' さんに<br>スマホをわたしてね</h1>'+btn('交代したよ！','swap('+i+');'+go,'hot')+(duo?'':btn('あとで','home()'))+'</div>')
}
function mail(){
 page(head('お手紙')+(me.mail.length?me.mail.map((o,i)=>btn((o.work?'🎁 プレゼント':'💌 おねがい')+'　'+esc(S[o.from].name)+' より '+(o.read?'✓':'NEW'),o.work?'unwrap('+i+')':'readWish('+i+')')).join(''):'<p>プレゼントやお願いがここに届くよ</p>')+btn('お願いを送る','ask()','mint'))
}
function readWish(i){
 let q=me.mail[i]
 popup('お願いカード','<div class=card>'+(q.id==null?'形はおまかせ':icon(q.id))+'　'+(q.c==null?'色はおまかせ':'<span class=sw style="background:'+colors[q.c]+'"></span>')+'<h2>'+esc(q.text)+'</h2></div><p>あとはおまかせ！ 材料も色かえも無料だよ</p>'+btn('作ってあげる','forWish('+i+')','hot',q.read))
}
function forWish(i){
 let q=me.mail[i]
 begin(0,{kind:'wish',to:q.from,request:q.key,color:q.c,info:S[q.from].name+' のお願い'},{type:0,a:q.id==null?[]:[{id:q.id,c:q.c}],text:q.text,font:0,plate:0})
}
function giveTo(i){popup('だれに贈る？',others('chooseGift')+'<p>自分の分は手元に残るよ</p>');giftIndex=i}
let giftIndex,parcel
function chooseGift(i){wrap(me.works[giftIndex],i)}
function wrap(o,i,request){
 parcel={source:copy(o),work:copy(o),to:i,request,from:state.current,box:0,part:0}
 popup('おそろいを贈ろう',row(cv('sender',340),cv('recipient',340))+'<small>自分用　／　'+esc(S[i].name)+' さん用</small>'+btn('全身 ⇄ バッグ','parcel.full=!parcel.full;showWrap()','tiny')+'<div class=strip id=giftparts>'+o.a.map((p,k)=>btn(cv('gp'+k,100),'parcel.part='+k+';showWrap()')).join('')+'</div><p id=part></p>'+row(...[0,1,2,3,4].map(k=>btn('<span class=sw style="background:'+colors[k]+'"></span>','giftColor('+k+')','tiny')),btn('戻す','giftColor(null)','tiny'))+'<input id=dedication maxlength=10 placeholder="相手の名前やことば" oninput="showWrap()" value="'+esc(o.text)+'">'+row(...['🎁','💝','🎀'].map((b,j)=>btn(b,'parcel.box='+j+';showWrap()')))+btn('贈る','deliver()','hot'))
 showWrap()
}
function giftColor(k){let p=parcel.work.a[parcel.part];p.c=k??parcel.source.a[parcel.part].c;showWrap()}
function showWrap(){
 let {source,work,to,box,part}=parcel;work.text=$('dedication').value.trim()
 photo(ctx('sender'),[me],[source],2,!parcel.full);photo(ctx('recipient'),[S[to]],[work],1,!parcel.full)
 work.a.forEach((p,k)=>{let g=ctx('gp'+k);g.clearRect(0,0,100,100);piece(g,p,46,54,78)})
 Array.from($('giftparts').children).forEach((b,k)=>b.classList.toggle('on',k===part))
 $('part').textContent=['🎁','💝','🎀'][box]+' '+names[work.a[part].id]+'を色ちがいに（ペア特典）'
}
function receive(p,o){let r={...copy(o),key:uid(),gift:true,label:o.text||'おそろい'};p.wear=r;p.works.unshift(r)}
function deliver(){
 let {source,work,to,request}=parcel
 if(request){let q=me.mail.find(q=>q.key===request);if(q.read)return;q.read=true;receive(me,source)}
 else me.wear=source
 me.sent.unshift(copy(work));S[to].mail.unshift({...parcel,key:uid()});save();handoff(to,'unwrap(0)')
}
function unwrap(i){let q=me.mail[i];popup(esc(S[q.from].name)+' さんから','<div class=package style="font-size:83px">'+['🎁','💝','🎀'][q.box]+'</div>'+btn(q.read?'写真を見る':'あける！','openGift('+i+')','hot'))}
function openGift(i){
 let q=me.mail[i];if(!q.read){receive(me,q.work);q.read=true;save()}cheer()
 popup('おそろいだよ！','<div class=reveal>'+cv('present',320)+'</div>'+btn('ふたりで写真','giftPic('+i+')','hot'));draw('present',q.work)
}
function giftPic(i){let q=me.mail[i];shoot(false,q.from,[q.work,q.source])}
function secret(){popup('ひみつのペア工房','<p>ふたりで星のチャームを作って交換！<br>お願いにこたえるときは「お手紙」へ。<br>ひとりずつ、ないしょでかざろう。<br>さいごに同時におひろめするよ。</p>'+others('secretStart'))}
function secretStart(i){duo={other:i,start:state.current};begin(0,{kind:'secret',info:'星をかざってね'},{a:[{id:5}],type:0,text:'',font:0})}
function secondHalf(){duo.other=duo.other===state.current?duo.start:duo.other;begin(0,{kind:'secret',info:'星をかざってね'},{a:[{id:5}],type:0,text:'',font:0})}
let frameData
function shoot(close=false,other=null,works=null){
 frameData={other,close,bg:0,hide:false,works};studio()
}
function studio(){
 let {other,close,bg,works}=frameData,people=other==null?[me]:[me,S[other]]
 page(head('写真スタジオ')+'<div class=stage>'+cv('photo',1080,other==null?1350:1080)+'</div>'+row(...['工房','さくら','ミント','星空'].map((b,i)=>btn(b,'frameData.bg='+i+';studio()',bg===i?'on tiny':'tiny')))+row(btn(close?'全身':'バッグを拡大','frameData.close=!frameData.close;studio()'),btn('ひとり','shootPair(null)'),btn('ふたり','popup("だれと撮る？",others("shootPair"))'))+btn(frameData.hide?'文字を見せる':'名前や文字をかくす','frameData.hide=!frameData.hide;studio()')+btn('写真を保存','downloadPhoto()','hot')+'<small>写真に名前が入っていないか確認してね</small>')
 photo(ctx('photo'),people,(works||people.map(p=>p.wear)).map(o=>o&&frameData.hide?{...o,text:''}:o),bg,close)
}
function shootPair(i){frameData.other=i;frameData.works=null;studio()}
async function savePhoto(){
 const dl=await window.claude?.use?.('downloads').catch(()=>null)
 if(!dl){let a=document.createElement('a');a.href=$('photo').toDataURL('image/png');a.download='kirari.png';a.click();return tip('保存したよ！')}
 $('photo').toBlob(b=>dl.save({filename:'kirari.png',data:b}).then(()=>tip('保存したよ！')).catch(e=>{if(e?.code!=='declined')tip('写真を長押しして保存してね')}),'image/png')
}
function downloadPhoto(){
 let img=$('photo').toDataURL('image/png')
 popup('写真ができたよ','<img style="max-height:53dvh;border-radius:14px" src="'+img+'"><p>写真を長押ししても保存できるよ</p>'+btn('写真を保存する','savePhoto()','hot'))
}
