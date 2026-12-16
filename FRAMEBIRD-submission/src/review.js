import {Game} from './game.js';
import {Renderer} from './renderer.js';
import {C} from './config.js';
import {sites} from './world.js';
import {puzzleGates,inChargeZone} from './puzzle.js';
const game=new Game({play(){}}),renderer=new Renderer(document.querySelector('canvas'));
let previous=0,acc=0,cooldown=0,hits=0,restored=false,worldReview=false;
document.querySelector('#run').onclick=()=>{
  worldReview=false;game.reset();for(const p of game.obstacles.items)p.x+=4000;
  game.flap();cooldown=0;hits=0;restored=false;
};
document.querySelector('#finish-review').onclick=()=>{
  game.reset();game.flap();game.phase='outside';game.revealTime=C.revealDuration;worldReview=true;
};
function frame(t){
  acc+=Math.min((t-(previous||t))/1000,.05);previous=t;
  while(acc>=C.step){
    if(worldReview&&game.phase==='outside'){
      const i=game.visited.size,s=sites[i];
      if(s)game.beginPuzzle({...s,id:i});
    }
    if(worldReview&&game.phase==='puzzle'){
      const target=puzzleGates(game.puzzleSite,game.puzzleTime)[game.puzzleIndex];
      game.bird.y=target?target.y:game.puzzleSite.y;game.bird.velocity=0;
      if(target&&inChargeZone(game.bird,target))game.flap();
    }
    if(game.state==='playing'&&game.phase==='filtered'){
      cooldown-=C.step;
      if(game.boundary.hits!==hits){hits=game.boundary.hits;cooldown=.5;}
      if(cooldown<=0&&(game.boundary.armed||game.bird.y>=C.birdH/2+C.ceilingRearm)&&game.bird.velocity>-250)game.flap();
    }
    game.update(C.step);acc-=C.step;
  }
  if(game.phase==='reveal'&&!restored){game.obstacles.reset();game.obstacles.items.forEach(p=>p.x-=350);restored=true;}
  renderer.draw(game,t/1000);
  document.querySelector('#result').textContent=worldReview?` 세계 ${game.visited.size}/5 · ${game.state==='ended'?'완료':game.phase==='ending'?'엔딩':'원형 구간 검토 중'}`:
    `  접촉 ${game.boundary.hits}/3 · ${game.phase==='outside'?'줌아웃 완료':game.phase==='reveal'?'프레임 해체 중':'고정 카메라'}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
