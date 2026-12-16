import {drawFeed} from './feed.js';
import {rootColumns,drawRoots,drawEdge,drawMask,drawDebris,drawRift} from './reveal.js';
import {smooth} from './camera.js';
import {drawCity,drawGarden,drawUpperSky} from './world.js';
import {drawPuzzle,puzzleHud,drawEntrances} from './puzzle-render.js';
import {C,palette as P} from './config.js';
import {archiveSlots,collectionEffects,discoveryCard,finaleEffects,finaleTitle} from './flight-effects.js';
function round(ctx,x,y,w,h,r,fill,stroke){if(h<=0)return;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
function ellipse(ctx,x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
export function drawColumn(ctx,x,y,w,h,style,seed=0){
  if(h<=0)return;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  // Solid outer envelope makes the common rectangular collider readable.
  round(ctx,x,y,w,h,0,P.red);
  if(style===0){
    for(let yy=y;yy<y+h;yy+=54){round(ctx,x+5,yy+4,w-10,46,12,P.light);round(ctx,x+10,yy+8,w-20,35,9,P.red);ellipse(ctx,x+w-20,yy+20,3,3,P.light);}
  } else if(style===1){
    drawFeed(ctx,x,y,w,h,seed);
  } else {
    for(let yy=y-16;yy<y+h;yy+=44){round(ctx,x+4,yy+3,w-8,38,19,P.light);round(ctx,x+10,yy+8,w-20,27,14,P.red);ctx.fillStyle=P.white;ctx.fillRect(x+w/2-2,yy+15,4,12);}
  }
  ctx.restore();
  ctx.fillStyle=P.dark;ctx.fillRect(x,y,w,3);ctx.fillRect(x,y+h-3,w,3);
}
export function drawBird(ctx,bird,style,time=0,progress=0){
  ctx.save();ctx.translate(bird.x,bird.y);ctx.scale(C.birdScale,C.birdScale);ctx.rotate(Math.max(-.28,Math.min(.85,bird.velocity/780)));
  const wing=Math.sin(time*14)*.1-bird.wing*.65;
  const hue=190+progress*105;ctx.strokeStyle=progress>0?`hsl(${hue},${progress*75}%,45%)`:P.dark;ctx.lineWidth=1.8;ctx.fillStyle=progress>0?`hsl(${hue},${progress*85}%,${100-progress*27}%)`:P.white;
  if(progress>.2){ctx.save();ctx.globalAlpha=progress*.85;for(let j=0;j<3;j++){ctx.strokeStyle=`hsl(${(hue+j*55)%360},90%,72%)`;ctx.lineWidth=2+j;ctx.beginPath();ctx.moveTo(-15,2+j*2);ctx.quadraticCurveTo(-29-j*4,8+j*3,-35-j*6,3+j*5);ctx.stroke();}ctx.restore();}
  ctx.beginPath();
  if(style===1){ctx.roundRect(-19,-13,38,26,8);}else{ctx.ellipse(0,0,style===2?15:18,style===2?15:14,0,0,Math.PI*2);}
  ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-15,2);ctx.lineTo(-24,-4);ctx.lineTo(-21,7);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.save();ctx.translate(-5,3);ctx.rotate(wing);
  if(style===1){round(ctx,-10,-3-progress*4,15+progress*5,10+progress*4,3,progress>0?`hsl(${(hue+65)%360},85%,65%)`:P.light);ctx.beginPath();ctx.moveTo(-9,5);ctx.lineTo(4,5);ctx.stroke();}
  else if(style===2){ellipse(ctx,-2,1,6,7,P.light);ctx.beginPath();ctx.arc(-2,0,6,0,2.7);ctx.stroke();}
  else{ellipse(ctx,-3,2,9,5,P.light);ctx.beginPath();ctx.arc(-3,0,8,.1,2.7);ctx.stroke();}
  ctx.restore();
  ctx.fillStyle=P.red;ctx.beginPath();ctx.moveTo(15,-1);ctx.lineTo(25,3);ctx.lineTo(16,7);ctx.closePath();ctx.fill();
  if(progress>.35){ctx.save();ctx.translate(-3,0);ctx.rotate(wing*.6);for(let j=0;j<3;j++){ctx.fillStyle=`hsl(${(hue+40+j*28)%360},85%,${64+j*5}%)`;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-8,-8-j*4,-20-j*3,-5-j*5);ctx.quadraticCurveTo(-14,1,-2,5);ctx.fill();}ctx.restore();}
  if(progress>.7){for(let j=0;j<4;j++)ellipse(ctx,-8+j*4,-8+Math.sin(j)*2,1.3,1.3,`hsl(${(hue+j*35)%360},90%,80%)`);}
  ellipse(ctx,9,-4,2.1,2.8,P.dark);ellipse(ctx,9.6,-5,0.7,.8,P.white);
  ctx.restore();
}
export function background(ctx,style,width=960,height=540,offset=0){
  ctx.fillStyle=P.white;ctx.fillRect(0,0,width,height);
  ctx.strokeStyle=P.light;ctx.lineWidth=1;
  if(style===0){for(let x=38;x<width;x+=100){for(let y=42;y<height;y+=100){ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.stroke();}}}
  else if(style===1){for(let x=-100;x<width+100;x+=155){ctx.save();ctx.translate(x,height*.5);ctx.rotate(-.12);ctx.strokeRect(-22,-height,85,height*2);ctx.restore();}}
  else {for(let x=40;x<width;x+=150){for(let y=55;y<height;y+=130){ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2);ctx.stroke();}}}
  ctx.fillStyle=P.light;ctx.fillRect(0,height-28,width,28);ctx.fillStyle=P.red;ctx.fillRect(0,height-28,width,2);
  for(let x=-40-offset%40;x<width;x+=40){ctx.fillStyle=P.white;ctx.fillRect(x,height-17,22,3);}
}
export class Renderer {
  constructor(canvas){this.ctx=canvas.getContext('2d');}
  draw(game,time){
    const ctx=this.ctx;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050505';ctx.fillRect(0,0,C.viewW,C.viewH);
    game.camera.apply(ctx);
    const minX=game.phase==='filtered'?-3600:game.bird.x-2300,maxX=game.phase==='filtered'?4200:game.bird.x+2700;
    if(game.phase!=='filtered'){drawUpperSky(ctx,time,minX,maxX,game.bird.y);drawGarden(ctx,time,game.discovered,minX,maxX);}
    ctx.save();if(game.phase==='filtered'){ctx.beginPath();ctx.rect(0,0,C.width,C.height);ctx.clip();}
    drawCity(ctx,minX,maxX);
    for(const p of game.obstacles.items){drawColumn(ctx,p.x,0,p.width,p.top,1,p.seed);drawColumn(ctx,p.x,p.bottom,p.width,C.ground-p.bottom,1,p.seed+2);}
    if(game.phase!=='filtered'){const columns=rootColumns(game,minX,maxX);for(const p of columns)if(p.virtual)drawColumn(ctx,p.x,0,p.width,p.top,1,p.seed);drawRoots(ctx,columns,time,game.phase==='reveal'?smooth(game.revealTime/1.6):1);}
    if(game.phase==='puzzle')drawPuzzle(ctx,game);
    if(game.phase==='outside')drawEntrances(ctx,game,minX,maxX);
    if(game.phase==='reveal'){drawRift(ctx,game);drawDebris(ctx,game.boundary);}
    if(game.phase==='filtered')drawBird(ctx,game.bird,0,time,game.colorProgress);
    if(game.phase==='filtered'){ctx.textAlign='center';ctx.fillStyle=P.dark;ctx.font='500 44px Arial';ctx.fillText(String(game.score).padStart(2,'0'),C.width/2,66);ctx.font='9px monospace';ctx.fillStyle=P.red;ctx.fillText('BEST '+String(game.best).padStart(2,'0'),C.width/2,85);}
    ctx.restore();
    if(game.phase==='filtered')drawEdge(ctx,game);
    else{ctx.strokeStyle=P.red;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(minX,0);ctx.lineTo(maxX,0);ctx.stroke();}
    ctx.setTransform(1,0,0,1,0,0);drawMask(ctx,game);
    if(game.gateFlash>0&&game.phase==='outside'){ctx.fillStyle=`rgba(240,68,68,${game.gateFlash*.32})`;ctx.fillRect(0,0,C.viewW,C.viewH);}
    if(game.phase==='ending'){const pose=finaleEffects(ctx,game.endingTime,game.endingOrigin);if(game.endingTime<1.8)collectionEffects(ctx,game,time,pose);ctx.setTransform(1,0,0,1,0,0);ctx.translate(pose.x,pose.y);ctx.scale(pose.scale,pose.scale);drawBird(ctx,{x:0,y:0,velocity:-100,wing:.45+Math.sin(time*9)*.35},0,time,1);finaleTitle(ctx,game.endingTime);}
    else if(game.phase!=='filtered'){
      game.camera.apply(ctx);drawBird(ctx,game.bird,0,time,game.colorProgress);
      if(game.phase==='outside'||game.phase==='collecting')collectionEffects(ctx,game,time);
      if(game.phase==='puzzle')archiveSlots(ctx,game);
      if(game.phase==='collecting')discoveryCard(ctx,game);
    }
    if(game.phase==='outside'||game.phase==='puzzle')puzzleHud(ctx,game);
    ctx.setTransform(1,0,0,1,0,0);
  }
}
