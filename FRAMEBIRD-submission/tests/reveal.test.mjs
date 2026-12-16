import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/game.js';
import {C} from '../src/config.js';
import {Boundary} from '../src/boundary.js';
import {cardGeometry} from '../src/feed.js';
test('ceiling impacts shed increasing debris that falls under gravity',()=>{
  const b=new Boundary(),bird={x:244,y:0,velocity:-100};
  b.update(bird,C.step);assert.equal(b.shards.length,6);
  const shard=b.shards[0],y=shard.y,vy=shard.vy;b.advance(.1);
  assert.ok(shard.y>y&&shard.vy>vy);
  bird.y=C.birdH/2+C.ceilingRearm;b.update(bird,C.step);
  bird.y=0;bird.velocity=-100;b.update(bird,C.step);
  assert.equal(b.shards.length,23);assert.equal(b.contacts.length,2);
});
test('continuous ceiling contact counts once; rearm requires descent',()=>{
  const b=new Boundary(),bird={x:244,y:0,velocity:-100};
  assert.equal(b.update(bird,C.step),true);
  for(let i=0;i<50;i++){bird.y=0;bird.velocity=-100;b.update(bird,C.step);}assert.equal(b.hits,1);
  bird.y=C.birdH/2+C.ceilingRearm-1;b.update(bird,C.step);assert.equal(b.armed,false);
  bird.y=C.birdH/2+C.ceilingRearm;b.update(bird,C.step);bird.y=0;bird.velocity=-100;b.update(bird,C.step);assert.equal(b.hits,2);
});
test('three physical approaches reveal, pause freezes transition, outside camera follows, reset restores',()=>{
  const g=new Game({play(){}});g.flap();for(const p of g.obstacles.items)p.x+=4000;
  let cooldown=0,lastHits=0;
  for(let i=0;i<1800&&g.phase==='filtered';i++){
    cooldown-=C.step;
    if(g.boundary.hits!==lastHits){lastHits=g.boundary.hits;cooldown=.5;}
    if(cooldown<=0&&(g.boundary.armed||g.bird.y>=C.birdH/2+C.ceilingRearm)&&g.bird.velocity>-250)g.flap();
    g.update(C.step);
    if(g.phase==='filtered'){assert.equal(g.camera.scale,1);assert.equal(g.camera.x,C.frameX);}
  }
  assert.equal(g.phase,'reveal');assert.equal(g.boundary.hits,3);
  g.pause();const y=g.bird.y;g.update(1);assert.equal(g.bird.y,y);assert.equal(g.revealTime,0);g.pause();
  for(let i=0;i<400;i++)g.update(C.step);
  assert.equal(g.phase,'outside');assert.ok(Math.abs(g.camera.scale-C.zoom)<1e-9);assert.ok(g.bird.y<0);
  const x=g.camera.x,score=g.score;for(let i=0;i<120;i++)g.update(C.step);assert.ok(g.camera.x<x);assert.equal(g.score,score);
  g.reset();assert.equal(g.phase,'filtered');assert.equal(g.boundary.hits,0);assert.equal(g.camera.scale,1);
});
test('all content templates preserve their aspect ratio across every obstacle width',()=>{
  for(let type=0;type<4;type++){const base=cardGeometry(172,type);for(const p of C.obstaclePatterns){const a=cardGeometry(p.width,type);assert.ok(Math.abs(a.height/(p.width-12)-base.height/160)<1e-9);}}
});
