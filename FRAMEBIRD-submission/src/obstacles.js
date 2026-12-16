import {C} from './config.js';
// A deterministic sequence makes visual comparisons repeatable.
export class Obstacles {
  constructor(){this.reset();}
  reset(){this.index=0;this.items=[this.create(C.firstX)];while(this.items.length<5)this.append();}
  create(x){const index=this.index++;const pattern=C.obstaclePatterns[index%C.obstaclePatterns.length];return {x,...pattern,seed:index,scored:false};}
  append(){const previous=this.items.at(-1);const spacing=previous.rest ? previous.width+C.birdW+C.speed*C.restSeconds : previous.spacing;this.items.push(this.create(previous.x+spacing));}
  update(dt){for(const p of this.items)p.x-=C.speed*dt;while(this.items[0].x+this.items[0].width<0){this.items.shift();this.append();}}
}
