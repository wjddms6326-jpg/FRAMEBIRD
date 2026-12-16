import {C} from './config.js';
import {Sound} from './audio.js';
import {Game} from './game.js';
import {Renderer} from './renderer.js';
import {worldNames,sites} from './world.js';
import {worldMessages} from './messages.js';
const $=id=>document.getElementById(id),canvas=$('game'),sound=new Sound(),game=new Game(sound),renderer=new Renderer(canvas);
try{game.best=Number(localStorage.getItem('framebird-best'))||0;}catch{}
let previousState='',last=0,acc=0;
const held=new Set();
function directions(){
  game.steer=held.has('ArrowLeft')?-1:held.has('ArrowRight')?1:0;
  game.lift=held.has('ArrowUp')?-1:held.has('ArrowDown')?1:0;
}
function clearDirections(){held.clear();directions();}
function sync(){
  sound.setScene(game.state==='ready'?'pixel':game.state==='playing'?(game.phase==='filtered'?'pixel':'piano'):'silent');
  $('start-controls').hidden=game.state!=='ready';
  document.body.classList.toggle('game-ready',game.state==='ready');
  document.body.classList.toggle('flight-ended',game.state==='ended');
  const state=game.state;$('current-index').textContent=String(game.style+1).padStart(2,'0');$('overlay').hidden=state==='playing';$('pause').disabled=state==='ready'||state==='over';$('pause').textContent=state==='paused'?'계속하기 ▷':'일시정지 Ⅱ';
  $('status').textContent=game.phase==='ending'?'자유로운 비행':game.phase==='collecting'?'발견 메시지 수집 중':game.phase==='puzzle'?`원형 구간 통과 ${game.puzzleIndex} / 3`:game.phase==='outside'?(game.cleared?'자유로운 비행 · 클리어':`데이터 세계 ${game.collected.size} / 5`):{ready:'READY TO FLY',playing:'KEEP YOUR RHYTHM',paused:'TAKE A BREATH',over:'ONE MORE FLIGHT?'}[state];
  $('overlay-label').textContent=state==='over'?'A LITTLE PRACTICE. ANOTHER FLIGHT.':state==='paused'?'TAKE YOUR TIME.':'A FLIGHT THROUGH DATA';
  $('overlay-title').textContent=state==='over'?'다시, 가볍게.':state==='paused'?'잠깐, 쉬어가기.':'FRAMEBIRD';
  $('overlay-desc').textContent=state==='over'?`${game.score}개의 틈을 통과했어요. 최고 기록 ${game.best}`:state==='paused'?'P를 누르거나 아래 버튼으로 계속하세요.':'원형 구간 안에서 클릭이나 스페이스를 연타해 동기화하세요.';
  $('outside-controls').hidden=true;
  $('world-progress').hidden=!['outside','puzzle'].includes(game.phase);$('world-progress').textContent=`세계 발견 ${game.visited.size}/5 · 원 안에서 클릭이나 SPACE를 연타하세요.`;
  $('play').innerHTML=(state==='paused'?'계속하기':state==='over'?'다시 날기':'비행 시작')+' <span>↗</span>';
  if(state==='ended'){$('pause').disabled=true;$('overlay-label').textContent='FLIGHT COMPLETE';$('overlay-title').textContent='자유로운 시야';$('overlay-desc').textContent='다섯 세계를 발견하고 열린 데이터의 흐름으로 날아갔어요.';$('play').innerHTML='다시 비행하기 <span>↗</span>';}
}
const archive=$('archive-dialog');let resumeAfterArchive=false;
function openArchive(){
  const list=$('archive-list');list.replaceChildren();
  $('archive-count').textContent=`발견 메시지 ${game.collected.size} / ${sites.length}`;
  sites.forEach((site,i)=>{
    const item=document.createElement('li'),label=document.createElement('strong'),found=game.collected.has(site.kind);
    item.classList.toggle('filled',found);label.textContent=found?`FIELD NOTE / 0${i+1} · ${worldNames[site.kind]}`:`FIELD NOTE / 0${i+1}`;
    item.append(label,document.createTextNode(found?worldMessages[site.kind]:'아직 발견하지 않은 기록'));
    list.append(item);
  });
  resumeAfterArchive=game.state==='playing';
  if(resumeAfterArchive){game.pause();sync();}
  clearDirections();archive.showModal();
}
$('archive-open').addEventListener('click',openArchive);
$('archive-close').addEventListener('click',()=>archive.close());
archive.addEventListener('close',()=>{
  if(resumeAfterArchive&&game.state==='paused'){game.pause();sync();canvas.focus({preventScroll:true});}
  resumeAfterArchive=false;
});
function input(){sound.unlock();if(game.state==='over'||game.state==='ended')game.reset();if(game.state==='paused')game.pause();else game.flap();sync();canvas.focus({preventScroll:true});}
$('play').addEventListener('click',input);canvas.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();input();}});
$('pause').addEventListener('click',()=>{game.pause();sync();});
$('sound').addEventListener('click',()=>{sound.unlock();sound.setEnabled(!sound.enabled);$('sound').setAttribute('aria-pressed',String(sound.enabled));$('sound').innerHTML=`소리 ${sound.enabled?'켜짐':'꺼짐'} <span>♪</span>`;});
$('fullscreen').addEventListener('click',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('main').requestFullscreen();}
  catch{$('fullscreen').textContent='전체화면을 사용할 수 없어요';}
});
document.addEventListener('fullscreenchange',()=>{
  const active=!!document.fullscreenElement;
  $('fullscreen').setAttribute('aria-pressed',String(active));
  $('fullscreen').textContent=active?'전체화면 종료 ⛶':'전체화면 ⛶';
});
document.addEventListener('pointerdown',()=>sound.unlock(),{capture:true});
document.addEventListener('keydown',e=>{
  if(archive.open)return;
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,[contenteditable="true"]'))return;
  sound.unlock();
  if((game.phase==='outside'||game.phase==='puzzle')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();held.add(e.key);directions();return;}
  if(game.phase==='filtered'&&e.key==='ArrowUp'&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();input();return;}
  const code=['Space','KeyP','KeyR'].includes(e.code)?e.code:({' ':'Space',p:'KeyP',r:'KeyR'}[e.key.toLowerCase()]);
  if(code==='Space'&&e.target.closest('button,a'))return;
  if(code)e.preventDefault();if(e.repeat)return;
  if(code==='Space')input();
  if(code==='KeyP'){game.pause();sync();}
  if(code==='KeyR'){game.reset();sync();}
});
document.addEventListener('keyup',e=>{if(held.delete(e.key))directions();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearDirections();if(game.state==='playing'){game.pause();sync();}}acc=0;last=0;});
window.addEventListener('blur',()=>{clearDirections();if(game.state==='playing'){game.pause();sync();}});
function frame(t){if(!last)last=t;acc+=Math.min((t-last)/1000,.05);last=t;while(acc>=C.step){game.update(C.step);acc-=C.step;}if(game.state+game.phase+game.visited.size!==previousState){if(game.state==='over'){try{localStorage.setItem('framebird-best',String(game.best));}catch{}}sync();previousState=game.state+game.phase+game.visited.size;}
  if(game.phase==='collecting'){
    const message=`${worldNames[game.collectionKind]} · ${worldMessages[game.collectionKind]}`;
    if($('world-progress').textContent!==message)$('world-progress').textContent=message;
    $('world-progress').hidden=false;
  }
  else if(game.phase==='outside'&&game.worldNotice>0)$('world-progress').textContent=`${worldNames[game.lastWorld]} 기록 수집 · ${game.collected.size}/5`;
  else if(game.phase==='outside')$('world-progress').textContent=`세계 발견 ${game.visited.size}/5 · 입구에 높이를 맞추세요. Space 날갯짓 · 방향키 이동`;
  else if(game.phase==='puzzle')$('world-progress').textContent=`${worldNames[game.puzzleSite.kind]} · 동기화 ${game.puzzleIndex}/3 · ↑ ↓로 중심을 맞추고 클릭 / SPACE 연타`;
  renderer.draw(game,t/1000);requestAnimationFrame(frame);}
sync();requestAnimationFrame(frame);

