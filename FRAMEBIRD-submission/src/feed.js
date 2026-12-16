import {palette as P} from './config.js';
export const cardHeights=[142,118,216,150];
export function cardGeometry(width,type){const scale=(width-12)/160;return {scale,height:cardHeights[type]*scale};}
export function drawFeed(ctx,x,y,w,h,seed){
  ctx.fillStyle=P.red;ctx.fillRect(x,y,w,h);ctx.fillStyle=P.white;ctx.fillRect(x+3,y,w-6,h);
  let yy=y+5,i=seed;
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  while(yy<y+h){
    const type=i%4,{scale,height}=cardGeometry(w,type);
    ctx.save();ctx.translate(x+6,yy);ctx.scale(scale,scale);
    box(0,0,160,cardHeights[type]-6,type===1?P.light:P.red);
    if(type===0){ // 16:9 video thumbnail, channel avatar, two title bars.
      box(8,8,144,81,P.light);dot(114,29,13,P.white);
      ctx.fillStyle=P.dark;ctx.beginPath();ctx.moveTo(8,89);ctx.lineTo(65,30);ctx.lineTo(118,89);ctx.fill();
      ctx.fillStyle=P.white;ctx.beginPath();ctx.moveTo(73,35);ctx.lineTo(73,61);ctx.lineTo(94,48);ctx.fill();
      dot(18,110,10,P.white);box(36,102,106,5,P.white);box(36,114,74,4,P.light);
    }else if(type===1){ // Short community post: avatar, handle, body, reply dots.
      dot(19,19,11,P.red);box(38,11,72,6,P.dark);box(38,23,44,3,P.red);
      for(let j=0;j<4;j++)box(12,43+j*12,[132,116,128,72][j],4,P.dark);
      for(let j=0;j<3;j++){dot(17+j*46,101,3,P.red);box(25+j*46,99,16,3,P.red);}
    }else if(type===2){ // Square image post.
      dot(16,16,7,P.white);box(30,12,67,4,P.white);box(8,32,144,144,P.light);
      dot(80,104,44,P.white);box(37,92,86,24,P.red);box(12,188,120,4,P.white);box(12,199,76,3,P.light);
    }else{ // Two portrait media tiles and a caption.
      box(8,8,68,102,P.light);box(84,8,68,102,P.white);dot(42,45,19,P.white);
      box(24,67,36,35,P.dark);dot(118,77,23,P.light);box(98,22,40,16,P.red);
      box(10,120,123,4,P.white);box(10,132,80,3,P.light);
    }
    ctx.restore();yy+=height;i++;
  }
}
