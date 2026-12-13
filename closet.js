// Local pivots and curved seams in the original 1536px atlas.
const heads=[
 [337,296,284,225,383,218,335,246,337,266],
 [784,282,729,216,820,206,776,231,779,253],
 [1203,301,1165,225,1250,237,1204,253,1203,271]]
const seams=[
 [[110,330],[269,321],[288,315],[305,307],[315,309],[316,282],[358,282],[361,311],[374,307],[398,320],[421,326],[542,329]],
 [[563,282],[700,280],[735,280],[762,299],[762,265],[805,265],[807,300],[837,280],[868,282],[982,295]],
 [[1010,334],[1128,336],[1160,322],[1173,315],[1181,318],[1183,284],[1222,284],[1226,318],[1240,316],[1278,331],[1297,351],[1311,379],[1318,398],[1322,410],[1460,410]]]
const palette=['#704635','#352639','#bb6847','#a45275','#6d539d','#32667b']
const layers=new Map()
function layer(p,face){
 const j=face?p.hair??p.d:p.d,key=face?[j,p.tint,p.eye,p.nose,p.lip,p.pin].join('/'):['b',j,p.hair??j,p.bagColor,p.clothColor].join('-')
 if(layers.has(key))return layers.get(key)
 const left=[110,563,1010][j],right=[542,982,1460][j],c=make(right-left)
 c.height=face?414:1024
 let g=c.getContext('2d'),[hx,hy,a,b,e,f,n,v,m,t]=heads[j]
 g.translate(-left,0);g.save();g.beginPath()
 g.moveTo(left,face?0:1024)
 for(let [x,y] of seams[j]){if(face&&j===1&&Math.abs(x-hx)>25)y=273;if(face&&Math.abs(x-hx)<25){if(x<hx){g.lineTo(hx-26,hy-3);g.quadraticCurveTo(hx,hy+5,hx+26,hy-3)}continue}g.lineTo(x,y+(face?3:0))}
 g.lineTo(right,face?0:1024);g.closePath();g.clip()
 const tinted=face?null:bodyArt({...p,hairColor:null})
 if(tinted)g.drawImage(tinted,left,0);else g.drawImage(dolls,0,0)
 g.restore()
 if(!face&&p.hair!=null&&j!==p.hair){
 // Keep the original shading while matching neck, hands and ankles to the portrait.
 const skinPaths=[
 'M315 280H358L365 322Q336 329 311 322Z M288 484Q288 469 311 455Q329 447 343 481Q355 439 395 485L377 508L343 494L311 509Z M249 839H417V913H249Z',
 'M761 265H806L812 306Q781 317 754 306Z M650 577Q661 551 690 564L662 599Z M863 564Q882 551 903 577L890 599Z',
 'M1182 282H1223L1228 323Q1202 335 1177 323Z M1156 533Q1161 502 1192 504Q1207 505 1212 536Q1221 482 1266 532L1245 558L1212 543L1181 559Z M1104 887H1318V925H1104Z']
 const diff=[0,.62,1][p.hair]-[0,.62,1][j]
 g.save();g.globalCompositeOperation='source-atop'
 g.fillStyle=diff>0?'rgba(183,71,18,'+diff*.39+')':'rgba(255,238,226,'+(-diff)*.43+')'
 g.fill(new Path2D(skinPaths[j]));g.restore()
 }
 if(face){
 if(p.tint){
 let pix=g.getImageData(0,0,c.width,c.height),u=pix.data,base=palette[p.tint].slice(1).match(/../g).map(x=>parseInt(x,16))
 for(let i=0;i<u.length;i+=4){
 if(!u[i+3])continue
 let x=i/4%c.width+left,y=Math.floor(i/4/c.width),r=u[i],l=u[i+1],z=u[i+2]
 if(Math.hypot((x-a)/32,(y-b)/21)<1||Math.hypot((x-e)/32,(y-f)/21)<1||j===2&&y<99&&z>r||j===0&&x>410&&x<450&&y>120&&y<157)continue
 let skin=Math.max(0,Math.min(1,(1.16-Math.hypot((x-n)/[113,112,106][j],(y-v)/[98,117,119][j]))*6))
 let mix=Math.max(0,Math.min(1,(217-skin*67-r)/40))
 let light=(r*.33+l*.5+z*.17)/255
 for(let k=0;k<3;k++){
 let val=light<.41?base[k]*light/.41:base[k]+(255-base[k])*(light-.41)/.59
 u[i+k]+=(val-u[i+k])*mix*.89
 }
 }
 g.save();g.resetTransform();g.putImageData(pix,0,0);g.restore()
 }
 function oval(x,y,r,s,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,r,s,0,0,Math.PI*2);g.fill()}
 for(let [x,y] of [[a,b],[e,f]]){
 if(p.eye===1){oval(x-6,y-5,4.3,4.3,'#fff');oval(x+6,y+6,2,2,'#ffede4')}
 if(p.eye===2){g.save();g.globalCompositeOperation='screen';oval(x,y,15,14,'#204f65');g.restore();oval(x-6,y-5,3,3,'white')}
 if(p.nose===2)for(let i=-1;i<=1;i++)oval(x+i*8,y+32-i*i*4,1.8,1.6,'#93432999')
 }
 if(p.nose===1){oval(n,v+1,8,5,'#f6696555');oval(n+2,v-1,2,1.6,'#fff8eb')}
 if(p.lip){
 g.save();g.translate(m,t);g.rotate([-.067,-.11,.122][j]);g.fillStyle=p.lip===1?'#9e4239':'#ea6776a8'
 g.beginPath();g.moveTo(-17,-3);g.quadraticCurveTo(0,5,17,-3);g.quadraticCurveTo(0,p.lip===1?22:10,-17,-3);g.fill()
 if(p.lip===1)oval(0,6,7,2.4,'#f4938b')
 g.restore()
 }
 if(p.pin!=null)piece(g,{id:p.pin},hx-104,121,76)
 }
 if(layers.size>=12)layers.delete(layers.keys().next().value)
 let item=[c,left];layers.set(key,item);return item
}
function pose(g,p,w,x,y,h,time=0,tap=0){
 let [mid,ax,ay]=anchorOf(p),s=h/1024,[hx,hy]=heads[p.hair??p.d],[nx,ny]=heads[p.d]
 let wave=Math.sin(time*1.51),lift=2.6*Math.sin(time*2.1)
 g.save();g.translate(x,y+lift*s);g.scale(s,s);g.translate(0,975);g.rotate(.008*wave);g.translate(-mid,-975)
 let [body,bx]=layer(p,false),[face,fx]=layer(p,true)
 if(p.extra){g.save();g.translate(nx,ny);g.rotate(.021*Math.sin(time*1.51+.32*wave)+tap*.029);g.translate(-hx,-hy);hairShape(g,{d:p.hair??p.d,hair:p.extra,hairColor:p.tint||null,surface:face,offset:fx},hx);g.restore()}
 g.drawImage(body,bx,0);coordDetail(g,p);g.save();g.translate(nx,ny);g.rotate(.021*Math.sin(time*1.51+.32*wave)+tap*.029)
 g.drawImage(face,fx-hx,-hy);g.restore()
 
 if(w){
 g.translate(ax,ay);g.rotate(.34+.055*Math.sin(time*1.51-.4*wave)+.225*tap)
 let scale=(p.d===1?112:125)/(w.text?285:244)
 if(!w.type&&w.a.length<=3){
 ring(g,0,0,12);let len=w.text?85:105
 line(g,0,12,0,len,5);if(w.text)line(g,0,len,-12,len+9,4)
 w.a.forEach((part,i)=>piece(g,part,0,20+(len-26)*(i+.5)/w.a.length,Math.min(part.id<4?30:55,82/w.a.length+3)))
 if(w.text){
 g.translate(-12,len+15);g.rotate(-.22);g.beginPath();g.roundRect(-56,-15,112,30,9)
 g.fillStyle=['#fff1dc','#ffd6e6','#c8eafe','#e3d6ff'][w.plate||0];g.fill();g.strokeStyle='#bf8345';g.lineWidth=2;g.stroke()
 g.fillStyle='#582f32';g.textAlign='center';g.textBaseline='middle';g.font='bold 21px '+fonts[w.font];g.fillText(w.text,0,1,104)
 }
 }else charm(g,w,-160*scale,-32*scale,scale)
 }
 g.restore()
}
function live(id,person,zoom=false,setting){
 let el=$(id),g=ctx(id),w=el.width,h=el.height,hit=-2000,last=-100
 const still=setting??state.still??window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 function tick(now){
 if($(id)!==el||el.loop!==tick)return
 if(now-last>=23){
 let dt=(now-hit)/1000
 g.clearRect(0,0,w,h)
 pose(g,person,me.wear,w/2,10,zoom?1300:h-26,still?0:now/1000,dt>=0&&dt<1.25?Math.sin(dt*15)*Math.exp(-dt*2.9):0)
 last=now
 }
 if(!still&&window.requestAnimationFrame)window.requestAnimationFrame(tick)
 }
 el.loop=tick;tick(window.performance?.now()||0)
 if(id==='model')el.parentNode.onclick=e=>{
 if(e.target!==el.parentNode&&e.target!==el&&!e.target.classList.contains('spark'))return
 const box=el.getBoundingClientRect(),dy=(e.clientY-box.top-box.height/2)/Math.min(box.height/1060,box.width/560)+530
 if(still||Math.abs(dy-anchorOf(me)[2]-55)<88)openOnBag()
 else if(state.homeMode!==1){hit=performance.now();note(88)}
 }
}
for(let q of S)if(!q.lookVersion){
 q.extra=q.hair||0;q.hair=q.d;q.tint=[0,1,2,3,2,4][q.hairColor]||0;q.lookVersion=3
}
if(state.homeMode===0&&state.still==null)state.still=true
const hairNames=['いつもの髪','ロング','サイドポニー','ツインテール','おだんご','ツインおだんご']
const collarNames=['そのまま','リボンえり','レースえり','星のブローチ']
const bagStyleNames=['そのまま','キルト','まえポケット','金のリボン']
const toneNames=[['栗色','こげ茶','キャラメル','ベリー','はちみつ','すみれ'],['空色','さくら','ミント','すみれ','ミルクティー','青ねずみ'],['夜空','ベリー','ミント','キャラメル']]
const samples=[[0,0,0,0,0,0,null],[1,1,0,0,0,0,null],[2,2,0,0,0,0,null],[0,2,3,1,1,1,7],[1,0,5,2,2,0,5],[2,1,2,1,0,2,6]].map(([d,hair,tint,eye,nose,lip,pin])=>({d,hair,tint,eye,nose,lip,pin,extra:0,collar:0,bagStyle:0,clothColor:null,bagColor:null}))
const panels=[
 ['コーデ','sample',['あおぞら','こかげ','すみれ','いちご','ラムネ','あんず']],
 ['髪型','hair',['ボブ','ショート','ポニー']],
 ['髪色','tint',['もと','すみ','あんず','ベリー','すみれ','マリン']],
 ['服','d',['ニット','パーカー','サロペット']],
 ['ピン','pin',[null,4,5,6,7,15]],
 ['目','eye',['いつもの','きらきら','うみ色']],
 ['鼻・ほほ','nose',['いつもの','ぽっ','そばかす']],
 ['口','lip',['にっこり','わらう','ピンク']],
 ['設定','prefs',[]],['結び方','extra',hairNames],['服の色','clothColor',['もと',...toneNames[1]]],['えり','collar',collarNames],['バッグ','bagStyle',bagStyleNames],['かばん色','bagColor',['もと',...toneNames[2]]]]
let motionDraft,pin,tryOn,part,stillDraft,closetMore=false
function resetOutfit(){
 tryOn={...samples[me.d]}
 for(let key in tryOn)if(me[key]!=null)tryOn[key]=me[key]
 pin=me.pin??null;tryOn.pin=pin;tryOn.spot=me.spot??null
 stillDraft=state.still??!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 motionDraft=stillDraft?0:state.homeMode||2;$('nick').value=me.name;dress()
}
function stylePage(){
 part=0
 page('<header>'+btn('もどる','home()','tiny')+'<b>着せかえ</b>'+btn('やり直す','resetOutfit()','tiny')+'</header><div class=stage>'+cv('look',620,1040)+'</div><div id=tabs></div><div class="card picks"><div id=outfits></div><div id=settings><input id=nick maxlength=5 placeholder="あだ名"><small>本名は入れないでね</small><div id=motion></div></div></div>'+btn('これにする','setLook()','hot'),'closet')
 resetOutfit()
}
function closetTab(i){part=i;dress()}
function choose(i){
 let [,key,opts]=panels[part]
 if(!part){tryOn={...samples[i]};pin=tryOn.pin}
 else if(key==='pin')pin=opts[i]
 else tryOn[key]=key.endsWith('Color')?(i?i-1:null):i
 dress()
}
function dress(){
 tryOn.pin=pin
 // かんたん：よく使う4つだけ。くわしく：ぜんぶ
 const easy=[0,1,10,12],show=closetMore||!easy.includes(part)?panels.map((_,i)=>i):easy
 $('tabs').innerHTML=show.map(i=>btn(panels[i][0],'closetTab('+i+')',part===i?'on':'')).join('')+btn(closetMore?'かんたん':'くわしく','closetMore=!closetMore;if(!closetMore&&!['+easy+'].includes(part))part=0;dress()','mint')
 const [,key,opts]=panels[part],pics=[0,1,3,5,6,7].includes(part)
 $('settings').hidden=part!==8
 $('motion').innerHTML=row(...['静かに','ゆらゆら','タップも'].map((s,i)=>btn(s,'motionDraft='+i+';stillDraft='+(!i)+';dress()',motionDraft===i?'on':'')))
 let box=$('outfits');box.className=opts.length===6&&part!==9?'six':opts.length>3?'four':'three'
 box.innerHTML=opts.map((s,i)=>{
 let sel=part===0?Object.keys(samples[i]).every(k=>tryOn[k]===samples[i][k]):tryOn[key]===(key==='pin'?s:key.endsWith('Color')?(i?i-1:null):i)
 let name=key.endsWith('Color')?'<span style="background:'+(i?(part===10?clothColors:bagColors)[i-1]:'#f2dec7')+'"></span>'+s:key==='pin'?s==null?'なし':icon(s):key==='tint'?'<span style="background:'+palette[i]+'"></span>'+s:(pics?cv('pick'+i,150,144):'')+s
 return btn(name,'choose('+i+')',sel?'on':'')
 }).join('')
 if(pics)opts.forEach((s,i)=>{
 let p=part?{...tryOn,[key]:i}:samples[i],g=ctx('pick'+i)
 if(part===3)pose(g,p,me.wear,75,-86,310)
 else if(!part)pose(g,p,me.wear,75,0,191)
 else pose(g,p,null,75,part>=5?-75:-2,part>=5?630:388)
 })
 live('look',tryOn,[1,2,4,5,6,7,9].includes(part),stillDraft)
}
function setLook(){
 Object.assign(me,tryOn,{pin,name:$('nick').value.trim().slice(0,5)||me.name})
 state.homeMode=motionDraft;state.still=stillDraft;home()
}
Promise.all([dolls,gems,room].map(i=>i.decode())).then(()=>home()).catch(()=>A.innerHTML=btn('絵をもう一度よみこむ','location.reload()'))
