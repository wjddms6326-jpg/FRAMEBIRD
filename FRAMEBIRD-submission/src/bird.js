import {C} from './config.js';
export class Bird {
  constructor(){this.reset();}
  reset(){this.x=C.birdX;this.y=250;this.velocity=0;this.wing=0;}
  flap(){this.velocity=C.flap;this.wing=1;}
  update(dt){this.velocity=Math.min(C.maxFall,this.velocity+C.gravity*dt);this.y+=this.velocity*dt;this.wing=Math.max(0,this.wing-dt*5);}
}
