// ふりがな と はじめての案内
// 漢字はそのまま残して上に読みがなをつける。子どもは読めて、大人は漢字で読みやすい。
// 大人は「せってい」で ふりがなを消せる。
{
 // [漢字, よみ, 後ろに続く文字（なくてもよい）, 前にある文字（なくてもよい）]
 const words=[
  ['素材箱','そざいばこ'],['作品集','さくひんしゅう'],['作業台','さぎょうだい'],['筆記体','ひっきたい'],['左上','ひだりうえ'],
  ['素材','そざい'],['作品','さくひん'],['保存','ほぞん'],['写真','しゃしん'],['文字','もじ'],['名前','なまえ'],['場所','ばしょ'],
  ['工房','こうぼう'],['手紙','てがみ'],['自分','じぶん'],['完成','かんせい'],['無料','むりょう'],['材料','ざいりょう'],['作家','さっか'],
  ['交換','こうかん'],['試着','しちゃく'],['交代','こうたい'],['相手','あいて'],['全身','ぜんしん'],['設定','せってい'],['自動','じどう'],
  ['注文','ちゅうもん'],['順番','じゅんばん'],['成功','せいこう'],['不足','ふそく'],['大切','たいせつ'],['以上','いじょう'],['空色','そらいろ'],
  ['星空','ほしぞら'],['夜空','よぞら'],['拡大','かくだい'],['確認','かくにん'],['髪型','かみがた'],['髪色','かみいろ'],['本名','ほんみょう'],
  ['宝石','ほうせき'],['途中','とちゅう'],['一度','いちど'],['別々','べつべつ'],['専用','せんよう'],['登録','とうろく'],['家族','かぞく'],
  ['明朝','みんちょう'],['栗色','くりいろ'],['若葉','わかば'],['水色','みずいろ'],['同時','どうじ'],['見分','みわ'],['手元','てもと'],
  ['大人','おとな'],['一番','いちばん'],['全部','ぜんぶ'],['特典','とくてん'],['部分','ぶぶん'],['消音','しょうおん'],['制作','せいさく'],
  ['色','いろ'],['券','けん'],['枚','まい'],['星','ほし'],['箱','はこ'],['服','ふく'],['髪','かみ'],['鼻','はな'],['口','くち'],['目','め'],
  ['花','はな'],['光','ひかり'],['店','みせ'],['礼','れい'],['客','きゃく'],['王','おう'],['形','かたち'],['手','て'],['指','ゆび'],
  ['上','うえ'],['下','した'],['左','ひだり'],['右','みぎ'],['前','まえ'],['中','なか'],['次','つぎ'],['順','じゅん'],['数','かず'],['件','けん'],
  ['通','つう'],['型','かた'],['輪','わ'],['丸','まる'],['茶','ちゃ'],['青','あお'],['別','べつ'],
  ['人','にん','','[0-9０-９]'],['月','がつ','','[0-9]'],['日','にち','','[0-9]'],['金','かね','','お'],['家','うち','','お'],
  ['作','つく','[るろれっりら]'],['入','い','[れるっりら]'],['願','ねが','い'],['出','で','[るたて]'],['動','うご','[かくきけい]'],
  ['見','み','[るてたせよれ]'],['消','け','[すしさせ]'],['消','き','え'],['使','つか','[うわいっえお]'],['外','はず','[すしさせれ]'],
  ['選','えら','[ぶんばびべ]'],['持','も','[っつちたて]'],['残','のこ','[りる]'],['戻','もど','[るすしせっ]'],['贈','おく','[るっらり]'],
  ['好','す','き'],['変','か','[えわ]'],['置','お','[くいけか]'],['足','た','[りるら]'],['直','なお','[すしせっ]'],['祝','いわ','い'],
  ['着','き','せ'],['新','あたら','し'],['少','すこ','し'],['送','おく','[るっらり]'],['届','とど','[くいけか]'],['長押','ながお','し'],
  ['遊','あそ','[ぶびべばん]'],['開','あ','[けくか]'],['余','あま','[っりる]'],['取','と','[っるりれ]'],['集','あつ','[めま]'],
  ['友','とも','だ'],['撮','と','[るっれ]'],['結','むす','[びぶ]'],['閉','と','[じ]'],['初','はじ','め'],['試','ため','[しす]'],
  ['同','おな','じ'],['終','お','[わえ]'],['進','すす','[むめみ]'],['増','ふ','[えや]'],['付','つ','[けくき]'],['思','おも','[いうっ]'],
  ['読','よ','[みむめ]'],['隠','かく','[すし]'],['描','か','[くい]'],['減','へ','[らるっり]'],['重','かさ','[ね]'],['近','ちか','[くい]'],
  ['離','はな','[すし]'],['回','まわ','[すせし]'],['分','わ','[かけ]'],['休','やす','[みむ]'],['今','いま'],['回','かい']]
 const parts=words.map(([k,,after,before])=>'('+(before?'(?<='+before+')':'')+k+(after?'(?='+after+')':'')+')')
 const re=new RegExp(parts.join('|'),'g')
 const on=()=>typeof me==='undefined'||me.kana!==false
 const skip=new Set(['H1','RUBY','RT','SCRIPT','STYLE','TEXTAREA','INPUT','OPTION'])
 function furi(root){
  if(!on()||!root)return
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
   for(let e=n.parentElement;e&&e!==root.parentElement;e=e.parentElement)if(skip.has(e.tagName)||e.classList?.contains('nokana'))return NodeFilter.FILTER_REJECT
   re.lastIndex=0;return re.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}})
  const list=[];while(walk.nextNode())list.push(walk.currentNode)
  for(const n of list){
   const f=document.createDocumentFragment();let last=0,m
   re.lastIndex=0
   while((m=re.exec(n.data))){
    const i=m.slice(1).findIndex(Boolean)
    if(m.index>last)f.append(n.data.slice(last,m.index))
    const r=document.createElement('ruby');r.append(m[0]);const t=document.createElement('rt');t.textContent=words[i][1];r.append(t);f.append(r)
    last=m.index+m[0].length
   }
   f.append(n.data.slice(last));n.replaceWith(f)
  }
 }
 window.furi=furi
 const watch=new MutationObserver(()=>{watch.disconnect();furi(A);furi(M);furi($('msg'));watch.observe(document.body,{childList:true,subtree:true})})
 watch.observe(document.body,{childList:true,subtree:true})

 // ---- はじめての案内 ----
 // もう遊んでいたデータは、そのまま（家族モードで）続ける
 if(state.started==null){
  const played=S.some(p=>p.works.length||p.xp||p.mail.length)
  state.started=played;if(played)state.family=true
 }
 let pick=0
 window.welcome=function(){
  page('<h1>✧ きらりチャーム工房 ✧</h1><div class=card><h2>ようこそ！</h2><p>きみの ドールを えらんでね</p><div class=grid>'+S.map((p,i)=>btn(cv('wl'+i,180,360),'welcomePick('+i+')',i===pick?'on':'')).join('')+'</div></div><div class=card><p>よびかたを きめてね（本名は 入れないでね）</p><input id=nick class=nokana maxlength=8 placeholder="あだ名" value="'+esc(S[pick].name)+'"></div>'+btn('はじめる','welcomeGo()','hot')+btn('ふりがな なしで はじめる','welcomeGo(true)','tiny'),'welcome')
  S.forEach((p,i)=>avatar(ctx('wl'+i),{...p,wear:null},null,90,0,350))
 }
 window.welcomePick=i=>{let v=$('nick').value;pick=i;welcome();if(v&&!who.includes(v))$('nick').value=v}
 window.welcomeGo=function(adult=false){
  const name=($('nick').value||'').trim().slice(0,8)||who[pick]
  state.current=pick;me=S[pick];me.name=name;me.kana=!adult;me.wear=null
  state.started=true;state.family=false;me.tut=1;save()
  begin(0,{});tip('すきな ビーズを 3こ えらんでね')
 }
 const home0=home
 home=function(){if(!state.started)return welcome();home0()}
 // 1こ目の作品ができるまで、ひとことずつ案内する
 const add0=add
 add=function(i){
  add0(i)
  if(me.tut===1&&!mode.kind){
   const n=w.a.length
   if(n===1)tip('いいね！ あと 2こ')
   else if(n===2)tip('あと 1こ！')
   else if(n>=3){tip('できたら 右上の「完成」を おしてね');document.querySelector('header .on')?.classList.add('nudge')}
  }
 }
 const commit0=commit
 commit=function(){const first=me.tut===1;commit0();if(first){me.tut=0;save();const here=A.firstElementChild;setTimeout(()=>{if(A.firstElementChild===here&&!M.open)tip('バッグに ついたよ！ 「お家」で 見てみよう')},2700)}}
}
