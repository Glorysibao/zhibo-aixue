(function(){
 'use strict';
 var style=document.createElement('style');style.textContent='#brawl-return{position:fixed;left:10px;bottom:10px;z-index:55;background:#10265e;color:#fff;border:2px solid #dcecff;padding:9px 14px;font:700 14px system-ui;cursor:pointer}#brawl-save-state{position:fixed;right:12px;bottom:12px;color:#fff;font:12px system-ui;z-index:55;pointer-events:none}';document.head.appendChild(style);
 var back=document.createElement('button');back.id='brawl-return';back.textContent='返回元气博士主页';back.onclick=async function(){YQ.Online.close();await YQ.Account.save();if(parent!==window)parent.postMessage({type:'zhibo-brawl-home'},'*');else location.href=location.protocol==='file:'?'../元气博士.html':'/';};document.body.appendChild(back);
 var online=null;
 if(location.protocol==='file:'){
  online=document.createElement('a');online.textContent='联网登录与联机';online.href='https://e5.toadiago.top:4513/brawl/index.html';online.style='position:fixed;left:10px;bottom:58px;z-index:55;background:#10265e;color:#fff;border:2px solid #dcecff;padding:9px 14px;font:700 14px system-ui;text-decoration:none';document.body.appendChild(online);
 }
 var status=document.createElement('span');status.id='brawl-save-state';status.setAttribute('role','status');document.body.appendChild(status);
 setInterval(function(){var menu=YQ.Game.state.state==='menu';back.hidden=!menu;status.hidden=!menu;if(online)online.hidden=!menu;status.textContent=YQ.Account.state.status;},200);
 addEventListener('message',function(e){if(e.source!==parent||parent===window)return;if(e.data?.type==='zhibo-game-exit'){YQ.Game.quit();parent.postMessage({type:'zhibo-game-leave'},'*');}else if(e.data?.type==='zhibo-game-pause'){if(YQ.Game.state.state==='menu')return;YQ.Input.setEnabled(false);var resume=document.createElement('button');resume.textContent='继续乱斗';resume.style='position:fixed;inset:40% 30%;z-index:100;background:#10265e;color:white;font-size:24px';resume.onclick=function(){YQ.Input.setEnabled(true);resume.remove();};document.body.appendChild(resume);}});
})();
(function(){
 if(parent===window)return;
 function ready(){parent.postMessage({type:'zhibo-game-ready'},'*');}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
