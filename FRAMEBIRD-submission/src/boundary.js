import {C} from './config.js';
export class Boundary {
  constructor(){this.reset();}
  reset(){this.hits=0;this.armed=true;this.pulse=0;this.contactX=C.birdX;this.shards=[];this.contacts=[];this.age=0;}
  advance(dt){
    this.age+=dt;this.pulse=Math.max(0,this.pulse-dt);
    for(const s of this.shards){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=1050*dt;s.angle+=s.spin*dt;s.life-=dt;}
    this.shards=this.shards.filter(s=>s.life>0&&s.y<C.ground+30);
  }
  fracture(x){
    this.contacts.push(x);
    const n=[0,6,17,34][this.hits];
    for(let i=0;i<n;i++){
      const seed=i*2.39996+this.hits*1.7,spread=18+this.hits*27;
      this.shards.push({x:x+Math.sin(seed)*spread*(i/n),y:2+(i%4)*2,
        vx:Math.sin(seed)*(35+this.hits*34),vy:35+(i%5)*22,
        size:3+(i%4)*1.7+this.hits,angle:seed,spin:Math.cos(seed)*5,life:2.8});
    }
  }
  update(bird,dt){
    this.advance(dt);
    if(bird.y>=C.birdH/2+C.ceilingRearm)this.armed=true;
    if(bird.y>C.birdH/2||bird.velocity>=0)return false;
    bird.y=C.birdH/2;
    if(!this.armed){bird.velocity=100;return false;}
    this.hits++;this.armed=false;this.contactX=bird.x;this.pulse=.65;this.fracture(bird.x);bird.velocity=190;return true;
  }
}
