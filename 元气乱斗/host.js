(function(){
 'use strict';
 var style=document.createElement('style');
 style.textContent=
  '#brawl-return,#brawl-online-link{position:fixed;left:10px;bottom:10px;z-index:55;background:#10265e;color:#fff;border:2px solid #dcecff;border-radius:10px;padding:8px 13px;font:700 13px/1.2 system-ui,sans-serif;cursor:pointer;text-decoration:none;box-shadow:0 3px 0 #061533}'+
  '#brawl-online-link{bottom:50px}'+
  '#brawl-return:active,#brawl-online-link:active{transform:translateY(2px);box-shadow:0 1px 0 #061533}'+
  '#brawl-save-state{position:fixed;left:156px;bottom:16px;color:#dcecff;font:600 11px/1.2 system-ui,sans-serif;z-index:55;pointer-events:none;text-shadow:0 1px 2px #000;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  '.brawl-resume{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:100;background:#10265e;color:#fff;border:3px solid #dcecff;border-radius:14px;padding:12px 28px;font:800 18px system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 0 #061533}'+
  '@media (max-width:820px),(max-height:540px){'+
   '#brawl-return,#brawl-online-link{left:calc(8px + env(safe-area-inset-left,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));padding:5px 9px;font-size:11px;border-width:1.5px;border-radius:8px;box-shadow:0 2px 0 #061533}'+
   '#brawl-online-link{bottom:calc(38px + env(safe-area-inset-bottom,0px))}'+
   '#brawl-save-state{left:calc(118px + env(safe-area-inset-left,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));font-size:10px;max-width:105px}'+
   '.brawl-resume{padding:9px 20px;font-size:15px;border-width:2px;border-radius:10px;box-shadow:0 4px 0 #061533}'+
  '}'+
  '@media (max-width:420px){#brawl-save-state{display:none}}';
 document.head.appendChild(style);
 var back=document.createElement('button');back.id='brawl-return';back.type='button';back.textContent='返回元气博士主页';back.onclick=async function(){YQ.Online.close();await YQ.Account.save();if(parent!==window)parent.postMessage({type:'zhibo-brawl-home'},'*');else location.href=location.protocol==='file:'?'../元气博士.html':'/';};document.body.appendChild(back);
 var online=null;
 if(location.protocol==='file:'){
  online=document.createElement('a');online.id='brawl-online-link';online.textContent='联网登录与联机';online.href='https://e5.toadiago.top:4513/brawl/index.html';document.body.appendChild(online);
 }
 var status=document.createElement('span');status.id='brawl-save-state';status.setAttribute('role','status');document.body.appendChild(status);
 setInterval(function(){var menu=YQ.Game.state.state==='menu'&&(!YQ.UI||!YQ.UI.current||YQ.UI.current()==='home');back.hidden=!menu;status.hidden=!menu;if(online)online.hidden=!menu;status.textContent=YQ.Account.state.status;},120);
 addEventListener('message',function(e){if(e.source!==parent||parent===window)return;if(e.data?.type==='zhibo-game-exit'){YQ.Game.quit();parent.postMessage({type:'zhibo-game-leave'},'*');}else if(e.data?.type==='zhibo-game-pause'){if(YQ.Game.state.state==='menu')return;YQ.Input.setEnabled(false);if(document.querySelector('.brawl-resume'))return;var resume=document.createElement('button');resume.type='button';resume.className='brawl-resume';resume.textContent='继续乱斗';resume.onclick=function(){YQ.Input.setEnabled(true);resume.remove();};document.body.appendChild(resume);}});
})();
(function(){
 if(parent===window)return;
 function ready(){parent.postMessage({type:'zhibo-game-ready'},'*');}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
