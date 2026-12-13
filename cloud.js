// 作品と素材を、ブラウザだけでなく Claude のアカウントにも保存する。
// iPhone のブラウザがデータを消しても、別の端末で開いても、続きから遊べる。
{
 let ref=null,ready=false,wait=null,busy=false,again=false
 window.cloudSave=()=>{if(!ready)return;clearTimeout(wait);wait=setTimeout(push,1500)}
 async function push(){
  if(!ref)return
  if(busy){again=true;return}
  busy=true
  try{await ref.set({savedAt:state.savedAt||Date.now(),json:JSON.stringify(state)})}
  catch(e){console.warn('クラウド保存に失敗',e)}
  busy=false
  if(again){again=false;push()}
 }
 function adopt(saved){
  state=saved;S=state.players;me=S[state.current]||S[0]
  try{localStorage.kirari1=JSON.stringify(state)}catch{}
  // 遊んでいる途中の画面はこわさない。ホームにいるときだけ描き直す
  if(!M.open&&A.parentNode.className==='home')home()
 }
 async function start(){
  const use=window.claude?.use
  if(!use)return
  const [db,user]=await Promise.all([use('db'),use('user')])
  if(!db||!user)return
  const id=await user.id()
  if(!id)return
  ref=db.doc('data/users/'+id+'/kirari1')
  // サーバーから届いた答えだけで決める（手元の古い写しや、時間切れでは上書きしない）
  const first=await new Promise(done=>{
   let stop=()=>{},give=setTimeout(()=>{stop();done(null)},10000)
   stop=ref.onSnapshot(snap=>{
    if(snap.metadata?.fromCache&&!snap.exists)return
    clearTimeout(give);stop();done(snap)
   },()=>{clearTimeout(give);done(null)})
  })
  if(!first)return
  let remote=null
  if(first.exists){try{const d=first.data();remote={savedAt:d.savedAt||0,state:JSON.parse(d.json)}}catch{}}
  if(remote?.state?.players&&remote.savedAt>bootSavedAt)adopt(remote.state)
  ready=true
  if(!remote||remote.savedAt<(state.savedAt||0))push()
 }
 start().catch(e=>console.warn('クラウド保存を使えません',e))
}
