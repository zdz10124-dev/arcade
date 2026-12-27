'use strict';
const game=document.querySelector('iframe'), full=document.querySelector('#full');
function focusGame(){
 game.focus();
 game.contentWindow.focus();
}
function ready(){
 document.querySelector('#wait').hidden=true;
 focusGame();
}
game.addEventListener('load',ready);
if(game.contentDocument?.URL.endsWith('game.html') && game.contentDocument.readyState==='complete')ready();
if(!document.fullscreenEnabled)full.hidden=true;
full.onclick=async()=>{
 try{await document.documentElement.requestFullscreen()}catch{full.hidden=true}
 focusGame()
};
document.addEventListener('fullscreenchange',focusGame);
window.addEventListener('pageshow',focusGame);
