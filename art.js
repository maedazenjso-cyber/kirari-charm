const names='パール ピンク宝石 ミント ラメ ハート 星 花 リボン うさぎ くま ねこ ペンギン いちご ドーナツ マカロン 王かん'.split(' '), colors=['#fa6394','#74c7ff','#a786ee','#66d4a4','#ffbc3f','#ee674f','#ffacbb','#3899aa','#6761ce','#89bc4a','#c18664','#728099'],fonts=['sans-serif','serif','cursive','monospace']
const [dolls,gems,room]=['doll','gems','room'].map(src=>{let i=new Image;i.src=src+'.png';return i})
const copy=x=>JSON.parse(JSON.stringify(x)),make=(n)=>{let c=document.createElement('canvas');c.width=c.height=n;return c}
let cache={}
function jewel(id,color){
 let key=id+':'+color
 if(cache[key])return cache[key]
 let c=make(240),g=c.getContext('2d'),w=gems.width/4
 g.drawImage(gems,id%4*w+2,Math.floor(id/4)*w+2,w-4,w-4,0,0,240,240)
 if(color!=null){
 let p=g.getImageData(0,0,240,240),d=p.data,rgb=colors[color].slice(1).match(/../g).map(n=>parseInt(n,16))
 for(let i=0;i<d.length;i+=4){
 let l=(d[i]*.3+d[i+1]*.55+d[i+2]*.15)/255
 if(l<.32||id===6&&Math.hypot(i/4%240-120,Math.floor(i/960)-120)<31)continue
 for(let k=0;k<3;k++)d[i+k]=l<.77?rgb[k]*l/.77:rgb[k]+(255-rgb[k])*(l-.77)/.23
 }g.putImageData(p,0,0)
 }
 return cache[key]=c
}
function piece(g,p,x,y,w){
 g.save();g.translate(x,y);g.shadowColor='#5d313651';g.shadowBlur=4;g.shadowOffsetY=3
 g.drawImage(jewel(p.id,p.c),-w/2,-w/2,w,w)
 if(p.deco!=null)g.drawImage(jewel(p.deco,p.dc),-w*.03,-w*.63,w*.48,w*.48)
 g.restore()
}
function line(g,x,y,X,Y,width){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineCap='round';g.strokeStyle='#a86122';g.lineWidth=width;g.stroke();g.strokeStyle='#ffe9a7';g.lineWidth=width*.52;g.stroke()
}
function ring(g,x,y,r){
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=7;g.strokeStyle='#b06b31';g.stroke();g.strokeStyle='#ffdf84';g.lineWidth=4;g.stroke();g.lineWidth=1.5;g.strokeStyle='#fff6d0';g.stroke()
}
function layout(w){
 let a=w.a,n=a.length,total=a.reduce((s,p)=>s+(p.id<4?39:68),0),k=Math.min(1.4,204/(total||1)),y=69
 return a.map((p,i)=>{
 let size=(p.id<4?39:68)*k,b=2*Math.PI*i/n,spot
 if(w.type===1)spot=[160+93*Math.sin(b),166-93*Math.cos(b),Math.min(91,510/Math.max(1,n))*(p.id<4?.72:1)]
 else if(w.type===2)spot=[160+(i%2?1:-1)*(38+8*Math.sin(i)),88+172*(i+.5)/n,Math.min(p.id<4?48:80,310/n)]
 else if(w.type===3)spot=[160+Math.cos(i*2.4)*Math.sqrt(i)*31,166+Math.sin(i*2.4)*Math.sqrt(i)*31,Math.min(68,150/Math.sqrt(n))]
 else{y+=size;return [160,y-size/2,size]}
 // わっか・チェーン・シャカシャカは、指で動かした場所（p.x, p.y）があればそこに置く
 if(Number.isFinite(p.x)&&Number.isFinite(p.y))spot=placeOn(w,p.x,p.y,spot[2])
 return spot
 })
}
// 型ごとに置ける範囲へおさめる（320四方の作業台の座標）
function placeOn(w,x,y,size){
 if(w.type===1){
  // わっかの上ならどこでも（輪にそってすべらせる）
  let dx=x-160,dy=y-166,d=Math.hypot(dx,dy)
  if(d<1){dx=0;dy=-1;d=1}
  return [160+93*dx/d,166+93*dy/d,size]
 }
 if(w.type===2)return [Math.min(258,Math.max(62,x)),Math.min(w.text?250:268,Math.max(86,y)),size]
 if(w.type===3){
  // シャカシャカの丸の中ならどこでも
  let dx=x-160,dy=y-166,d=Math.hypot(dx,dy),r=Math.max(0,100-size*.45)
  if(d>r){dx*=r/d;dy*=r/d}
  return [160+dx,166+dy,size]
 }
 return [x,y,size]
}
function charm(g,w,x=0,y=0,scale=1,selected=-1,shake=1){
 g.save();g.translate(x,y);g.scale(scale,scale)
 let pos=layout(w),t=w.type
 ring(g,160,32,24);ring(g,160,60,9)
 if(t===1)ring(g,160,166,93)
 else if(t===3){
 ring(g,160,166,105);g.fillStyle='#f5dbea92';g.fill()
 for(let i=0;i<28;i++){g.fillStyle=i%2?'white':'#ecb261';g.fillRect(160+Math.cos(i*4)*90,166+Math.sin(i*7)*47,4,4)}
 }else if(t===2){
 for(let i=0;i<14;i++)ring(g,160,74+14*i,8)
 pos.forEach(([x,y])=>line(g,160,y-17,x,y,4))
 }else line(g,160,64,160,w.text?284:pos.length?pos.at(-1)[1]+pos.at(-1)[2]*.4:120,7)
 if(w.text&&t)line(g,160,263,160,284,5)
 // えらんでいるパーツは、重なっても見えるように一番上に描く
 const order=pos.map((_,i)=>i).filter(i=>i!==selected);if(selected>=0&&selected<pos.length)order.push(selected)
 order.forEach(i=>{let [x,y,b]=pos[i]
 if(t===3&&shake<1){let v=Math.sin(shake*Math.PI)*15;x+=v*Math.sin(shake*22+i);y+=v*Math.cos(shake*19+i)}
 piece(g,w.a[i],x,y,b)
 if(i===selected){g.beginPath();g.arc(x,y,b*.58,0,7);g.lineWidth=3;g.strokeStyle='#d14d77';g.setLineDash([5,5]);g.stroke();g.setLineDash([])}
 })
 if(w.text){
 let grad=g.createLinearGradient(0,275,0,319);grad.addColorStop(0,'white');grad.addColorStop(1,['#ffdfae','#ffbad5','#a8dbfb','#d3bbf9'][w.plate||0])
 g.beginPath();g.roundRect(60,275,200,42,13);g.fillStyle=grad;g.fill();g.lineWidth=3;g.strokeStyle='#ce8c3c';g.stroke()
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#5c3524';g.font='bold 29px '+fonts[w.font];g.fillText(w.text,160,298,185)
 }g.restore()
}
const anchors=[[332,415,586],[777,838,447],[1240,1282,620]]
// Where a charm may hang on each outfit's bag (atlas px): top-left, top-right, bottom-left corners.
// The crossbody bag is tilted, so each area is a parallelogram that follows the bag.
const spotArea=[[[254,578],[419,578],[254,715]],[[692,400],[853,362],[719,500]],[[1150,586],[1318,586],[1150,733]]]
const clamp01=x=>Math.min(1,Math.max(0,x))
function spotPoint(d,u,v){const [[x,y],[x1,y1],[x2,y2]]=spotArea[d];return [x+u*(x1-x)+v*(x2-x),y+u*(y1-y)+v*(y2-y)]}
function spotUV(d,X,Y){
 const [[x,y],[x1,y1],[x2,y2]]=spotArea[d],a=x1-x,b=x2-x,c=y1-y,e=y2-y,det=a*e-b*c,dx=X-x,dy=Y-y
 return [(e*dx-b*dy)/det,(a*dy-c*dx)/det]
}
const spotHome=anchors.map(([,x,y],d)=>spotUV(d,x,y).map(clamp01))
// p.spot is [u,v] (0-1) inside the area, so it carries over when the outfit changes.
function anchorOf(p){
 const [mid,ax,ay]=anchors[p.d],s=p.spot
 if(!Array.isArray(s)||s.length!==2||!s.every(Number.isFinite))return [mid,ax,ay]
 return [mid,...spotPoint(p.d,clamp01(s[0]),clamp01(s[1]))]
}
const cuts=[[110,542],[563,982],[1010,1460]]
const hairColors=['#754631','#40302c','#a76b39','#6c354d','#b18250','#595481']
const clothColors=['#698cc0','#cf789c','#75a691','#946bab','#c9a070','#717b98']
const bagColors=['#304364','#924f7a','#37958e','#a77441']
const outfitCache=new Map()
const mix=(a,b,t)=>a+(b-a)*t
function tint(rgb,i,color,pivot,amount){
 if(color==null||amount<=0)return
 const l=.2126*rgb[i]+.7152*rgb[i+1]+.0722*rgb[i+2]
 for(let k=0;k<3;k++){
  const v=l<pivot?color[k]*l/pivot:mix(color[k],255,(l-pivot)/(255-pivot))
  rgb[i+k]=mix(rgb[i+k],v,amount)
 }
}
const rgbColor=(list,i)=>list[i]?.slice(1).match(/../g).map(x=>parseInt(x,16))
function bodyArt(p){
 const {d,hairColor,clothColor,bagColor}=p
 const [left,end]=cuts[d]
 if(hairColor==null&&clothColor==null&&bagColor==null)return null
 const key=[d,hairColor,clothColor,bagColor].join(':')
 if(outfitCache.has(key))return outfitCache.get(key)
 const c=document.createElement('canvas');c.width=end-left;c.height=1024
 const g=c.getContext('2d');g.drawImage(dolls,left,0,c.width,1024,0,0,c.width,1024)
 const img=g.getImageData(0,0,c.width,1024), a=img.data
 const hair=rgbColor(hairColors,hairColor),cloth=rgbColor(clothColors,clothColor),bag=rgbColor(bagColors,bagColor)
 for(let i=0;i<a.length;i+=4){
  if(a[i+3]<6)continue
  const x=i/4%c.width+left,y=Math.floor(i/4/c.width),[r,b,g2]=[a[i],a[i+2],a[i+1]]
  const lit=.21*r+.72*g2+.07*b
  const inHair=y<[333,302,398][d]&&r-g2<44&&lit<159&&(r>=b-12)&&!(g2-b>39&&r>130)
  const hairOutside=Math.abs(x-[324,774,1235][d])>[95,89,75][d]
  const faceTop=[161,158,166][d],faceBottom=[312,282,332][d]
  if(hair&&inHair&&(y<faceTop||y>faceBottom||hairOutside)){
   tint(a,i,hair,[69,67,59][d],Math.min(.82,(159-lit)/42))
   continue
  }
  let bagArea=false
  if(d===0)bagArea=x>233&&x<438&&y>526&&y<747&&b-g2>7&&b-r>11&&lit<115
  if(d===1)bagArea=x>674&&x<881&&y>338&&y<574&&b-g2>6&&b-r>7&&lit<106
  if(d===2)bagArea=x>1136&&x<1328&&y>513&&y<779&&r-g2>12&&b-g2>9&&lit<109
  if(bagArea){if(bag)tint(a,i,bag,[53,50,49][d],.87);continue}
  const shirt=y>[322,276,343][d]&&y<[615,608,879][d]&&(
   d===0?b-r>14&&b-g2>7:d===1?Math.abs(g2-r)<42&&g2-b>7&&r-g2<13&&lit>42:
   r-g2>7&&b-g2>3&&lit>70&&lit<213&&x>1050&&x<1420)
  if(cloth&&shirt)tint(a,i,cloth,[146,121,158][d],.86)
 }
 g.putImageData(img,0,0)
 if(outfitCache.size>=16)outfitCache.delete(outfitCache.keys().next().value)
 outfitCache.set(key,c);return c
}
function hairShape(g,p,mid){
 if(!p.hair)return
 const d=p.d, base=palette[p.hairColor]||['#644134','#443430','#59392a'][d]
 const top=[35,23,22][d], r=[116,119,130][d]
 function lock(x,y,rx,ry,angle){
  g.save();g.translate(x,y);g.rotate(angle)
  let a=g.createLinearGradient(-rx,0,rx,0);a.addColorStop(0,'#322123');a.addColorStop(.48,base);a.addColorStop(.7,base);a.addColorStop(1,'#38242a')
  g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.fillStyle=a;g.fill()
  g.clip();if(p.surface){g.save();g.globalAlpha=.77;g.drawImage(p.surface,mid-p.offset-68,[54,43,78][d],109,51,-rx,-ry,rx*2,ry*2);g.restore()}for(let k=-3;k<=3;k++){
   g.beginPath();g.moveTo(k*rx/5-10,-ry);g.bezierCurveTo(k*rx/5+rx*.2,-ry*.34,k*rx/5-rx*.14,ry*.38,k*rx/5+7,ry)
   g.strokeStyle=k%2?'#ffead320':'#21151c33';g.lineWidth=k%2?2:3;g.stroke()
  }
  g.restore()
 }
 switch(p.hair){
  case 1:lock(mid+r*.73,283,48,128,-.30);lock(mid-r*.74,281,45,126,.28);break
  case 2:lock(mid+r*.8,236,52,109,-.44);break
  case 3:lock(mid+r*.86,260,37,125,-.28);lock(mid-r*.84,252,36,120,.28);break
  case 4:lock(mid+53,top+27,65,45,.34);break
  case 5:lock(mid+r*.8,top+76,47,54,.35);lock(mid-r*.77,top+74,46,54,-.34);break
 }
}
function coordDetail(g,p){
 const [x,y]=[[330,349],[775,312],[1235,345]][p.d]
 const [bx,by,bw,bh]=[[254,608,157,127],[692,416,160,113],[1150,616,160,137]][p.d]
 if(p.collar){
  g.save();g.translate(x,y);g.shadowColor='#29152666';g.shadowBlur=4;g.shadowOffsetY=3
  if(p.collar===1){
   let sat=g.createLinearGradient(0,-28,0,23);sat.addColorStop(0,'#f8cad6');sat.addColorStop(.44,'#d889a4');sat.addColorStop(1,'#9b4f6d')
   g.fillStyle=sat
   for(let m of [-1,1]){
    g.save();g.scale(m,1);g.beginPath();g.moveTo(0,-2);g.bezierCurveTo(11,-17,29,-25,36,-16);g.bezierCurveTo(43,-4,39,13,23,11);g.lineTo(2,3);g.lineTo(27,30);g.lineTo(14,28);g.lineTo(8,35);g.lineTo(0,9);g.fill();g.restore()
   }
   g.beginPath();g.ellipse(0,0,8,12,0,0,Math.PI*2);g.fill()
  }else if(p.collar===2){
   g.fillStyle='#fff3e3';g.strokeStyle='#e8d8c4';g.lineWidth=2
   g.beginPath();g.moveTo(-30,-19);g.quadraticCurveTo(-4,-4,0,4);g.quadraticCurveTo(7,-4,30,-19);g.bezierCurveTo(54,6,38,40,0,15);g.bezierCurveTo(-39,40,-54,6,-30,-19);g.fill();g.stroke()
   g.shadowBlur=0
   for(let k of [-1,1])for(let n=0;n<5;n++){g.beginPath();g.arc(k*(11+n*6),21-Math.pow(n,1.65),1.7,0,7);g.stroke()}
  }else piece(g,{id:5,c:4},-33,12,42)
  g.restore()
 }
 if(p.bagStyle){
  g.save();g.translate(bx,by)
  if(p.d===1)g.rotate(-.23)
  g.beginPath();g.roundRect(1,1,bw-2,bh-3,16);g.clip()
  const dark='#250f233d',light='#fff4e154'
  if(p.bagStyle===1){
   for(let a=-100;a<220;a+=34)for(const n of [-1,1]){
    g.beginPath();g.moveTo(a,0);g.lineTo(a+n*bh,bh);g.strokeStyle=dark;g.lineWidth=2;g.stroke()
    g.translate(1.5,1.5);g.strokeStyle=light;g.lineWidth=.75;g.stroke();g.translate(-1.5,-1.5)
   }
  }else if(p.bagStyle===2){
   g.beginPath();g.roundRect(22,39,bw-49,bh-55,11);g.fillStyle='#1b0e2a36';g.shadowColor='#27172655';g.shadowBlur=6;g.shadowOffsetY=3;g.fill();g.shadowBlur=0
   g.setLineDash([2,3]);g.lineWidth=1.8;g.strokeStyle=light;g.stroke()
   g.setLineDash([]);line(g,47,48,bw-62,48,3)
  }else{
   const sx=bw*.39,sy=bh*.47
   g.shadowColor='#251a2477';g.shadowBlur=4;g.shadowOffsetY=3
   const m=g.createLinearGradient(0,sy-20,0,sy+22);m.addColorStop(0,'#fff1b7');m.addColorStop(.4,'#c0904b');m.addColorStop(.69,'#f1d68e');m.addColorStop(1,'#946735');g.fillStyle=m
   for(const sign of [1,-1]){g.save();g.translate(sx,sy);g.scale(sign,1);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(38,-40,37,27,0,0);g.lineTo(21,19);g.lineTo(12,16);g.lineTo(8,21);g.closePath();g.fill();g.restore()}
   g.beginPath();g.ellipse(sx,sy,5,7,0,0,7);g.fill()
  }
  g.restore()
 }
}
function avatar(g,p,w,x,y,h){pose(g,p,w,x,y,h)}
function photo(g,people,works,bg,close){
 let W=g.canvas.width,H=g.canvas.height,each=W/people.length
 if(!bg)g.drawImage(room,0,0,W,H)
 else{
 let a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,['','#f6b9ce','#aadadb','#b9acee'][bg]);a.addColorStop(1,'#fff5e5');g.fillStyle=a;g.fillRect(0,0,W,H)
 g.fillStyle='#fff9';g.font='36px serif';for(let i=0;i<45;i++)g.fillText(i%3?'·':'✧',i*157%W,i*353%H)
 }
 people.forEach((p,i)=>{
 g.save();g.beginPath();g.rect(i*each,0,each,H);g.clip()
 let h=Math.min(H*.91,each*2.08),x=(i+.5)*each
 if(close){
 let [mid,ax,ay]=anchorOf(p);h=each*3.2
 avatar(g,p,works[i],x-(ax-mid-48)*h/1024,H*.47-(ay+81)*h/1024,h)
 }else avatar(g,p,works[i],x,H*.5-h/2,h)
 g.restore()
 })
}
