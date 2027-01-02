// Geraeusche aus einer eigenen Tondatei, Hintergrundmusik aus musik.mp3
import ZEIT from './klangzeiten.json';import DATEI from '../ton/klang.mp3';
export class Klang{constructor(ton,musik){this.ton=ton;this.musikAn=musik;this.l={};this.m=new Audio('musik.mp3');this.m.loop=true;this.m.preload='auto';this.m.volume=.42;}
  start(){if(!this.c){try{this.c=new (window.AudioContext||window.webkitAudioContext)();this.g=this.c.createGain();this.g.connect(this.c.destination);const b=atob(DATEI),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);this.c.decodeAudioData(u.buffer,x=>{this.b=x;},()=>{});}catch(e){}}
    if(this.c&&this.c.state==='suspended')this.c.resume().catch(()=>{});this.an=true;this.musik();}
  musik(){if(!this.an)return;if(this.musikAn()&&!document.hidden){if(this.m.paused)this.m.play().catch(()=>{});}else this.m.pause();}
  pause(){this.m.pause();if(this.c&&document.hidden)this.c.suspend().catch(()=>{});else if(this.an)this.start();}
  spiel(n,v=1,r=1,ms=40){if(!this.b||!this.ton()||document.hidden)return;const t=performance.now();if(t-(this.l[n]||0)<ms)return;this.l[n]=t;const s=this.c.createBufferSource(),g=this.c.createGain();s.buffer=this.b;s.playbackRate.value=r;g.gain.value=v;s.connect(g).connect(this.g);s.start(0,ZEIT[n][0],ZEIT[n][1]);}
  plopp(h=1){this.spiel('plopp',1,h);}
  geld(){const t=performance.now();this.k=t-(this.gt||0)>350?0:Math.min((this.k||0)+1,24);this.gt=t;this.spiel('geld',.8,[1,1.125,1.25,1.5,1.667][this.k%5]*(1+(this.k/5|0)*.06),48);}
  zahlen(p){this.spiel('zahlen',.8,.8+p*.8,60);}
  schraube(){this.spiel('ratsche',1,.94+Math.random()*.12);}
  glocke(){this.spiel('glocke');}fertig(){this.spiel('fertig');}fanfare(){this.spiel('fanfare');}
}
