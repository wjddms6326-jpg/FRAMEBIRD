// Original procedural score. Both arrangements share a clock for smooth transitions.
const beat=60/96, eighth=beat/2;
const roots=[48,45,41,43];
const chords=[[0,4,7,11],[0,3,7,10],[0,4,7,11],[0,4,7,10]];
const melody=[12,null,16,19,16,null,14,12, 9,null,12,16,19,16,12,null,
  12,16,19,null,23,19,16,14, 14,null,19,17,14,11,7,null];
const frequency=midi=>440*2**((midi-69)/12);
export class Sound {
  enabled=true;
  scene='silent';
  step=0;
  unlock(){
    try{
      if(!this.ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        this.ctx=new Audio();
        this.master=this.ctx.createGain();this.master.gain.value=this.enabled?.65:0;this.master.connect(this.ctx.destination);
        this.pixel=this.ctx.createGain();this.piano=this.ctx.createGain();
        this.pixel.gain.value=0;this.piano.gain.value=0;
        this.pixel.connect(this.master);this.piano.connect(this.master);
        this.next=this.ctx.currentTime+.06;
        this.timer=setInterval(()=>this.schedule(),80);
        this.mix();
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    }catch{}
  }
  setEnabled(value){this.enabled=value;if(this.ctx)this.master.gain.setTargetAtTime(value?.65:0,this.ctx.currentTime,.035);}
  setScene(scene){if(scene===this.scene)return;this.scene=scene;this.mix();}
  mix(){if(!this.ctx)return;const t=this.ctx.currentTime;
    this.pixel.gain.setTargetAtTime(this.scene==='pixel'?1:0,t,.35);
    this.piano.gain.setTargetAtTime(this.scene==='piano'?1:0,t,.7);
  }
  tone(bus,midi,t,d,type,volume,attack=.008,detune=0){
    const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type;o.frequency.value=frequency(midi);o.detune.value=detune;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02);
  }
  bell(midi,t,d,v){
    this.tone(this.piano,midi,t,d,'sine',v,.012);
    this.tone(this.piano,midi+12,t,d*.62,'sine',v*.25,.009);
    this.tone(this.piano,midi+19,t,d*.36,'sine',v*.09,.006);
  }
  schedule(){
    if(!this.ctx||this.ctx.state!=='running')return;
    const now=this.ctx.currentTime;
    if(this.next<now)this.next=now+.035;
    while(this.next<now+.22){
      const s=this.step%32,bar=Math.floor(s/8),beatIn=s%8,root=roots[bar],chord=chords[bar],t=this.next;
      if(this.scene!=='silent'){
        if(this.scene==='pixel'){
          this.tone(this.pixel,root+chord[[0,2,1,2,0,2,3,2][beatIn]]+12,t,eighth*.78,'square',.018);
          if(beatIn%2===0)this.tone(this.pixel,root-(beatIn===4?5:0),t,eighth*1.55,'triangle',.055);
          if(melody[s]!=null)this.tone(this.pixel,root+melody[s],t,eighth*1.35,'triangle',.042);
        }else if(this.scene==='piano'){
          this.bell(root+chord[[0,2,1,3,2,1,2,1][beatIn]]+12,t,.95,.024);
          if(beatIn===0||beatIn===4)this.bell(root-12,t,1.5,.045);
          if(melody[s]!=null)this.bell(root+melody[s]+12,t,1.35,.04);
        }
      }
      this.next+=eighth;this.step++;
    }
  }
  play(kind){
    if(!this.enabled||!this.ctx)return;
    const notes={flap:[640,920,.08],score:[880,1320,.16],hit:[210,110,.18],edge:[330,170,.16],open:[220,1760,1.8],discover:[520,1040,.6],finish:[440,1320,2.8]};
    if(!notes[kind])return;
    const [a,b,d]=notes[kind],t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=this.scene==='pixel'?'triangle':'sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
    g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d);
  }
}
