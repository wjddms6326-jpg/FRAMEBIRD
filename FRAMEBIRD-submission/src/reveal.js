import {C} from './config.js';
import {smooth} from './camera.js';
export function rootColumns(game,minX,maxX){
  const real=game.obstacles.items.filter(p=>p.top>0).map(p=>({x:p.x,width:p.width,top:p.top,seed:p.seed,virtual:false}));
  for(let i=Math.floor(minX/360);i<=Math.ceil(maxX/360);i++){const x=i*360+45;if(x<0||x>4200)real.push({x,width:90+(Math.abs(i)%3)*12,top:145+(Math.abs(i)%4)*16,seed:i,virtual:true});}
  return real.filter(p=>p.x+p.width+180>=minX&&p.x-180<=maxX);
}
export function drawRoots(ctx,columns,time,amount=1){
  ctx.save();ctx.globalAlpha=amount;
  if(columns.length){const left=Math.min(...columns.map(p=>p.x)),right=Math.max(...columns.map(p=>p.x+p.width));ctx.strokeStyle='rgba(132,220,205,.65)';ctx.lineWidth=3;ctx.beginPath();for(let x=left;x<=right+20;x+=20){const y=-340+Math.sin(x/240)*35;x===left?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
  for(const p of columns){const x=p.x+p.width/2,h=250+Math.abs(Math.sin(x*.013))*200;
    for(let j=-2;j<=2;j++){
      const endX=x+j*(52+h*.12),endY=-h+Math.abs(j)*35;
      const grad=ctx.createLinearGradient(0,8,0,endY);grad.addColorStop(0,'#f04444');grad.addColorStop(.38,'#e88991');grad.addColorStop(1,'#78cfc9');
      ctx.strokeStyle=grad;ctx.lineWidth=j===0?5:2.5;ctx.beginPath();ctx.moveTo(x+j*5,8);ctx.bezierCurveTo(x+j*7,-h*.35,endX-j*25,endY+70,endX,endY);ctx.stroke();
      if(j!==0){ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(endX-j*16,endY+55);ctx.quadraticCurveTo(endX+j*20,endY+35,endX+j*42,endY+4);ctx.stroke();}
      const t=(time*.18+Math.abs(j)*.19)%1,px=x+(endX-x)*t,py=8+(endY-8)*t;ctx.fillStyle=t<.4?'#ffb4ae':'#a2f4df';ctx.fillRect(px-2,py-2,4,4);
    }
    ctx.strokeStyle='rgba(132,220,205,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,-h);ctx.quadraticCurveTo(x+30,-h-30,x+45,-340+Math.sin((x+45)/240)*35);ctx.stroke();
  }ctx.restore();
}
export function drawStructure(ctx,game){
  ctx.strokeStyle='#454947';ctx.lineWidth=1;ctx.fillStyle='#151918';
  for(let x=-700;x<1800;x+=120){ctx.beginPath();ctx.moveTo(x,-1400);ctx.lineTo(x,700);ctx.stroke();}
  ctx.strokeStyle='#252a28';for(let y=-1400;y<700;y+=120){ctx.beginPath();ctx.moveTo(-700,y);ctx.lineTo(1800,y);ctx.stroke();}
  for(const p of game.obstacles.items){
    const x=p.x+p.width/2;ctx.strokeStyle='#777e77';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,-70);ctx.lineTo(x-60,-130);ctx.lineTo(x-60,-260);ctx.stroke();
    ctx.strokeRect(x-86,-290,52,30);ctx.strokeRect(x-80,-284,40,18);
  }
  ctx.strokeStyle='#70776e';ctx.strokeRect(-180,-480,1320,110);ctx.strokeRect(-150,-460,1260,70);
  for(let x=-120;x<1100;x+=88){ctx.strokeRect(x,-450,42,50);ctx.beginPath();ctx.moveTo(x+21,-400);ctx.lineTo(x+21,-290);ctx.stroke();}
  ctx.strokeStyle='#424a43';ctx.beginPath();ctx.moveTo(-180,-425);ctx.lineTo(-360,-425);ctx.lineTo(-360,-900);ctx.lineTo(1300,-900);ctx.lineTo(1300,-425);ctx.lineTo(1140,-425);ctx.stroke();
  ctx.strokeRect(20,-760,280,130);ctx.strokeRect(620,-810,340,170);
}
export function drawEdge(ctx,game){
  const b=game.boundary;
  ctx.save();ctx.fillStyle='#181818';ctx.fillRect(0,-9,C.width,9);
  ctx.fillStyle='#454545';ctx.fillRect(0,-9,C.width,2);
  if(b.hits){
    const x=b.contactX,w=[0,24,92,150][b.hits],d=[0,15,58,85][b.hits];
    const rim=()=>{
      ctx.beginPath();ctx.moveTo(x-w,1);
      for(let i=0;i<=12;i++){
        const f=i/12,depth=Math.sin(f*Math.PI)*d*(.72+.28*Math.abs(Math.sin(i*2.3)));
        ctx.lineTo(x-w+2*w*f,-depth);
      }
      ctx.lineTo(x+w,2);ctx.lineTo(x-w,2);ctx.closePath();
    };
    // The aperture reveals the coloured world inside the otherwise black ceiling.
    ctx.save();rim();ctx.clip();
    const sky=ctx.createLinearGradient(0,-d,0,3);
    sky.addColorStop(0,'#27224e');sky.addColorStop(.55,'#419b9b');sky.addColorStop(1,'#e0ffdb');
    ctx.fillStyle=sky;ctx.fillRect(x-w,-d,w*2,d+4);
    for(let i=0;i<24;i++){
      const px=x-w+((i*37)%101)/101*w*2,py=-d+((i*23)%97)/97*d;
      ctx.fillStyle=i%3?'#b6fff0':'#ffc5eb';ctx.fillRect(px,py,2,2);
    }
    ctx.strokeStyle='#a0f6df';ctx.lineWidth=1.5;
    for(let j=0;j<4;j++){
      ctx.beginPath();for(let i=0;i<=20;i++){
        const px=x-w+i*w/10,py=-d*.7+j*d*.17+Math.sin(i*.5+j)*d*.1;
        i?ctx.lineTo(px,py):ctx.moveTo(px,py);
      }ctx.stroke();
    }
    ctx.restore();
    ctx.save();ctx.shadowColor='#83ffe4';ctx.shadowBlur=12;ctx.strokeStyle='#b1ffe8';ctx.lineWidth=2;rim();ctx.stroke();ctx.restore();
    // Thin light spills onto the white playable surface, below the broken edge.
    const spill=ctx.createLinearGradient(0,0,0,35+b.hits*18);
    spill.addColorStop(0,'rgba(85,224,200,.38)');spill.addColorStop(1,'rgba(85,224,200,0)');
    ctx.fillStyle=spill;ctx.beginPath();ctx.moveTo(x-w,1);ctx.lineTo(x+w,1);
    ctx.lineTo(x+w*1.5,35+b.hits*18);ctx.lineTo(x-w*1.5,35+b.hits*18);ctx.closePath();ctx.fill();
    for(const side of [-1,1])for(let branch=0;branch<b.hits*2;branch++){
      const start=x+side*w*(.55+branch*.09),length=w*(.32+branch*.17);
      ctx.strokeStyle=branch%2?'#83c9ba':'#d0fff0';ctx.lineWidth=branch===0?2:1;
      ctx.beginPath();ctx.moveTo(start,-d*.25);
      for(let j=1;j<=5;j++)ctx.lineTo(start+side*length*j/5,-d*.25-j*d*.08+Math.sin(j*2+branch)*d*.08);
      ctx.stroke();
    }
  }
  drawDebris(ctx,b);ctx.restore();
}
export function drawDebris(ctx,b){
  for(const s of b.shards){
    ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);ctx.globalAlpha=Math.min(1,s.life*2);
    const r=s.size;ctx.fillStyle='#111111';ctx.beginPath();ctx.moveTo(-r,-r*.45);ctx.lineTo(r*.5,-r*.7);ctx.lineTo(r,r*.2);ctx.lineTo(-r*.3,r*.7);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#555555';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r,-r*.45);ctx.lineTo(r*.5,-r*.7);ctx.stroke();ctx.restore();
  }
}
export function drawRift(ctx,game){
  const t=game.revealTime,x=game.boundary.contactX,open=smooth(t/.8),fade=1-smooth((t-1.3)/1.9);
  if(fade<=0)return;
  ctx.save();ctx.globalAlpha=fade;
  const light=ctx.createLinearGradient(0,-130,0,115);
  light.addColorStop(0,'rgba(141,246,228,0)');light.addColorStop(.52,'rgba(141,246,228,.65)');light.addColorStop(1,'rgba(255,120,128,0)');
  ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(x-34-open*90,-130);
  ctx.lineTo(x+34+open*90,-130);ctx.lineTo(x+65+open*80,110);ctx.lineTo(x-65-open*80,110);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#c2ffec';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-155*open,0);
  for(let i=1;i<=12;i++)ctx.lineTo(x-155*open+i*310*open/12,Math.sin(i*2.4)*9*open);
  ctx.stroke();
  for(let i=0;i<24;i++){
    const p=(t*.55+i/24)%1,dx=Math.sin(i*2.4)*120*open;
    ctx.fillStyle=i%3?'#a1f5dc':'#ff9fa5';ctx.globalAlpha=fade*(1-p);
    ctx.fillRect(x+dx*p-2,-p*210,3,6);
  }
  ctx.restore();
}
export function drawMask(ctx,game){
  if(game.phase!=='reveal')return;
  const t=game.revealTime;
  for(let i=0;i<16;i++){
    const x=i*C.viewW/16,w=C.viewW/16,elapsed=Math.max(0,t-.08-(i%4)*.06);
    const fall=elapsed*elapsed*230,spread=(i-C.viewW/w/2)*elapsed*15;
    ctx.save();ctx.globalAlpha=1-smooth((t-.65)/1.15);ctx.translate(x+w/2+spread,C.frameY+fall);
    ctx.rotate(Math.sin(i*4)*elapsed*.25);ctx.fillStyle='#080808';
    ctx.beginPath();ctx.moveTo(-w/2,-C.frameY);ctx.lineTo(w/2,-C.frameY);ctx.lineTo(w/2,0);ctx.lineTo(0,-8-i%3*5);ctx.lineTo(-w/2,0);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#383838';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  const p=smooth(t/1.8);ctx.save();ctx.globalAlpha=1-p;ctx.fillStyle='#050505';
  ctx.fillRect(-p*160,0,C.frameX,C.viewH);ctx.fillRect(C.frameX+C.width+p*160,0,C.frameX,C.viewH);
  ctx.fillRect(0,C.frameY+C.height+p*180,C.viewW,C.viewH);ctx.restore();
}
