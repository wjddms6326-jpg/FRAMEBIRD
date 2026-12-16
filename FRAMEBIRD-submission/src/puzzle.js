import {C,worldLevel} from './config.js';
const patterns={
  garden:[65,-95,70],loom:[-90,105,-70],sorter:[110,0,-110],
  archive:[-110,-20,105],observatory:[85,-115,95]
};
export const entryX=site=>site.x-1000;
export function exitX(site){
  const last=puzzleGates(site,0)[2];return last.x+last.radius+110;
}
export function puzzleGates(site,time=0){
  const level=worldLevel(site.kind),spacing=500+level*85;
  return patterns[site.kind].map((offset,i)=>{
    const rate=1.35+i*.22+level*.12,angle=time*rate+i*2+site.id,amplitude=65+level*12;
    return {x:site.x-560+i*spacing,y:site.y+offset*(1+level*.12)+Math.sin(angle)*amplitude,
      vy:Math.cos(angle)*amplitude*rate,radius:112-i*8-level*3,
      required:3+level+(i===2?1:0),seed:site.id*3+i};
  });
}
export function enteringPuzzle(site,x,previousX,y){
  const entry=entryX(site);
  return Math.abs(y-site.y)<280&&((previousX<entry&&x>=entry)||
    (previousX>entry&&x<=entry));
}
export function inChargeZone(bird,gate){
  return Math.hypot(bird.x-gate.x,bird.y-gate.y)<=gate.radius-C.birdH/2;
}
