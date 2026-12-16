import {C} from './config.js';
import {sites,worldNames} from './world.js';
import {smooth} from './camera.js';
import {worldMessages,slotFillTime} from './messages.js';
const hues=[300,190,46,160,320];
function dot(ctx,x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
export function birdScreen(game){
  return {x:game.camera.x+game.bird.x*game.camera.scale,y:game.camera.y+game.bird.y*game.camera.scale};
}
export function archiveSlot(i){return {x:C.viewW/2+(i-2)*42,y:36};}
export function archiveSlots(ctx,game){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  for(let i=0;i<sites.length;i++){
    const {x,y}=archiveSlot(i),filled=game.collected.has(sites[i].kind),hue=hues[i];
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
    ctx.fillStyle=filled?`hsl(${hue},90%,72%)`:`hsla(${hue},45%,35%,.28)`;
    ctx.strokeStyle=`hsla(${hue},85%,76%,${filled?1:.55})`;ctx.lineWidth=filled?2.5:1.5;
    if(filled){ctx.shadowColor=`hsl(${hue},95%,70%)`;ctx.shadowBlur=12;}
    ctx.fillRect(-9,-9,18,18);ctx.strokeRect(-9,-9,18,18);
    ctx.restore();
  }
  ctx.restore();
}
export function discoveryCard(ctx,game){
  const kind=game.collectionKind,index=sites.findIndex(s=>s.kind===kind);
  if(index<0)return;
  const time=game.collectionTime,enter=smooth(time/.7),leave=smooth((time-2.85)/(slotFillTime-2.85));
  const slot=archiveSlot(index);
  const x=C.viewW/2*(1-leave)+slot.x*leave;
  const y=145*(1-leave)+slot.y*leave;
  const scale=(.92+.08*enter)*(1-leave)+.04*leave;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.translate(x,y);ctx.scale(scale,scale);ctx.globalAlpha=enter*(1-smooth((time-slotFillTime+.12)/.25));
  ctx.shadowColor=`hsla(${hues[index]},90%,70%,.5)`;ctx.shadowBlur=26;
  ctx.fillStyle='#142638';ctx.strokeStyle=`hsl(${hues[index]},85%,73%)`;ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(-320,-55,640,110,10);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  ctx.textAlign='center';ctx.fillStyle=`hsl(${hues[index]},85%,78%)`;ctx.font='bold 13px monospace';
  ctx.fillText(`FIELD NOTE / 0${index+1}  ·  ${worldNames[kind]}`,0,-30);
  const words=worldMessages[kind].split(' ');let split=1;
  for(let i=1;i<words.length;i++)if(Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length)<Math.abs(words.slice(0,split).join(' ').length-words.slice(split).join(' ').length))split=i;
  ctx.fillStyle='#f1f5eb';ctx.font='500 25px Arial, sans-serif';
  ctx.fillText(words.slice(0,split).join(' '),0,5);ctx.fillText(words.slice(split).join(' '),0,35);
  ctx.restore();
}
export function collectionEffects(ctx,game,time,position=birdScreen(game)){
  const count=game.visited.size;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  archiveSlots(ctx,game);
  if(game.pulse>0){const t=1-game.pulse/1.8,{x,y}=position,index=Math.max(0,sites.findIndex(s=>s.kind===game.lastWorld));ctx.globalAlpha=(1-t)*.85;ctx.strokeStyle=`hsl(${hues[index]},95%,78%)`;ctx.lineWidth=3*(1-t)+1;
    for(let j=0;j<2;j++){ctx.beginPath();ctx.arc(x,y,20+t*140+j*18,0,Math.PI*2);ctx.stroke();}
    for(let j=0;j<36;j++){const a=j*2.39996,r=25+t*(70+(j%7)*17);dot(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,2+(j%3),`hsl(${(j*31+count*45)%360},95%,76%)`);}
  }ctx.restore();
}
export function finaleBirdPose(time,origin={x:C.viewW*.5,y:C.viewH*.47}){
  const settle=smooth(time/1.8),t=smooth((time-1.8)/4.5),x=origin.x+(C.viewW*.5-origin.x)*settle,y=origin.y+(C.viewH*.47-origin.y)*settle;
  return {x:x+t*C.viewW*.9,y:y-Math.sin(t*Math.PI)*105-t*120,scale:1+t*.25};
}
export function finaleEffects(ctx,time,origin){
  const pose=finaleBirdPose(time,origin);ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const fade=smooth(time/.9);ctx.globalAlpha=fade;
  if(time<2.5){const t=smooth(time/2.3);for(let i=0;i<5;i++)for(let j=0;j<14;j++){const p=(j/14+t)%1,a=i*Math.PI*2/5;const x=pose.x+Math.cos(a)*(1-p)*430,y=pose.y+Math.sin(a)*(1-p)*245+Math.sin(p*Math.PI)*30;dot(ctx,x,y,2+p*3,`hsla(${hues[i]},95%,75%,${1-t*.7})`);}}
  for(let j=0;j<90;j++){const delay=j*.012,t=time-delay;if(t<0)continue;const p=finaleBirdPose(t,origin),life=1-j/100;dot(ctx,p.x-30-j*.7,p.y+Math.sin(j*2.4+time*2)*j*.35,Math.max(.5,4*life),`hsla(${j*17%360},95%,75%,${life*.8})`);}
  ctx.restore();return pose;
}
export function finaleTitle(ctx,time){const a=smooth((time-6.1)/1.3);if(!a)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=a;
  ctx.fillStyle='rgba(8,14,30,.78)';ctx.fillRect(0,0,C.viewW,C.viewH);
  ctx.textAlign='center';ctx.fillStyle='#ecf6ff';ctx.font='500 48px Arial, sans-serif';ctx.fillText('자유로운 시야',C.viewW/2,C.viewH*.48);ctx.strokeStyle='#93dcd5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(C.viewW/2-32,C.viewH*.48+24);ctx.lineTo(C.viewW/2+32,C.viewH*.48+24);ctx.stroke();ctx.font='21px Arial, sans-serif';ctx.fillStyle='#bedbea';ctx.fillText('새는 자신을 가두던 경계를 지나, 열린 데이터의 흐름으로 날아갑니다.',C.viewW/2,C.viewH*.48+64);ctx.restore();
}
