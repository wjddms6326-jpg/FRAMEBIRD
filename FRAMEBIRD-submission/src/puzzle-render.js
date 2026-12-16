import {C} from './config.js';
import {entryX,exitX,puzzleGates} from './puzzle.js';
import {systemSites,worldNames} from './world.js';
export function drawEntrances(ctx,game,minX,maxX){
  for(const s of systemSites(minX,maxX)){
    if(game.visited.has(s.kind))continue;
    const x=entryX(s),y=s.y,p=Math.sin(game.worldTime*2+s.id)*5;
    ctx.save();ctx.strokeStyle='#a0f5dc';ctx.lineWidth=3;ctx.setLineDash([10,8]);
    ctx.beginPath();ctx.ellipse(x,y,28+p,135,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    ctx.textAlign='center';ctx.font='bold 22px monospace';ctx.fillStyle='#c1ffeb';
    ctx.fillText('IN →',x,y-155);ctx.restore();
  }
}
export function drawPuzzle(ctx,game){
  const site=game.puzzleSite,gates=puzzleGates(site,game.puzzleTime);
  ctx.save();
  // A faint trajectory connects the moving apertures without enclosing the flight path.
  ctx.strokeStyle='rgba(165,240,224,.35)';ctx.lineWidth=2;ctx.setLineDash([5,14]);
  ctx.beginPath();ctx.moveTo(entryX(site),site.y);
  for(const g of gates)ctx.lineTo(g.x,g.y);
  ctx.lineTo(exitX(site),site.y);ctx.stroke();ctx.setLineDash([]);
  gates.forEach((g,i)=>{
    const done=i<game.puzzleIndex,active=i===game.puzzleIndex;
    ctx.save();ctx.translate(g.x,g.y);
    const color=done?'#8cf5c8':active?'#fff0a6':'#94cfe8';
    const glow=ctx.createRadialGradient(0,0,g.radius*.55,0,0,g.radius*1.38);
    glow.addColorStop(0,'rgba(135,236,220,0)');
    glow.addColorStop(.56,active?'rgba(255,224,137,.22)':'rgba(116,221,236,.12)');
    glow.addColorStop(1,'rgba(135,236,220,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,g.radius*1.38,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=color;ctx.lineWidth=active?5:3;ctx.globalAlpha=done?.5:1;
    if(i===game.puzzleIndex-1&&game.ringFlash>0){
      ctx.save();ctx.globalAlpha=game.ringFlash/.65;ctx.strokeStyle='#b3ffe2';ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(0,0,g.radius+18+(1-game.ringFlash/.65)*48,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    ctx.beginPath();ctx.arc(0,0,g.radius,0,Math.PI*2);ctx.stroke();
    ctx.lineWidth=2;ctx.setLineDash([8,9]);ctx.beginPath();
    ctx.arc(0,0,g.radius+11,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    if(active){
      const progress=game.charge/g.required,r=g.radius-C.birdH/2;
      ctx.strokeStyle='rgba(255,240,166,.45)';ctx.setLineDash([3,6]);ctx.beginPath();
      ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle='#fff0a6';ctx.lineWidth=6;ctx.beginPath();
      ctx.arc(0,0,g.radius,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);ctx.stroke();
      ctx.textAlign='center';ctx.font='bold 17px Arial, sans-serif';ctx.fillStyle='#fff0a6';
      ctx.fillText(`클릭 / SPACE ${Math.floor(game.charge)} / ${g.required}`,0,g.radius+36);
    }
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6+game.puzzleTime*.24,r=g.radius+15;
      ctx.fillStyle=color;ctx.fillRect(Math.cos(a)*r-2,Math.sin(a)*r-2,4,4);
    }
    ctx.fillStyle=color;ctx.textAlign='center';ctx.font='bold 23px monospace';
    ctx.fillText(done?'✓':String(i+1).padStart(2,'0'),0,-g.radius-27);
    ctx.globalAlpha=active?.7:.35;ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}
export function puzzleHud(ctx,game){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  let title,detail;
  if(game.phase==='puzzle'){
    title=worldNames[game.puzzleSite.kind];
    detail=game.retryTime>0?'원형 구간을 놓쳤어요 · 다시 도전':`동기화 ${game.puzzleIndex} / 3 · 원 안에서 클릭 / SPACE 연타`;
  }else if(game.phase==='outside'){
    const candidates=systemSites(game.bird.x-15000,game.bird.x+15000).filter(s=>!game.visited.has(s.kind));
    candidates.sort((a,b)=>Math.hypot(entryX(a)-game.bird.x,a.y-game.bird.y)-Math.hypot(entryX(b)-game.bird.x,b.y-game.bird.y));
    const s=candidates[0];if(s){title=worldNames[s.kind]+' · 통과 구간';detail=`${entryX(s)>game.bird.x?'→':'←'} ${Math.round(Math.abs(entryX(s)-game.bird.x))}   ${s.y<game.bird.y?'↑':'↓'} 높이를 맞춰 입구로`;}
  }
  if(title){
    ctx.fillStyle='rgba(8,17,29,.84)';ctx.fillRect(26,58,360,74);
    ctx.fillStyle='#91e8d9';ctx.fillRect(26,58,3,74);ctx.textAlign='left';
    ctx.font='bold 20px Arial, sans-serif';ctx.fillStyle='#ecfffa';ctx.fillText(title,42,86);
    ctx.font='15px Arial, sans-serif';ctx.fillStyle='#a9d9d7';ctx.fillText(detail,42,112);
    if(game.retryTime>0){ctx.fillStyle=`rgba(240,68,68,${game.retryTime*.24})`;ctx.fillRect(0,0,C.viewW,C.viewH);}
  }ctx.restore();
}
