/* Shared Zhibo account; brawl progress is stored under data.brawl only. */
window.YQ = window.YQ || {};
(function () {
 'use strict';
 var TOKEN_KEY='zhibo.yuanqi.session', legacy='yq.zhibo.session';
 var A={user:null,token:'',csrf:'',revision:0,guest:true,status:'本地存档',synced:'',online:false,policy:'2026-12-13'};
 var dirty=false,timer=null,pending=null,authPending=null,nonce=crypto.randomUUID();
 function key(){return 'zhibo.brawl.'+(A.user?A.user.uid:'guest')+'.profile';}
 function readProfile(){try{return JSON.parse(localStorage.getItem(key())||'null');}catch(e){return null;}}
 function put(p){try{localStorage.setItem(key(),JSON.stringify(p));}catch(e){A.status='设备存储不可用，请及时同步云存档';}}
 function writeProfile(p){put(p);dirty=true;clearTimeout(timer);timer=setTimeout(save,1200);}
 function api(route,data,keepalive){var opts={method:data?'POST':'GET',credentials:'same-origin',headers:{},keepalive:!!keepalive};if(A.token)opts.headers['X-Zhibo-Session']=A.token;if(data){opts.headers['Content-Type']='application/json';opts.headers['X-Zhibo-CSRF']=A.csrf;opts.body=JSON.stringify(data);}if(!keepalive)opts.signal=AbortSignal.timeout(20000);return fetch('/api/game/'+route,opts).then(function(r){return r.json().then(function(v){if(!r.ok){var e=new Error(v.error&&v.error.message||'账号服务暂时不可用');e.status=r.status;throw e;}return v;});});}
 function refreshUI(){if(YQ.UI){YQ.UI.reloadProfile();if(YQ.UI.current()==='home')YQ.UI.show('home');}}
 async function enter(token,csrf){
  A.token=token||A.token;A.csrf=csrf||A.csrf;
  var s=await api('session'),id=s.identity||s;
  if(!id.user)throw new Error('登录状态已过期，请重新登录');
  A.csrf=id.csrfToken||A.csrf;A.policy=id.agreementVersion||A.policy;
  var cloud=await api('save');
  A.user=id.user;A.guest=false;A.revision=cloud.revision||0;
  if(cloud.data&&cloud.data.brawl&&cloud.data.brawl.profile)put(cloud.data.brawl.profile);
  dirty=false;try{sessionStorage.setItem(TOKEN_KEY,A.token);sessionStorage.removeItem(legacy);}catch(e){}
  A.status=A.user.username+' · 乱斗云存档已载入';A.online=true;refreshUI();return A.user;
 }
 async function login(username,password,agreed){if(!/^https?:$/.test(location.protocol))throw new Error('本地文件使用本地存档。请点左下角“联网登录与联机”，在 HTTPS 游戏页面登录并进行跨设备联机。');await loadInfo();var v=await api('login',{username:username,password:password,agreed:!!agreed,agreementVersion:A.policy});return enter(v.token,v.csrfToken);}
 async function save(){
  if(!A.user||!dirty)return pending||Promise.resolve();if(pending)return pending;
  clearTimeout(timer);var profile=readProfile(),uid=A.user.uid;dirty=false;
  pending=(async function(){
   for(var attempt=0;attempt<3;attempt++){
    var latest=await api('save');
    if(!A.user||A.user.uid!==uid)return;
    var data=Object.assign({},latest.data||{});data.brawl={profile:profile,gameVersion:'2026.12.20'};
    try{var v=await api('save',{revision:latest.revision||0,data:data});A.revision=v.revision;A.synced=new Date().toLocaleTimeString();A.status=A.user.username+' · 已同步 '+A.synced;A.online=true;return;}catch(e){if(e.status===409&&attempt<2)continue;throw e;}
   }
  })().catch(function(e){dirty=true;A.online=false;A.status='云同步失败：'+e.message;}).finally(function(){pending=null;if(dirty&&A.online)timer=setTimeout(save,1200);});
  return pending;
 }
 async function loadInfo(){try{var info=await api('info');A.policy=info.agreementVersion||A.policy;}catch(e){}}
 async function restore(){
  if(!/^https?:$/.test(location.protocol))return null;
  await loadInfo();var token='';try{token=sessionStorage.getItem(TOKEN_KEY)||sessionStorage.getItem(legacy)||'';}catch(e){}
  if(token){try{return await enter(token);}catch(e){A.token='';A.user=null;A.guest=true;A.status=e.message;}}
  if(parent!==window){return new Promise(function(resolve){authPending=resolve;parent.postMessage({type:'zhibo-game-auth-request',nonce:nonce},'*');setTimeout(function(){if(authPending){authPending(null);authPending=null;}},8000);});}
  return null;
 }
 async function logout(){await save();A.token='';A.csrf='';A.user=null;A.guest=true;A.online=false;dirty=false;A.status='本地存档';try{sessionStorage.removeItem(TOKEN_KEY);sessionStorage.removeItem(legacy);}catch(e){}refreshUI();}
 addEventListener('message',async function(e){if(parent===window||e.source!==parent||e.data?.nonce!==nonce)return;if(!/^https?:\/\/(?:localhost|127\.0\.0\.1|e5\.toadiago\.top|zhiboaixue\.fun|tz\.glorysibao\.top)(?::\d+)?$/.test(e.origin))return;
  try{if(e.data.type==='zhibo-game-auth-ticket'){var v=await api('exchange',{ticket:e.data.ticket,nonce:nonce,audience:location.origin});await enter(v.token,v.csrfToken);}}catch(err){A.status=err.message;}finally{if(authPending){authPending(A.user);authPending=null;}}
 });
 addEventListener('pagehide',function(){void save();});document.addEventListener('visibilitychange',function(){if(document.hidden)void save();});
 YQ.Account={state:A,restore:restore,login:login,logout:logout,save:save,readProfile:readProfile,writeProfile:writeProfile,useGuest:function(){if(pending)return;A.guest=true;A.user=null;A.status='本地存档';dirty=false;refreshUI();},hasService:function(){return /^https?:$/.test(location.protocol);}};
})();
