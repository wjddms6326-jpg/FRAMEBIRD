// Adapted from Patrick's collisionCheck and increaseScore in flappy_bird_js.
// Copyright (c) 2023 Patrick. MIT; see ../LICENSE and ../SOURCE.md.
import {C} from './config.js';
export function collisionCheck(bird, pipes) {
  const birdBox={x:bird.x-C.birdW/2,y:bird.y-C.birdH/2,width:C.birdW,height:C.birdH};
  if(birdBox.y+birdBox.height>=C.ground)return true;
  for(const p of pipes){
    const topPipeBox={x:p.x,y:0,width:p.width??C.obstacleWidth,height:p.top};
    const bottomPipeBox={x:p.x,y:p.bottom,width:p.width??C.obstacleWidth,height:C.ground-p.bottom};
    if(p.top>0 && birdBox.x+birdBox.width>topPipeBox.x && birdBox.x<topPipeBox.x+topPipeBox.width && birdBox.y<topPipeBox.height)return true;
    if(birdBox.x+birdBox.width>bottomPipeBox.x && birdBox.x<bottomPipeBox.x+bottomPipeBox.width && birdBox.y+birdBox.height>bottomPipeBox.y)return true;
  }
  return false;
}
export function increaseScore(bird,pipes){let added=0;for(const p of pipes){if(bird.x-C.birdW/2>p.x+(p.width??C.obstacleWidth) && !p.scored){added++;p.scored=true;}}return added;}
