import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/game.js';
import {sites,systemSites,altitudeBand,flightStreams} from '../src/world.js';
import {entryX,exitX,puzzleGates,enteringPuzzle,inChargeZone} from '../src/puzzle.js';
import {C,palette} from '../src/config.js';
import {birdScreen,collectionEffects,discoveryCard,archiveSlot,finaleBirdPose} from '../src/flight-effects.js';
import {worldMessages,collectionDuration,slotFillTime} from '../src/messages.js';
const make=()=>{const g=new Game({play(){}});g.flap();g.phase='outside';return g;};
function solve(g,i){
  const s={...sites[i],id:i};g.beginPuzzle(s);let tap=0;
  for(let n=0;n<16000&&g.phase==='puzzle';n++){
    const gate=puzzleGates(s,g.puzzleTime+.2)[g.puzzleIndex];
    const current=puzzleGates(s,g.puzzleTime)[g.puzzleIndex];
    if(current&&inChargeZone(g.bird,current)){
      g.lift=0;tap-=C.step;if(tap<=0){g.flap();tap=.13;}
    }else{
      const target=gate?gate.y:s.y;
      const acceleration=4*(target-g.bird.y)-4*g.bird.velocity;
      g.lift=Math.max(-1,Math.min(1,(acceleration-C.outsideGravity)/900));
    }
    g.update(C.step);assert.equal(g.retryTime,0,`world ${i}, ring ${g.puzzleIndex}, charge ${g.charge}, bird ${g.bird.x}, ${g.bird.y}, target ${gate?.y}`);
  }
  assert.ok(g.visited.has(s.kind));assert.equal(g.phase,'collecting');assert.equal(g.collected.has(s.kind),false);
  for(let n=0;n<Math.ceil(collectionDuration/C.step)+2&&g.phase==='collecting';n++)g.update(C.step);
  assert.ok(g.collected.has(s.kind));g.lift=0;
}
test('five distinct worlds recur and grow in extent and difficulty',()=>{
  assert.equal(palette.white,'#FFFFFF');assert.equal(new Set(sites.map(s=>s.kind)).size,5);
  assert.ok(systemSites(24000,27000).some(s=>s.id>=5));assert.ok(altitudeBand(-8000)>altitudeBand(-2000));
  const first={...sites[0],id:0},last={...sites[4],id:4};
  assert.ok(exitX(last)-entryX(last)>exitX(first)-entryX(first));
  assert.ok(puzzleGates(last)[2].required>puzzleGates(first)[2].required);
  assert.ok(puzzleGates(last)[2].radius<puzzleGates(first)[2].radius);
});
test('entry preserves flight position and camera scale',()=>{
  const s={...sites[0],id:0},x=entryX(s);
  assert.ok(enteringPuzzle(s,x+1,x-1,s.y));assert.equal(enteringPuzzle(s,x+1,x-1,s.y+500),false);
  const g=make();g.revealTime=C.revealDuration;g.camera.scale=C.zoom;
  g.bird.x=x-1;g.bird.y=s.y+80;g.bird.velocity=0;g.update(C.step);
  assert.equal(g.phase,'puzzle');assert.ok(g.bird.y>s.y+79);assert.equal(g.camera.scale,C.zoom);
});
test('collection rings follow the rendered bird even while the camera is catching up',()=>{
  const g=make();g.camera.scale=.56;g.camera.x=123;g.camera.y=418;
  g.bird.x=700;g.bird.y=-330;g.pulse=1.8;g.lastWorld='garden';
  const arcs=[],ctx=new Proxy({arc:(...args)=>arcs.push(args)},{
    get:(target,key)=>target[key]??(()=>{}),set:(target,key,value)=>(target[key]=value,true)
  });
  collectionEffects(ctx,g,0);
  const p=birdScreen(g);assert.equal(arcs[0][0],p.x);assert.equal(arcs[0][1],p.y);
});
test('charge requires distinct taps inside the moving ring; missed rings release the bird',()=>{
  const g=make(),s={...sites[0],id:0};g.beginPuzzle(s);
  const ring=puzzleGates(s,0)[0];assert.notEqual(ring.y,puzzleGates(s,1)[0].y);
  g.bird.x=ring.x;g.bird.y=ring.y;g.bird.velocity=0;g.flap();assert.equal(g.charge,1);
  g.flap();assert.equal(g.charge,1);
  for(let n=0;n<12;n++)g.update(C.step);
  g.flap();assert.equal(g.charge,2);
  g.bird.x=ring.x+ring.radius+1;const x=g.bird.x;g.update(C.step);
  assert.equal(g.phase,'outside');assert.ok(g.bird.x>=x);assert.equal(g.charge,0);
  g.update(C.step);assert.ok(g.bird.x>x);
});
test('falling out preserves completed rings and flight position',()=>{
  const g=make(),s={...sites[0],id:0};g.beginPuzzle(s);
  const ring=puzzleGates(s,0)[0];g.bird.x=ring.x;g.bird.y=ring.y;
  for(let i=0;i<ring.required;i++){g.tapLock=0;g.flap();}
  assert.equal(g.puzzleIndex,1);g.bird.y=s.y+510;g.bird.velocity=200;
  g.update(C.step);assert.equal(g.phase,'outside');assert.ok(g.bird.y>s.y+510);
  g.beginPuzzle(s,false);assert.equal(g.puzzleIndex,1);
});
test('all five moving-ring challenges can be charged with repeated taps',()=>{
  const g=make();for(let i=0;i<5;i++)solve(g,i);
  assert.equal(g.visited.size,5);assert.equal(g.phase,'ending');assert.equal(g.colorProgress,1);
  const origin=birdScreen(g);assert.ok(Math.abs(g.endingOrigin.x-origin.x)<1e-9);
  assert.deepEqual(finaleBirdPose(0,g.endingOrigin),{...g.endingOrigin,scale:1});
  for(let i=0;i<Math.ceil(C.endingDuration/C.step)+2;i++)g.update(C.step);
  assert.equal(g.state,'ended');assert.ok(finaleBirdPose(C.endingDuration).x>C.viewW);
});
test('five approved messages fill their own slots only after the card reaches the archive',()=>{
  assert.equal(Object.keys(worldMessages).length,5);assert.ok(slotFillTime<collectionDuration);
  const g=make();g.phase='collecting';g.collectionKind='garden';g.collectionTime=0;
  g.update(slotFillTime-.1);assert.equal(g.collected.size,0);
  g.update(.11);assert.ok(g.collected.has('garden'));assert.equal(g.phase,'collecting');
  g.update(.6);assert.equal(g.phase,'outside');
});
test('discovery card stays above the bird and moves into its diamond',()=>{
  const g=make();g.collectionKind='garden';g.collectionTime=1.5;
  const positions=[],ctx=new Proxy({translate:(...p)=>positions.push(p)},{
    get:(target,key)=>target[key]??(()=>{}),set:(target,key,value)=>(target[key]=value,true)
  });
  discoveryCard(ctx,g);assert.deepEqual(positions[0],[C.viewW/2,145]);
  g.collectionTime=slotFillTime;discoveryCard(ctx,g);
  assert.deepEqual(positions[1],[archiveSlot(0).x,archiveSlot(0).y]);
});
test('bird transformation progresses while the message is visible',()=>{
  const g=make();g.phase='collecting';g.collectionKind='garden';g.collectionTime=0;g.colorFrom=0;g.colorTo=.2;
  g.update(1.5);assert.ok(g.colorProgress>0&&g.colorProgress<.2);
  g.update(1.3);assert.equal(g.colorProgress,.2);
});
test('outside flight supports flaps and return to the feed',()=>{
  const g=make();g.bird.x=-3000;g.bird.y=-330;g.bird.velocity=0;
  const x=g.bird.x,y=g.bird.y;for(let i=0;i<60;i++)g.update(C.step);
  assert.ok(g.bird.x>x+80);assert.ok(g.bird.y>y);
  const before=g.bird.y;g.flap();for(let i=0;i<30;i++)g.update(C.step);
  assert.ok(g.bird.y<before);g.bird.y=-1;g.bird.velocity=300;g.update(C.step*20);
  assert.equal(g.phase,'filtered');assert.equal(g.bird.x,C.birdX);
});
test('data streams lift and accelerate the bird',()=>{
  const s=flightStreams(0,6300)[0],g=make();g.bird.x=s.x;g.bird.y=s.y;g.bird.velocity=0;
  g.update(C.step);assert.equal(g.inStream,true);assert.ok(g.bird.velocity<0);
  assert.ok(g.bird.x-s.x>C.outsideSpeed*C.step);
});
