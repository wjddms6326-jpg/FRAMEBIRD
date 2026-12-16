export const C = Object.freeze({width:960,height:540,viewW:1200,viewH:760,frameX:120,frameY:110,birdScale:1.65,birdX:244,birdW:62,birdH:48,ground:512,gravity:1120,flap:-355,maxFall:590,speed:184,outsideSpeed:450,outsideGravity:420,scanSeconds:.55,scanSpeed:155,signalRadius:150,endingDuration:8.5,obstacleWidth:86,gap:184,spacing:306,firstX:860,step:1/120,restSeconds:3,ceilingRearm:90,zoom:.56,revealDuration:3.2,
  obstaclePatterns:Object.freeze([
    {width:100,top:154,bottom:358,spacing:330},
    {width:136,top:198,bottom:414,spacing:372},
    {width:76,top:114,bottom:334,spacing:350},
    {width:144,top:0,bottom:362,spacing:380},
    {width:94,top:0,bottom:306,spacing:390},
    {width:120,top:150,bottom:388,spacing:370},
    {width:80,top:202,bottom:422,spacing:330},
    {width:112,top:128,bottom:350,rest:true}
  ].map(Object.freeze))});
export const palette = Object.freeze({red:'#F04444',white:'#FFFFFF',light:'#F9DADA',dark:'#B92C35'});
export const styles = ['SOFT BLOCKS','SCROLL FEED','CANDY COLUMN'];
export const worldLevel=kind=>Math.max(0,['garden','loom','sorter','archive','observatory'].indexOf(kind));
