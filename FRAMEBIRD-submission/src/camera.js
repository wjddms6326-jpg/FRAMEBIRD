import {C} from './config.js';
export const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export class Camera {
  constructor(){this.reset();}
  reset(){this.scale=1;this.x=C.frameX;this.y=C.frameY;}
  update(game,dt){
    if(game.phase==='filtered'){this.reset();return;}
    const t=smooth((game.revealTime-.38)/(C.revealDuration-.38));this.scale=1+(C.zoom-1)*t;
    const tx=C.viewW*.5-game.bird.x*this.scale,ty=C.viewH*.47-game.bird.y*this.scale;
    if(game.phase==='reveal'){this.x=C.frameX+(tx-C.frameX)*t;this.y=C.frameY+(ty-C.frameY)*t;}
    else{const k=1-Math.exp(-dt*3);this.x+=(tx-this.x)*k;this.y+=(ty-this.y)*k;}
  }
  apply(ctx){ctx.setTransform(this.scale,0,0,this.scale,this.x,this.y);}
}
