import {C,palette as P,worldLevel} from './config.js';
const rnd=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
const circle=(ctx,x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();};
export const sites=[{x:1900,y:-650,hue:300,kind:'garden'},{x:6300,y:-1450,hue:190,kind:'loom'},{x:10700,y:-2300,hue:46,kind:'sorter'},{x:15100,y:-3250,hue:160,kind:'archive'},{x:19500,y:-4300,hue:320,kind:'observatory'}];
export const worldNames={garden:'취향의 정원',loom:'연결의 직조기',sorter:'선별의 흐름',archive:'잊힌 기록의 숲',observatory:'시야의 관측소'};
export const worldMeanings={garden:'같은 취향만 반복되는 공간',loom:'서로 다른 정보가 연결되는 공간',sorter:'정보가 선별되며 갈라지는 공간',archive:'추천에서 밀려난 기록의 공간',observatory:'여러 시야를 함께 보는 공간'};
function feedCard(ctx,x,y,hue,opacity,variant=0){ctx.save();ctx.translate(x,y);ctx.globalAlpha*=opacity;ctx.strokeStyle=`hsl(${hue},75%,75%)`;ctx.fillStyle=`hsla(${hue},65%,55%,.12)`;ctx.lineWidth=2;ctx.fillRect(-19,-15,38,30);ctx.strokeRect(-19,-15,38,30);
  if(variant%2===0){ctx.beginPath();ctx.moveTo(-10,7);ctx.lineTo(-10,-7);ctx.lineTo(3,0);ctx.closePath();ctx.stroke();}else{for(let j=0;j<3;j++)ctx.fillRect(-11,-8+j*6,22-j*4,2);}
  ctx.restore();}
function themePatterns(ctx,s,time){
  const red=0;ctx.save();
  if(s.kind==='garden'){
    // Repeated recommendations form a closed enclosure around identical cards.
    ctx.strokeStyle='rgba(244,103,130,.45)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,740,350,0,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<14;i++){const a=i*Math.PI*2/14;feedCard(ctx,Math.cos(a)*680,Math.sin(a)*300,red,.65,0);}
  }else if(s.kind==='loom'){
    for(let i=0;i<12;i++){const t=i/11,x=-730+t*1460,y=Math.sin(t*Math.PI*4+time*.3)*180;feedCard(ctx,x,y,(i*53+35)%360,.7,i);}
  }else if(s.kind==='sorter'){
    for(let i=0;i<12;i++){const t=i/11,x=-730+t*1460,y=(i%2?1:-1)*(45+Math.abs(t-.5)*380);feedCard(ctx,x,y,t<.5?0:45+i*18,.7,i);}
  }else if(s.kind==='archive'){
    for(let i=0;i<15;i++){const x=-700+(i%5)*350,y=-260+Math.floor(i/5)*255;feedCard(ctx,x,y,150+i*8,.25+(i%3)*.15,i);}
  }else{
    for(let i=0;i<12;i++){const a=i*Math.PI/6;feedCard(ctx,Math.cos(a)*660,Math.sin(a)*290,(i*37)%360,.7,i);}
  }ctx.restore();
}
function worldField(ctx,s,time){
  ctx.save();ctx.translate(s.x,s.y);const size=1+worldLevel(s.kind)*.14;ctx.scale(size,size);
  const wash=ctx.createRadialGradient(0,0,70,0,0,1050);wash.addColorStop(0,`hsla(${s.hue},70%,55%,.19)`);wash.addColorStop(1,`hsla(${s.hue},70%,55%,0)`);ctx.fillStyle=wash;ctx.fillRect(-1050,-1050,2100,2100);
  const line=ctx.createLinearGradient(-900,0,900,0);line.addColorStop(0,`hsla(${s.hue},75%,72%,0)`);line.addColorStop(.25,`hsla(${s.hue},75%,72%,.2)`);line.addColorStop(.75,`hsla(${s.hue},75%,72%,.2)`);line.addColorStop(1,`hsla(${s.hue},75%,72%,0)`);ctx.strokeStyle=line;ctx.lineWidth=2;
  for(let j=-4;j<=4;j++){ctx.beginPath();for(let k=0;k<=40;k++){const x=-900+k*45;let y=j*65+Math.sin(k*.16+j*.35+time*.12)*70;
    if(s.kind==='garden')y=j*55+Math.sin(k*.2)*35;
    if(s.kind==='sorter')y=j*85*(.35+Math.abs(x)/900);
    if(s.kind==='archive')y=j*68+Math.floor(k/5)*12;
    if(s.kind==='observatory')y=j*58+Math.sin(k*.24+j)*100;
    k?ctx.lineTo(x,y):ctx.moveTo(x,y);
  }ctx.stroke();}
  for(let j=0;j<24;j++){const x=-850+(j*79)%1700,y=Math.sin(j*2.1)*190;const t=(time*.06+j/24)%1;circle(ctx,-900+t*1800,y+Math.sin(t*7+j)*18,3,`hsla(${s.hue+j*3},85%,75%,.7)`);}
  themePatterns(ctx,s,time);ctx.restore();
}
const cycleWidth=23800;
// Altitude bands repeat with a changing seed, keeping the sky open at any height.
export const altitudeBand=y=>Math.max(0,Math.floor((-y-1100)/1100));
export function drawUpperSky(ctx,time,minX,maxX,centerY){
  const first=Math.max(0,altitudeBand(centerY+1600)-1),last=altitudeBand(centerY-1600)+2;
  const colors=['#17213e','#26204a','#142d47','#332047','#102b36','#25264c'];
  for(let band=first;band<=last;band++){
    const bottom=-1100-band*1100,top=bottom-1100,base=colors[band%colors.length];
    const blend=ctx.createLinearGradient(0,top,0,bottom);blend.addColorStop(0,colors[(band+1)%colors.length]);blend.addColorStop(1,base);ctx.fillStyle=blend;ctx.fillRect(minX,top,maxX-minX,1101);
    const cell=560;
    for(let i=Math.floor(minX/cell)-1;i<=Math.ceil(maxX/cell);i++){
      const seed=i*37+band*137,x=i*cell+100+rnd(seed)*300,y=top+180+rnd(seed+3)*700,hue=(band*53+190+i*11)%360;
      for(let k=0;k<24;k++){const sx=i*cell+rnd(seed+k*7)*cell,sy=top+rnd(seed+k*13+2)*1100;circle(ctx,sx,sy,1+rnd(seed+k)*2,`hsla(${hue},80%,82%,.7)`);}
      if(band%4===2){ctx.save();ctx.globalAlpha=.38;ctx.strokeStyle=`hsl(${hue},90%,70%)`;for(let k=0;k<8;k++){ctx.lineWidth=3+k;ctx.beginPath();for(let q=0;q<=20;q++){const px=i*cell+q*cell/20,py=y+Math.sin(q*.22+time*.15+k*.12)*55+k*12;q?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();}ctx.restore();continue;}
      if(band%4===3){ctx.strokeStyle=`hsla(${hue},85%,75%,.65)`;ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<=6;k++){const a=k*Math.PI/3,px=x+Math.cos(a)*80,py=y+Math.sin(a)*80;k?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();circle(ctx,x,y,12+Math.sin(time+i)*3,'#c7f8ff');continue;}
      const r=28+rnd(seed+9)*75;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(time*.08+seed)*.15);
      ctx.strokeStyle=`hsla(${hue},90%,78%,.65)`;ctx.lineWidth=2;
      for(let row=-2;row<=2;row++){const points=[];ctx.beginPath();for(let col=-2;col<=2;col++){const px=col*r*.42,py=row*r*.36+Math.sin(col*.8+row+time*.3)*r*.15;points.push([px,py]);col===-2?ctx.moveTo(px,py):ctx.lineTo(px,py);}ctx.stroke();for(const [px,py] of points)circle(ctx,px,py,3,`hsl(${hue+row*12},90%,75%)`);}ctx.restore();
    }
  }
}
export function systemSites(minX,maxX){const result=[];for(let cycle=Math.max(0,Math.floor((minX-1800)/cycleWidth));cycle<=Math.max(0,Math.ceil((maxX+1800)/cycleWidth));cycle++)for(const [i,s] of sites.entries()){const x=s.x+cycle*cycleWidth;if(x>=minX-1000&&x<=maxX+1000)result.push({...s,x,y:s.y-cycle*4300,id:cycle*sites.length+i});}return result;}
export function flightStreams(minX,maxX){const result=[];for(let n=Math.max(0,Math.floor(minX/cycleWidth)-1);n<=Math.ceil(maxX/cycleWidth);n++)for(let i=0;i<sites.length;i++){const a=sites[i],b=sites[i+1]||{x:sites[0].x+cycleWidth,y:sites[0].y-4300};const x=(a.x+b.x)/2+n*cycleWidth;if(x>=minX-700&&x<=maxX+700)result.push({x,y:(a.y+b.y)/2-n*4300,hue:a.hue});}return result;}
function drawStreams(ctx,time,minX,maxX){for(const s of flightStreams(minX,maxX)){ctx.save();const line=ctx.createLinearGradient(s.x-700,0,s.x+700,0);line.addColorStop(0,'transparent');line.addColorStop(.25,`hsla(${s.hue},90%,75%,.65)`);line.addColorStop(.75,`hsla(${s.hue},90%,75%,.65)`);line.addColorStop(1,'transparent');ctx.strokeStyle=line;for(let j=-3;j<=3;j++){ctx.lineWidth=j===0?4:1.5;ctx.beginPath();for(let k=0;k<=40;k++){const dx=-700+k*35,y=s.y+Math.sin(dx/230)*65+j*14;k?ctx.lineTo(s.x+dx,y):ctx.moveTo(s.x+dx,y);}ctx.stroke();}for(let j=0;j<12;j++){const dx=-700+((time*.17+j/12)%1)*1400;circle(ctx,s.x+dx,s.y+Math.sin(dx/230)*65,3,`hsla(${s.hue},90%,80%,.8)`);}ctx.restore();}}
export function drawCity(ctx,minX=-3600,maxX=4200){
  ctx.fillStyle=P.white;ctx.fillRect(minX,0,maxX-minX,C.height);
  // Distant apartment forest. Familiar media shapes are architectural silhouettes.
  for(let layer=0;layer<2;layer++)for(let i=Math.floor(minX/82)-1;i<Math.ceil(maxX/82)+1;i++){
    const x=i*82+(layer?20:0),w=52+rnd(i+layer*80)*34,h=102+rnd(i*7+layer)*150;
    ctx.globalAlpha=layer?.22:.1;ctx.fillStyle=layer?P.red:P.dark;ctx.fillRect(x,512-h,w,h);
    ctx.globalAlpha=layer?.2:.12;ctx.fillStyle=P.white;
    if(i%3===0){ctx.beginPath();ctx.moveTo(x+w*.43,512-h+16);ctx.lineTo(x+w*.43,512-h+39);ctx.lineTo(x+w*.67,512-h+27);ctx.fill();}
    else if(i%3===1){ctx.strokeStyle=P.white;ctx.lineWidth=5;ctx.strokeRect(x+12,512-h+14,w-24,25);circle(ctx,x+w-15,512-h+16,3,P.white);}
    else{for(let j=0;j<3;j++)ctx.fillRect(x+10+j*14,512-h+17,8,8);}
    for(let row=0;row<(h-55)/18;row++)for(let col=0;col<3;col++)ctx.fillRect(x+10+col*15,512-h+55+row*18,7,9);
  }
  ctx.globalAlpha=1;
  ctx.fillStyle=P.light;ctx.fillRect(minX,512,maxX-minX,28);ctx.fillStyle=P.red;ctx.fillRect(minX,512,maxX-minX,2);
}
function flower(ctx,x,y,size,hue,time){
  const sway=Math.sin(time*1.5+x*.01)*size*.13;ctx.strokeStyle=`hsl(${hue},45%,51%)`;ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(x,y+size*1.8);ctx.quadraticCurveTo(x+sway,y+size*.8,x+sway,y);ctx.stroke();
  for(let k=0;k<7;k++){const a=k*6.283/7+time*.08;circle(ctx,x+sway+Math.cos(a)*size*.43,y+Math.sin(a)*size*.43,size*.31,`hsla(${hue},95%,73%,.83)`);}
  circle(ctx,x+sway,y,size*.29,'#fff4aa');
}
function tree(ctx,x,y,size,hue,time){
  ctx.strokeStyle=`hsl(${hue+16},30%,39%)`;ctx.lineWidth=size*.08;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-size*.85);ctx.stroke();
  for(let i=0;i<5;i++){const a=i*1.25+time*.03;circle(ctx,x+Math.sin(a)*size*.27,y-size*(.65+i*.05),size*(.27+rnd(i+x)*.09),`hsla(${hue+i*12},74%,${48+i*4}%,.68)`);}
}

function glow(ctx,x,y,r,hue,lit){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`hsla(${hue},100%,75%,${lit?.55:.25})`);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function garden(ctx,s,time,lit){ctx.save();ctx.translate(s.x,s.y);glow(ctx,0,0,220,s.hue,lit);
  ctx.fillStyle='#182c3b';ctx.beginPath();ctx.ellipse(0,65,170,42,0,0,7);ctx.fill();ctx.strokeStyle='#94ffd5';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,65,170,42,0,0,7);ctx.stroke();
  for(let j=0;j<17;j++){const x=-145+rnd(j+s.x)*290,y=23+rnd(j*7)*65;flower(ctx,x,y,11+rnd(j*3)*15,s.hue+j*13,time);}tree(ctx,-110,25,90,s.hue,time);tree(ctx,110,28,104,s.hue+24,time);
  for(let j=0;j<9;j++){const x=-150+j*36;ctx.strokeStyle='rgba(136,249,225,.4)';ctx.beginPath();ctx.moveTo(x,55);ctx.lineTo(x,-90-rnd(j)*40);ctx.stroke();circle(ctx,x,-90-rnd(j)*40,3,'#c6ffee');}
  circle(ctx,0,-30,lit?19:12,lit?'#fff5ad':'#e9a4ff');ctx.restore();}
function loom(ctx,s,time,lit){ctx.save();ctx.translate(s.x,s.y);glow(ctx,0,0,240,s.hue,lit);
  ctx.strokeStyle='#95dff4';ctx.lineWidth=3;ctx.strokeRect(-190,-115,380,230);ctx.strokeRect(-175,-100,350,200);
  for(let j=0;j<13;j++){let x=-155+j*26;ctx.strokeStyle=j%3?'rgba(124,231,238,.55)':'rgba(255,181,216,.8)';ctx.beginPath();ctx.moveTo(x,-90);for(let k=0;k<=12;k++)ctx.lineTo(x+Math.sin(k*.85+time*1.7+j)*13,-90+k*15);ctx.stroke();}
  for(let j=0;j<4;j++){const x=-135+j*89;ctx.fillStyle=['#eb99cb','#7fd7e7','#e9f5ae','#9edbb6'][j];ctx.fillRect(x,-74,58,38);ctx.fillStyle='#152b39';ctx.fillRect(x+7,-65,42,5);ctx.fillRect(x+7,-54,26,4);}
  circle(ctx,0,0,lit?20:13,lit?'#fff5ad':'#97edff');ctx.restore();}
function sorter(ctx,s,time,lit){ctx.save();ctx.translate(s.x,s.y);glow(ctx,0,0,230,s.hue,lit);
  ctx.strokeStyle='#f7dc8e';ctx.lineWidth=3;for(let x of [-140,-65,20,105]){const h=85-(x+140)*.19;ctx.strokeRect(x,-h,16,h*2);}
  for(let j=-3;j<=3;j++){ctx.strokeStyle='rgba(255,220,135,.65)';ctx.beginPath();ctx.moveTo(-260,j*33);ctx.lineTo(-65,j*19);ctx.lineTo(110,j*10);ctx.lineTo(260,j*25);ctx.stroke();
    const t=(time*.22+(j+3)/7)%1,x=-260+t*520,y=j*(33-23*Math.sin(t*Math.PI));ctx.fillStyle=j%2?'#ffbf9c':'#a9f1ec';ctx.fillRect(x-5,y-5,10,10);}
  circle(ctx,0,0,lit?26:18,lit?'#fff5ad':'#f6d77d');ctx.restore();}
function archive(ctx,s,time,lit){ctx.save();ctx.translate(s.x,s.y);glow(ctx,0,0,230,s.hue,lit);
  for(let j=0;j<7;j++){let x=-230+j*73,y=-135+(j%3)*25;ctx.strokeStyle='#8bfae7';ctx.lineWidth=2;ctx.strokeRect(x,y,58,156);ctx.fillStyle='rgba(101,219,202,.18)';ctx.fillRect(x+4,y+4,50,148);for(let k=0;k<6;k++){ctx.fillStyle=k%2?'#b3edee':'#d5b4f3';ctx.fillRect(x+10,y+18+k*21,36-rnd(j+k)*10,4);}}
  ctx.strokeStyle='rgba(142,239,221,.7)';for(let j=0;j<6;j++){ctx.beginPath();ctx.moveTo(-200+j*73,30);ctx.lineTo(-164+j*73,90);ctx.stroke();}
  circle(ctx,0,0,lit?22:14,lit?'#fff5ad':'#96ffe4');ctx.restore();}
function observatory(ctx,s,time,lit){ctx.save();ctx.translate(s.x,s.y);glow(ctx,0,0,250,s.hue,lit);
  ctx.strokeStyle='#e2b7ff';ctx.lineWidth=3;for(let i=0;i<4;i++){const x=-180+i*95;ctx.beginPath();ctx.moveTo(x,75);ctx.lineTo(x-25,-40);ctx.lineTo(x+20,-115);ctx.lineTo(x+55,-30);ctx.lineTo(x+35,75);ctx.stroke();}
  for(let i=0;i<10;i++){const x=-200+i*44,y=35+Math.sin(time*.7+i)*22;circle(ctx,x,y,5,i%2?'#91edee':'#ffd8a8');ctx.strokeStyle='rgba(219,187,255,.4)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x*.34,-120-rnd(i)*65);ctx.stroke();}
  ctx.strokeStyle='#9de9ec';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-70,35);ctx.lineTo(-50,-95);ctx.lineTo(40,-160);ctx.lineTo(95,-65);ctx.lineTo(75,35);ctx.stroke();
  ctx.fillStyle='rgba(131,226,236,.12)';ctx.beginPath();ctx.moveTo(-50,-95);ctx.lineTo(40,-160);ctx.lineTo(95,-65);ctx.closePath();ctx.fill();
  circle(ctx,0,-15,lit?29:21,lit?'#fff5ad':'#d7a7ff');circle(ctx,0,-15,10,'#18233b');ctx.restore();}
export function drawGarden(ctx,time,active=new Set(),minX=-3700,maxX=4500){
  const visible=systemSites(minX,maxX);
  const g=ctx.createLinearGradient(0,-1500,0,0);g.addColorStop(0,'rgba(23,33,62,0)');g.addColorStop(.5,'rgba(26,25,51,.35)');g.addColorStop(1,'#102124');ctx.fillStyle=g;ctx.fillRect(minX,-1500,maxX-minX,1500);
  for(let i=Math.floor(minX/43);i<Math.ceil(maxX/43);i++){const x=i*43+rnd(i*3)*43,y=-1450+rnd(i*5)*1330;circle(ctx,x,y,1+rnd(i*9)*2,`hsla(${170+rnd(i)*160},90%,78%,${.2+rnd(i*13)*.4})`);}
  drawStreams(ctx,time,minX,maxX);
  // The production spine carries coloured inputs through modules and down into the red feed below.
  ctx.strokeStyle='rgba(120,239,218,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(minX,-300);for(const s of visible)ctx.lineTo(s.x,s.y-30);ctx.lineTo(maxX,-220);ctx.stroke();
  for(const s of visible){ctx.save();ctx.strokeStyle=`hsla(${s.hue},75%,72%,.32)`;ctx.lineWidth=3;for(let j=-2;j<=2;j++){const x=s.x+j*110;ctx.beginPath();ctx.moveTo(x,s.y+180);ctx.lineTo(x,s.y*.35);ctx.lineTo(x+70,0);ctx.stroke();for(let k=0;k<3;k++){const t=(time*.09+k/3+Math.abs(j)*.1)%1;circle(ctx,x,s.y+180+(s.y*.35-s.y-180)*t,4,`hsla(${s.hue},90%,78%,.8)`);}}ctx.restore();}
  for(let i=0;i<visible.length-1;i++){const a=visible[i],b=visible[i+1];for(let j=0;j<12;j++){let t=(j/12+time*.08)%1;circle(ctx,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t-30,2.5,['#83e9ff','#eec0ff','#ffe795'][j%3]);}}
  for(let x=Math.floor(minX/410)*410+50;x<maxX;x+=410){ctx.strokeStyle='rgba(132,218,204,.42)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,-350);ctx.lineTo(x,-40);ctx.lineTo(x+70,0);ctx.stroke();for(let j=0;j<3;j++){let y=-340+((time*85+j*103+x)%300);ctx.fillStyle=j%2?'#f8dada':'#f04444';ctx.fillRect(x-7,y,14,10);}}
  for(const s of visible){worldField(ctx,s,time);const lit=active.has(s.id),size=3.5*(1+worldLevel(s.kind)*.14);ctx.save();ctx.translate(s.x,s.y);ctx.scale(size,size);const local={...s,x:0,y:0};if(s.kind==='garden')garden(ctx,local,time,lit);else if(s.kind==='loom')loom(ctx,local,time,lit);else if(s.kind==='sorter')sorter(ctx,local,time,lit);else if(s.kind==='archive')archive(ctx,local,time,lit);else observatory(ctx,local,time,lit);ctx.restore();}
}

