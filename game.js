const $=i=>document.getElementById(i),c=$('c'),g=c.getContext('2d');
let W,H,px,items=[],pops=[],score,lives,time,combo,spawn,running=false,last=0,keys={},shake=0,muted=false,ac,best=0,paused=false,music=true,magnet=0,shield=0,nextNote=0,step=0,lastTick=0;
const THEMES={raat:{n:'Night fair',bg:['#1d1240','#3a1f66'],dot:'rgba(255,246,224,.6)',text:'#fff6e0'},
din:{n:'Day',bg:['#57b8f0','#cdeeff'],dot:'#ffffff',text:'#14213d'},
holi:{n:'Holi',bg:['#ffe3f1','#d9f7ff'],dot:'',text:'#3b0d33'},
diwali:{n:'Diwali',bg:['#12060a','#5a1a1a'],dot:'rgba(255,190,80,.7)',text:'#ffe9b0'},
barf:{n:'Snow',bg:['#0f2a43','#4a7fa8'],dot:'#ffffff',text:'#ffffff'}};
const LEVELS={easy:{n:'Easy',v:.75,m:.18},normal:{n:'Normal',v:1,m:.26},hard:{n:'Hard',v:1.35,m:.34}};
const MODES={time:{n:'60 seconds'},endless:{n:'Endless'},daily:{n:'📅 Daily challenge'}};
const OPTS={theme:THEMES,level:LEVELS,mode:MODES},set={theme:'raat',level:'normal',mode:'time'};
const load=k=>{try{return localStorage.getItem(k)}catch(e){return null}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
for(const k in set){const v=load('lapak-'+k);if(v&&Object.hasOwn(OPTS[k],v))set[k]=v}
muted=load('lapak-muted')=='1';music=load('lapak-music')!='0';
const today=(d=new Date())=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const GOALS=[{t:'Catch 5 jalebis',k:'j',n:5},{t:'Catch 35 laddoos',k:'l',n:35},{t:'Score 100',k:'score',n:100},{t:'Score 40 without losing a heart',k:'safe',n:40},{t:'Reach level 4',k:'stage',n:4}];
const goalNow=()=>GOALS[Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%GOALS.length];
const streakData=()=>{try{return JSON.parse(load('lapak-streak'))||{}}catch(e){return {}}};
function streak(){const x=streakData(),y=new Date();y.setDate(y.getDate()-1);return x.d==today()||x.d==today(y)?x.n:0}
let stage=1,got={},hurt=false,goal,day,slow=0,banner=0,dailyDone=false;
const need=n=>n<=5?[20,50,90,140,200][n-1]:200+(n-5)*70;
function showDaily(){const done=streakData().d==today();$('daily').textContent=set.mode=='daily'?'Daily challenge: '+goalNow().t+(done?' ✅':'')+' · Streak: '+streak()+' days':''}
function checkDaily(){if(set.mode!='daily'||dailyDone)return;const v=goal.k=='score'?score:goal.k=='stage'?stage:goal.k=='safe'?(hurt?0:score):got[goal.k]||0;
if(v>=goal.n){dailyDone=true;if(streakData().d!=day)save('lapak-streak',JSON.stringify({d:day,n:streak()+1}));pop(W/2,H/2,'Challenge done! ✅');beeps([784,988,1175,1568],.12,.25,'sine')}}
const bestKey=()=>set.mode=='daily'?'lapak-daily-'+today():set.level=='normal'&&set.mode=='time'?'lapak':'lapak-'+set.level+'-'+set.mode;
const showBest=()=>{best=+load(bestKey())||0;$('best').textContent=best?'Best score: '+best:'';showDaily()};
function size(){const d=devicePixelRatio||1,r=c.getBoundingClientRect(),o=W;W=r.width;H=r.height;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);px=o?px/o*W:W/2}
new ResizeObserver(()=>{size();draw()}).observe(c);
function beep(f,d=.1,type='triangle'){if(muted||!ac)return;const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(.15,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function beeps(a,gap=.08,d=.12,type){a.forEach((f,i)=>setTimeout(()=>beep(f,d,type),i*gap*1000))}
const TUNE=[262,330,392,440,392,330,294,330,262,392,440,523,440,392,330,294];
function tune(){if(!music||!ac)return;const t=ac.currentTime;if(t<nextNote)return;nextNote=t+.22;
const o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=TUNE[step++%TUNE.length];v.gain.setValueAtTime(.06,t);v.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.2)}
function hud(){$('s').textContent=score;$('l').textContent='❤️'.repeat(lives)+'🖤'.repeat(3-lives);$('t').textContent=set.mode!='endless'?Math.ceil(time):'∞';$('lv').textContent=stage}
function start(){try{ac=ac||new AudioContext();ac.resume()}catch(e){}
paused=false;magnet=shield=lastTick=slow=banner=0;stage=1;got={};hurt=false;dailyDone=false;goal=goalNow();day=today();showBest();$('pause').hidden=true;$('pz').disabled=false;beeps([392,523,659]);
items=[];pops=[];score=0;lives=3;time=set.mode!='endless'?60:0;combo=0;spawn=0;shake=0;keys={};$('menu').hidden=true;hud();running=true;last=performance.now();requestAnimationFrame(loop)}
function end(){running=false;$('pz').disabled=true;const rec=score>best;if(rec){best=score;save(bestKey(),best);beeps([523,659,784,1047],.12,.2)}else beeps([392,330,262],.18,.3)
$('title').textContent=rec?'New record! 🎉':lives?'Time up!':'Too spicy! 🥵';
$('msg').textContent='Your score: '+score+' · Level '+stage+(set.mode=='daily'?(dailyDone?' · Challenge done! ✅':' · Challenge not done yet'):'')+(score>=60?'. You are a sweet-shop master!':score>=30?'. Nice catching!':'. Try once more!');
$('go').textContent='Play again';showBest();$('menu').hidden=false}
function loop(now){if(!running||paused)return;const dt=Math.min((now-last)/1000,.05);last=now;update(dt);draw();if(running)requestAnimationFrame(loop)}
function update(dt){const timed=set.mode!='endless',L=LEVELS[set.mode=='daily'?'normal':set.level];
time=timed?Math.max(0,time-dt):time+dt;const hard=Math.min(2.4,1+(stage-1)*.15+Math.min(timed?Math.max(0,60-time):time,120)/90)*L.v;
slow=Math.max(0,slow-dt);banner=Math.max(0,banner-dt);const sl=slow?.55:1;
if(timed&&time<=10&&time>0&&Math.ceil(time)!=lastTick){lastTick=Math.ceil(time);beep(880,.05,'square')}
magnet=Math.max(0,magnet-dt);tune();
px+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*W*1.3*dt;px=Math.max(40,Math.min(W-40,px));
if((spawn-=dt*sl)<=0){const r=Math.random(),q=Math.random(),jc=set.mode=='daily'&&goal.k=='j'?.14:.07;
let k=r<L.m?'m':r<L.m+jc?'j':'l';
if(k=='l'){const z=Math.random();if(stage>=3&&z<.1)k='gulab';else if(stage>=2&&z<.25)k='barfi'}
if(stage>=4&&Math.random()<.06)k='bomb';
if(q<.02)k='magnet';else if(q<.04)k='shield';else if(q<.055&&lives<3)k='heart';else if(q<.075)k='chai';else if(q<.095&&set.mode=='time')k='clock';
items.push({x:W/2+(Math.random()-.5)*Math.min(W-48,760),y:-25,k,v:H*(.3+Math.random()*.15)*hard,a:0});spawn=.75/hard}
const py=H-42;
for(const o of items){const py0=o.y;o.y+=o.v*dt*sl;o.a+=dt*3;
 if(magnet&&['l','j','barfi','gulab'].includes(o.k))o.x+=(px-o.x)*Math.min(1,dt*3);
 if(py0<py&&o.y>=py-16&&Math.abs(o.x-px)<52){o.done=1;
  if(o.k=='m'||o.k=='bomb'){if(shield){shield=0;pop(o.x,py,'Shield saved you!');beeps([600,300],.07,.1,'square')}else{lives--;hurt=true;combo=0;shake=.3;if(o.k=='bomb'){score=Math.max(0,score-10);beep(60,.5,'square')}pop(o.x,py,o.k=='bomb'?'Boom! -10':'Ouch! 🌶️');beep(110,.3,'sawtooth');beeps([220,160],.1,.15,'square');try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}}
  else if(o.k=='chai'){slow=5;pop(o.x,py,'Tea break! ☕');beeps([440,370,330],.12,.2,'sine')}
  else if(o.k=='clock'){time+=5;pop(o.x,py,'+5 seconds');beeps([1200,900,1200],.07,.08,'square')}
  else if(o.k=='magnet'){magnet=6;pop(o.x,py,'Magnet! 🧲');beeps([300,450,600,900],.05)}
  else if(o.k=='shield'){shield=1;pop(o.x,py,'Shield! 🛡️');beeps([523,784],.1,.2,'sine')}
  else if(o.k=='heart'){lives=Math.min(3,lives+1);pop(o.x,py,'+1 ❤️');beeps([659,880,1175],.09,.15,'sine')}
  else{combo++;const m=Math.min(3,1+Math.floor(combo/5)),p=({j:5,barfi:2,gulab:3}[o.k]||1)*m;score+=p;got[o.k]=(got[o.k]||0)+1;pop(o.x,py,'+'+p+(m>1?' x'+m:''));if(o.k=='j')beeps([784,988,1319],.06);else beep(440+Math.min(combo,15)*30);if(combo==5||combo==10)setTimeout(()=>beeps([1047,1319,1568],.07),150)}}
 else if(o.y>H+30){o.done=1;if(['l','j','barfi','gulab'].includes(o.k)){if(combo>=5)beep(180,.12,'sine');combo=0}}}
items=items.filter(o=>!o.done);
if(score>=need(stage)){stage++;banner=1.8;if(set.mode=='time')time+=8;beeps([523,784,1047,1319],.09,.18)}
checkDaily();
for(const p of pops){p.y-=50*dt;p.t-=dt}pops=pops.filter(p=>p.t>0);shake=Math.max(0,shake-dt);hud();
if(lives<=0||(timed&&time<=0))end()}
function pop(x,y,s){pops.push({x:Math.max(40,Math.min(W-40,x)),y:y-20,s,t:.8})}
function circ(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function draw(){if(!W)return;g.save();const T=THEMES[set.theme],gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,T.bg[0]);gr.addColorStop(1,T.bg[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);if(shake)g.translate(Math.random()*8-4,Math.random()*8-4);
const now=performance.now()/1000,th=set.theme;
if(th=='din'){circ(W-55,90,30,'#ffd23f');for(const [x,y] of [[.15,.25],[.6,.42],[.35,.6]])for(let i=0;i<3;i++)circ(W*x+i*22,H*y-(i==1?10:0),18,'rgba(255,255,255,.85)');g.fillStyle='#5cb85c';g.beginPath();g.ellipse(W*.25,H+20,W*.6,70,0,0,7);g.ellipse(W*.85,H+20,W*.5,95,0,0,7);g.fill()}
else if(th=='holi'){for(let i=0;i<14;i++)circ((i*131)%W,(i*89)%H,22+i%4*10,['rgba(255,60,150,.22)','rgba(255,190,0,.25)','rgba(0,180,120,.2)','rgba(90,80,255,.18)'][i%4])}
else if(th=='barf'){for(let i=0;i<60;i++)circ((i*97+Math.sin(now+i)*12)%W,(i*53+now*(20+i%5*8))%H,1+i%3,T.dot)}
else for(let i=0;i<30;i++)circ((i*97)%W,(i*53)%(H*.7),1.3,T.dot);
if(th=='diwali')for(let x=24;x<W;x+=48){g.fillStyle='#b5562b';g.beginPath();g.ellipse(x,H-6,14,8,0,0,Math.PI);g.fill();circ(x,H-12,4+Math.sin(now*9+x),'#ffb319')}
g.strokeStyle='#8a6fc0';g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(W/2,60,W,8);g.stroke();
for(let i=1;i<10;i++){const t=i/10;circ(W*t,8+104*t*(1-t)+7,5,['#ffc53d','#ff4f8b','#4fe0c0'][i%3])}
for(const o of items){g.save();g.translate(o.x,o.y);
 if(o.k=='l'){circ(0,0,18,'#f79a1f');for(let i=0;i<12;i++)circ(Math.cos(i*2.4)*(i+2),Math.sin(i*2.4)*(i+2),2.5,i%4?'#ffc04a':'#d97508');circ(0,-6,3,'#7cc04b')}
 else if(o.k=='j'){g.rotate(o.a);g.strokeStyle='#ffd21f';g.lineWidth=6;g.lineCap='round';g.shadowColor='#ffd21f';g.shadowBlur=14;g.beginPath();for(let a=0;a<15;a+=.3){const r=a*1.4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}
 else if(o.k=='barfi'){g.rotate(Math.PI/4);g.fillStyle='#f4e3c1';g.fillRect(-14,-14,28,28);g.fillStyle='#c9d3df';g.fillRect(-10,-10,20,20);g.fillStyle='#6aa84f';g.fillRect(-3,-3,6,6)}
 else if(o.k=='gulab'){circ(0,0,17,'#7a2e0e');circ(-5,-6,5,'#c0622f')}
 else if(o.k!='m'){circ(0,0,20,'#ffffff');g.font='24px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText({magnet:'🧲',shield:'🛡️',heart:'❤️',chai:'☕',clock:'⏰',bomb:'💣'}[o.k],0,2)}
 else{g.rotate(Math.sin(o.a)*.3);g.fillStyle='#ee2b2b';g.beginPath();g.moveTo(-8,-14);g.bezierCurveTo(18,-18,14,12,-10,24);g.bezierCurveTo(2,6,-14,-4,-8,-14);g.fill();g.strokeStyle='#4caf50';g.lineWidth=5;g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(0,-24,9,-25);g.stroke()}
 g.restore()}
const y=H-34;g.fillStyle='#b9c2d8';g.beginPath();g.ellipse(px,y+6,48,16,0,0,Math.PI);g.fill();g.fillStyle='#eef2ff';g.beginPath();g.ellipse(px,y+6,48,9,0,0,7);g.fill();g.fillStyle='#ffc53d';g.fillRect(px-48,y+4,96,3);
if(shield){g.strokeStyle='#2bd4ff';g.lineWidth=4;g.beginPath();g.arc(px,y+8,56,Math.PI,0);g.stroke()}
g.fillStyle=T.text;g.textAlign='center';g.font="800 18px 'Baloo 2',sans-serif";if(magnet)g.fillText('🧲 '+Math.ceil(magnet)+'s',W/2,78);if(slow)g.fillText('☕ '+Math.ceil(slow)+'s',W/2,100);
if(banner){g.font="800 34px 'Baloo 2',sans-serif";g.fillText('Level '+stage+'!',W/2,H*.3)}
if(set.mode=='daily'&&running){g.font="800 15px 'Baloo 2',sans-serif";g.fillText(dailyDone?'Challenge done ✅':goal.t+(goal.k=='j'||goal.k=='l'?' ('+(got[goal.k]||0)+'/'+goal.n+')':''),W/2,H*.18)}g.font="800 22px 'Baloo 2',sans-serif";for(const p of pops)g.fillText(p.s,p.x,p.y);
g.restore()}
const move=e=>{if(running&&!paused){e.preventDefault();px=Math.max(40,Math.min(W-40,e.clientX-c.getBoundingClientRect().left))}};
c.addEventListener('pointerdown',move);c.addEventListener('pointermove',move);
addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){keys[e.key]=1;e.preventDefault()}});
addEventListener('keyup',e=>keys[e.key]=0);
function pause(on){if(!running||paused==on)return;paused=on;keys={};$('pause').hidden=!on;$('pz').textContent=on?'▶':'⏸';
if(on){beeps([500,350])}else{beeps([350,500]);last=performance.now();requestAnimationFrame(loop)}draw()}
function home(){running=paused=false;$('pause').hidden=true;$('pz').disabled=true;$('pz').textContent='⏸';items=[];pops=[];magnet=shield=slow=banner=0;stage=1;hud0();$('title').textContent='Laddoo Lapak';$('msg').innerHTML=intro;$('go').textContent='Play';$('menu').hidden=false;showBest();draw()}
const intro=$('msg').innerHTML;
$('pz').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);$('home').onclick=home;
$('again').onclick=()=>{running=false;$('pz').textContent='⏸';requestAnimationFrame(start)};
addEventListener('keydown',e=>{if(e.key=='p'||e.key=='P'||e.key=='Escape')pause(!paused)});
document.addEventListener('visibilitychange',()=>{keys={};if(document.hidden)pause(true)});
function paintOpts(){for(const row of document.querySelectorAll('[data-opt]')){const k=row.dataset.opt;for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.v==set[k])}}
for(const row of document.querySelectorAll('[data-opt]')){const k=row.dataset.opt;for(const v in OPTS[k]){const b=document.createElement('button');b.textContent=OPTS[k][v].n;b.dataset.v=v;
b.onclick=()=>{set[k]=v;save('lapak-'+k,v);paintOpts();if(k!='theme'){showBest()}beep(660,.06);if(!running)hud0();draw()};row.append(b)}}
function hud0(){$('t').textContent=set.mode!='endless'?60:'∞';$('lv').textContent=1}
function sync(){$('mute').textContent=muted?'🔇':'🔊';$('mus').textContent=music?'🎵':'🚫';$('mus').setAttribute('aria-pressed',music)}
paintOpts();hud0();showBest();sync();
$('go').onclick=start;
$('mute').onclick=()=>{muted=!muted;save('lapak-muted',muted?1:0);sync()};
$('mus').onclick=()=>{music=!music;save('lapak-music',music?1:0);sync()};
