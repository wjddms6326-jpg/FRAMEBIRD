import {Bird} from './bird.js';
import {Obstacles} from './obstacles.js';
import {collisionCheck,increaseScore} from './physics.js';
import {C} from './config.js';
import {Boundary} from './boundary.js';
import {Camera,smooth} from './camera.js';
import {systemSites,sites,flightStreams} from './world.js';
import {entryX,exitX,puzzleGates,enteringPuzzle,inChargeZone} from './puzzle.js';
import {collectionDuration,slotFillTime} from './messages.js';
export class Game {
  constructor(sound){this.sound=sound;this.style=1;this.best=0;this.bird=new Bird();this.obstacles=new Obstacles();this.boundary=new Boundary();this.camera=new Camera();this.reset();}
  reset(){this.bird.reset();this.obstacles.reset();this.boundary.reset();this.camera.reset();this.score=0;this.distance=0;this.state='ready';this.phase='filtered';this.revealTime=0;this.discovered=new Set();this.visited=new Set();this.collected=new Set();this.collectionTime=0;this.collectionKind=null;this.cleared=false;this.steer=0;this.lift=0;this.altitude=0;this.colorProgress=0;this.worldNotice=0;this.lastWorld=null;this.pulse=0;this.endingTime=0;this.inStream=false;this.scan=0;this.scanSite=null;this.signalIndex=0;this.worldTime=0;this.nearbySite=null;this.gateCooldown=0;this.gateFlash=0;this.puzzleSite=null;this.puzzleTime=0;this.puzzleIndex=0;this.retryTime=0;this.checkpoints=new Map();this.escapeNotice=0;}
  flap(){
    if(this.state==='paused'||this.state==='over')return;
    if(this.state==='ready')this.state='playing';
    if(this.phase==='puzzle'){
      const gate=puzzleGates(this.puzzleSite,this.puzzleTime)[this.puzzleIndex];
      if(gate&&inChargeZone(this.bird,gate)&&!this.retryTime){
        if(this.tapLock>0)return;
        this.tapLock=.075;this.charge++;this.tapIdle=0;this.bird.wing=1;this.sound.play('score');
        if(this.charge>=gate.required){this.puzzleIndex++;this.checkpoints.set(this.puzzleSite.kind,this.puzzleIndex);this.charge=0;this.ringFlash=.65;this.sound.play('discover');}
        return;
      }
    }
    this.bird.flap();this.sound.play('flap');
  }
  beginPuzzle(site,align=true){
    this.phase='puzzle';this.puzzleSite=site;this.puzzleTime=0;this.puzzleIndex=this.checkpoints.get(site.kind)||0;this.retryTime=0;
    this.charge=0;this.tapIdle=0;this.tapLock=0;this.ringFlash=0;
    if(align){this.bird.x=entryX(site);this.bird.y=site.y;this.bird.velocity=0;}
    this.sound.play('open');
  }
  leavePuzzle(){
    this.phase='outside';this.puzzleSite=null;this.retryTime=0;this.charge=0;
    this.escapeNotice=2.5;this.sound.play('edge');
  }
  updatePuzzle(dt){
    const site=this.puzzleSite;
    this.puzzleTime+=dt;this.tapLock=Math.max(0,this.tapLock-dt);this.ringFlash=Math.max(0,this.ringFlash-dt);
    this.bird.wing=Math.max(0,this.bird.wing-dt*5);
    const gates=puzzleGates(site,this.puzzleTime),gate=gates[this.puzzleIndex];
    const charging=gate&&inChargeZone(this.bird,gate);
    const near=gate&&Math.hypot(this.bird.x-gate.x,this.bird.y-gate.y)<gate.radius+55;
    // Near an aperture the data current gently steadies the bird for repeated taps.
    const acceleration=near?(gate.y-this.bird.y)*7+(gate.vy-this.bird.velocity)*5+this.lift*520:C.outsideGravity+this.lift*900;
    this.bird.velocity=Math.max(C.flap*1.2,Math.min(C.maxFall*.7,this.bird.velocity+acceleration*dt));
    this.bird.x+=(near?55+Math.floor((gate.seed/3)%5)*4:270)*dt;this.bird.y+=this.bird.velocity*dt;
    if(charging){
      this.tapIdle+=dt;
      if(this.tapIdle>1&&this.charge>0){this.charge=Math.max(0,this.charge-dt*.8);}
    }
    if(this.bird.y>site.y+500||this.bird.y<site.y-650||(gate&&this.bird.x>gate.x+gate.radius)){
      this.leavePuzzle();return;
    }
    if(this.bird.x>=exitX(site)&&this.puzzleIndex===gates.length){
      this.discovered.add(site.id);this.visited.add(site.kind);this.checkpoints.delete(site.kind);this.lastWorld=site.kind;this.worldNotice=4;
      this.pulse=1.8;this.colorFrom=this.colorProgress;this.colorTo=this.visited.size/sites.length;this.sound.play('discover');
      this.collectionKind=site.kind;this.collectionTime=0;
      this.puzzleSite=null;this.phase='collecting';
    }
  }
  update(dt){
    if(this.state!=='playing')return;
    this.pulse=Math.max(0,this.pulse-dt);
    if(this.phase==='ending'){this.endingTime+=dt;this.camera.x-=dt*14;this.camera.y+=dt*4;if(this.endingTime>=C.endingDuration){this.state='ended';}return;}
    if(this.phase==='collecting'){
      this.collectionTime+=dt;
      const change=smooth((this.collectionTime-.2)/2.5);
      this.colorProgress=this.colorFrom+(this.colorTo-this.colorFrom)*change;
      this.bird.wing=.45+Math.sin(this.collectionTime*6)*.25;
      if(this.collectionTime>=slotFillTime&&!this.collected.has(this.collectionKind)){
        this.collected.add(this.collectionKind);this.sound.play('score');
      }
      if(this.collectionTime<collectionDuration)return;
      if(this.collected.size===sites.length){
        this.cleared=true;this.phase='ending';this.endingTime=0;this.sound.play('finish');
        this.endingOrigin={x:this.camera.x+this.bird.x*this.camera.scale,y:this.camera.y+this.bird.y*this.camera.scale};
      }else this.phase='outside';
      return;
    }
    if(this.phase==='puzzle'){this.updatePuzzle(dt);}
    else if(this.phase==='filtered'){
      this.bird.update(dt);
      if(this.boundary.update(this.bird,dt)){this.sound.play(this.boundary.hits===3?'open':'edge');if(this.boundary.hits===3){this.phase='reveal';this.bird.velocity=-125;this.best=Math.max(this.best,this.score);}}
      if(this.phase==='filtered'){
        this.obstacles.update(dt);this.distance+=C.speed*dt;
        if(collisionCheck(this.bird,this.obstacles.items)){this.state='over';this.best=Math.max(this.score,this.best);this.sound.play('hit');return;}
        const add=increaseScore(this.bird,this.obstacles.items);if(add){this.score+=add;this.sound.play('score');}
      }
    }else{
      this.revealTime+=dt;this.bird.wing=Math.max(0,this.bird.wing-dt*3);
      if(this.phase==='reveal')this.boundary.advance(dt);
      if(this.phase==='reveal'){this.bird.y-=95*dt;this.bird.x+=35*dt;if(this.revealTime>=C.revealDuration){this.phase='outside';this.bird.velocity=0;}}
      else{this.worldTime+=dt;this.escapeNotice=Math.max(0,this.escapeNotice-dt);const previousX=this.bird.x;
        const stream=flightStreams(this.bird.x-800,this.bird.x+800).some(s=>Math.abs(this.bird.x-s.x)<700&&Math.abs(this.bird.y-(s.y+Math.sin((this.bird.x-s.x)/230)*65))<90);
        if(stream&&!this.inStream){this.sound.play('score');}this.inStream=stream;
        this.bird.velocity=Math.min(C.maxFall*.7,this.bird.velocity+((stream?-300:C.outsideGravity)+this.lift*900)*dt);this.bird.velocity=Math.max(C.flap*1.2,this.bird.velocity);this.bird.x+=C.outsideSpeed*(this.steer||1)*(stream?1.65:1)*dt;this.bird.y+=this.bird.velocity*dt;
        this.altitude=Math.max(this.altitude,-this.bird.y);
        if(this.bird.y>=C.birdH/2&&this.bird.velocity>0){const y=this.bird.y,velocity=this.bird.velocity;this.phase='filtered';this.bird.x=C.birdX;this.bird.y=y;this.bird.velocity=velocity;this.obstacles.reset();this.boundary.reset();this.camera.reset();this.revealTime=0;this.sound.play('open');return;}
        const entry=systemSites(this.bird.x-1100,this.bird.x+1100).find(s=>!this.visited.has(s.kind)&&enteringPuzzle(s,this.bird.x,previousX,this.bird.y));
        if(entry)this.beginPuzzle(entry,false);
        this.worldNotice=Math.max(0,(this.worldNotice||0)-dt);
      }
    }
    this.camera.update(this,dt);
    if(this.phase==='ending')this.endingOrigin={
      x:this.camera.x+this.bird.x*this.camera.scale,y:this.camera.y+this.bird.y*this.camera.scale
    };
  }
  pause(){if(this.state==='playing')this.state='paused';else if(this.state==='paused')this.state='playing';}
}


