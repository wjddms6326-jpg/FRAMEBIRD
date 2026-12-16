import test from 'node:test';
import assert from 'node:assert/strict';
import {Renderer} from '../src/renderer.js';
import {Game} from '../src/game.js';
import {sites} from '../src/world.js';
import {C} from '../src/config.js';
test('all scene render paths execute with canvas drawing methods',()=>{
  const gradient={addColorStop(){}};
  const ctx=new Proxy({}, {get(target,key){
    if(key in target)return target[key];
    if(key==='createLinearGradient'||key==='createRadialGradient')return ()=>gradient;
    return ()=>{};
  }});
  const renderer=new Renderer({getContext:()=>ctx}),g=new Game({play(){}});
  g.flap();
  for(const phase of ['filtered','reveal','outside','puzzle','collecting','ending']){
    g.phase=phase;g.revealTime=1;g.bird.y=-650;
    g.puzzleSite={...sites[0],id:0};g.puzzleTime=1;g.puzzleIndex=1;g.retryTime=0;
    g.collectionKind='garden';g.collectionTime=2;
    if(phase==='filtered')g.boundary.update({x:244,y:0,velocity:-100},C.step);
    assert.doesNotThrow(()=>renderer.draw(g,1),phase);
  }
});
