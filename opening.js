'use strict';
(() => {
const $=id=>document.getElementById(id), html=document.documentElement;
const el=Object.fromEntries([...document.querySelectorAll('[id]')].map(n=>[n.id,n]));
const {stage,sun,ground,pot,face,squeeze,grip,touch,cue,halo,hint,scatter,chop,sky,moon,east,west,brand,chrome,replay,sound,readout,night}=el;
const poem='我有方寸心无人堪共说遣风吹却云言向天边月', spoken='我有方寸心，无人堪共说。遣风吹却云，言向天边月。';
const letters=Array.from(poem,ch=>{const l=document.createElement('span'); l.className='glyph';l.textContent=ch;scatter.append(l);return l});
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const u=(x,a,b)=>clamp((x-a)/(b-a)), ease=t=>t*t*(3-2*t), e=(x,a,b)=>ease(u(x,a,b));
const px=n=>n.toFixed(2)+'px', move=(x,y)=>'translate3d('+px(x)+','+px(y)+',0)';
const at=(el,x,y)=>{el.style.left=px(x);el.style.top=px(y)};
const cube=t=>1-(1-t)**3, cos=Math.cos,sin=Math.sin;
const ink=t=>'rgb('+[10,9,8].map((v,j)=>Math.round(mix(v,[253,237,203][j],t))).join(',')+')';
let W,H,D,CX,CY,letterSize,textSize,gapX,gapY,small,mouse={x:0,y:0},state='loading',start=0,last=0;
let readyAt=0,drag=null,delX=0,delY=0,angle=0,prePose,poke=0,blinkAt=0,lookX=0,lookY=0,raf=0,frames=[],lastScroll=0,target=0,position=0;
let audioContext,ringing=false;
function note(i,length=.32,volume=.028){
 if(!ringing||!audioContext)return;
 const a=audioContext,now=a.currentTime,f=[391.995,440,523.25,587.33,659.25,784,880,1046.5][i%8];
 for(const [ratio,gain] of [[1,1],[2.62,.13]]){
  const osc=a.createOscillator(),v=a.createGain();
  osc.type='sine';osc.frequency.value=f*ratio;v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(volume*gain,now+.007);v.gain.exponentialRampToValueAtTime(.00001,now+length);
  osc.connect(v).connect(a.destination);osc.start();osc.stop(now+length+.02)
 }
}
sound.onclick=()=>{
 if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();
 audioContext.resume();ringing=!ringing;sound.setAttribute('aria-pressed',String(ringing));
 sound.setAttribute('aria-label',sound.title=ringing?'关闭声音':'开启声音');note(3,.85)
};
// Calibrated to the original 1254-square artboard. The handle is the pivot.
const pivot=[956/1254,385/1254],spout=[529/1254,486/1254],center=[590/1254,637/1254];
function size(){
 W=stage.clientWidth;H=stage.clientHeight;small=W/H<.94;
 D=Math.min(H*(small?.61:.644),W*(small?.875:.53));CX=W*.5;CY=H*(small?.51:.514);
 sun.style.width=px(D*1.052);at(sun,CX+D*.002,CY-.08*D);
 ground.style.width=px(.92*D);ground.style.height=px(D*.113);at(ground,CX,CY+D*.455);
 pot.style.width=px(D);
 const gx=CX+(pivot[0]-center[0])*D,gy=CY+(pivot[1]-center[1])*D;
 at(halo,gx,gy);
 at(grip,gx,gy);grip.style.width=px(D*.22);grip.style.height=px(D*.23);
 cue.classList.toggle("narrow",W-gx<267);
 let arrow=cue.querySelector('svg'),[shaft,head]=arrow.children;
 arrow.setAttribute('viewBox',W-gx<267?'0 0 100 90':'0 0 105 60');
 shaft.setAttribute('d',W-gx<267?'M27 5 Q81 16 63 38 C52 52 36 25 57 27 Q93 29 67 84':'M100 5 Q80 50 54 32 C36 15 67 7 52 33 Q37 56 4 51');
 head.setAttribute('d',W-gx<267?'M63 72 66 85 79 79':'M15 42 3 51 16 59');
 let factor=clamp(W/1390,.78,1.13);
 if((W-gx)<267){factor=1;at(cue,gx-48,gy-90-D*.083);cue.style.transform='none'}
 else{at(cue,gx+D*.086,gy-60-D*.027);cue.style.transform='scale('+factor+')'}
 letterSize=Math.min(H*.125,W*.084);
 textSize=.7*Math.min(H*.118,W*.136);gapX=textSize*(small?1.42:1.52);gapY=textSize*1.22;
 for(let l of letters)l.style.fontSize=px(textSize);
 chop.style.width=chop.style.height=px(textSize*.38);at(chop,W/2-gapX*1.5,H*.5+gapY*2.82);
 const diameter=Math.min(W*1.12,H*1.13);
 moon.style.width=px(diameter);brand.style.width=px(Math.min(diameter*.86,W*.868));brand.style.margin='auto';brand.style.height='fit-content';
 brand.children[1].style.fontSize=px(clamp(diameter*.028,15,38));
 east.style.width=west.style.width=px(Math.max(.67*W,H*.68));
}
const toy=new Image(), ctx=face.getContext('2d'), eyelids=[[469,462],[620,466]];
toy.src='assets/toy.png';
let oldFace='';
function expression(now){
 const w=now-blinkAt;
 if(w>230)blinkAt=now+2400+(Math.sin(now)*.5+.5)*2100;
 const shut=still?0:Math.sin(Math.PI*clamp(w/205));
 const dx=still?0:Math.round(lookX*1.5)/1.5,dy=still?0:Math.round(lookY*1.5)/1.5;
 const key=[dx,dy,shut].join(':');if(oldFace===key)return;oldFace=key;
 ctx.clearRect(0,0,1254,1254);ctx.drawImage(toy,0,0);
 if(dx===0&&dy===0&&!shut)return;
 for(let [x,y] of eyelids){
   ctx.save();ctx.translate(x,y);ctx.rotate(.155);
   const fill=ctx.createLinearGradient(0,-43,0,43);fill.addColorStop(0,x<500?'#f5e4ce':'#f3e1ca');fill.addColorStop(1,x<500?'#fae8d1':'#f6e4ce');
   ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(0,0,28,44,0,0,7);ctx.fill();
   ctx.rotate(-.155);ctx.translate(dx,dy);ctx.scale(1,1-.9*shut);
   ctx.beginPath();ctx.ellipse(0,0,22.5,36.3,.154,0,7);ctx.clip();
   ctx.drawImage(toy,x-28,y-40,56,80,-28,-40,56,80);ctx.restore();
 }
}
function pose(x,y,d,a){
 const [hx,hy]=pivot;
 return [x+(hx-center[0])*d,y+(hy-center[1])*d,d,a];
}
function spoutOf([x,y,d,a]){
 const sx=(spout[0]-pivot[0])*d,sy=(spout[1]-pivot[1])*d;
 return [x+sx*cos(a)-sy*sin(a),y+sx*sin(a)+sy*cos(a)];
}
function place([x,y,d,a]){
 pot.style.transform=move(x,y)+' rotate('+a+'rad) scale('+(d/D)+') translate('+(-pivot[0]*100)+'%,'+(-pivot[1]*100)+'%)';
}
function pouring(t){
 const f=cube(u(t,0,.59)), swing=e(t,.54,1.95), exit=e(t,2.27,2.97);
 let d=Math.min(D*.80,H*.472,W*.57);
 const x=W*mix(small?.61:.715,.538,swing),y=H*.164+Math.sin(t*6)*H*.017;
 const end=[x+exit*W*.22,y-exit*H*.88,d,-1.40+.085*cos(9*t)+exit*.65];
 return end.map((v,i)=>mix(prePose[i],v,f))
}
function idle(now,dt){
 let age=now-readyAt, s=still?0:sin(age*.0021),alpha=still?1:1-Math.exp(-dt*.017);
 let aimX=drag?clamp(drag.dx,-D*.19,D*.1):0,aimY=drag?-D*.073+clamp(drag.dy,-D*.09,D*.08):0;
 delX=mix(delX,aimX,alpha);delY=mix(delY,aimY,alpha);
 angle=mix(angle,drag?-.09+aimX/D*1.2:0,alpha);
 lookX=mix(lookX,clamp((mouse.x-CX)/D*6,-6,6),alpha);lookY=mix(lookY,clamp((mouse.y-CY)/D*5,-4,4),alpha);
 expression(now);
 const pop=still?0:sin(Math.PI*clamp((poke-now)/760));
 prePose=pose(CX+delX,CY+delY-(s+1)*D*.002-pop*D*.016,D,angle+.004*s+pop*.062);
 place(prePose);ground.style.opacity=1+Math.min(0,delY/D)*4;
 cue.style.opacity=drag||pop?'0':String(still?1:e(age,320,820));
 cue.classList.toggle('remind',age>3500&&!still);
 const instruction=age>8900 && age%10000>5800?'点一下壶柄':'提起壶柄，向左倒';
 if(hint.textContent!==instruction)hint.textContent=instruction;
 halo.classList.toggle('wake',age>4300&&!drag&&!still);
 pot.classList.toggle('squash',now<poke&&!drag);
}
function begin(){
 if(state!=='idle')return;
 state='pour';start=performance.now();last=-1;
 drag=null;document.body.classList.remove('hold');
 pot.classList.remove('squash');pot.inert=true;cue.style.display='none';grip.hidden=true;halo.classList.remove('wake');
 note(1,.43);expression(start);if(still){finish();return}
 try{simulate()}catch(err){console.warn(err);finish()}wake()
}
// Calculate the twenty trajectories once at the current aspect ratio, then play back.
// The type is inset slightly inside a chamfered square so serif tips can interlock.
const hz=100, release=i=>.51+i*.078;
function simulate(){
 const {Engine,Bodies,Body,Composite}=Matter;
 const engine=Engine.create({positionIterations:9,velocityIterations:7,enableSleeping:true});
 const unit=1000/H,width=W*unit,sz=letterSize*unit;
 engine.gravity.y=4.25;
 const floor=Bodies.rectangle(width/2,1089,width+800,200,{isStatic:true,friction:.78});
 Composite.add(engine.world,[floor,...[-91,width+91].map(x=>Bodies.rectangle(x,480,200,1800,{isStatic:true}))]);
 frames=letters.map(()=>[]);const all=[];
 const velocity=[-15,-8,-21,-16,-7,-24,-19,-4,-12,-15,-7,-3,-14,-20,-7,-11,-20,-4,-13,-8];
 for(let j=0;j<=346;j++){
   const t=j/hz;
   const i=all.length;
   if(i<20&&t>=release(i)){
    const [x,y]=spoutOf(pouring(t)),s=sz*.992;
    const b=Bodies.rectangle(x*unit-5,y*unit+4,s,s,{angle:sin(37*i)*.5,restitution:.31,friction:.52,frictionAir:.006,chamfer:{radius:s*.22,quality:4}});
    b.collisionFilter.mask=0;
    Body.setVelocity(b,{x:velocity[i]*clamp(width/1860,.22,1.3),y:11+cos(i)*3});
    Body.setAngularVelocity(b,sin(47.7*i+1)*.144);
    Composite.add(engine.world,b);all.push(b)
   }
   for(let h=0;h<all.length;h++)if(t>release(h)+.135)all[h].collisionFilter.mask=0xffffffff;
   Engine.update(engine,1000/hz);
   all.forEach((b,i)=>frames[i][j]=[b.position.x/unit,b.position.y/unit,b.angle])
 }
 Composite.clear(engine.world,false);Engine.clear(engine)
}
function glyph(l,x,y,theta,scale){
 l.style.transform=move(x-textSize/2,y-textSize/2)+' rotate('+theta+'rad) scale('+scale+')';
}
function poemFrame(t){
 
 scatter.style.color=ink(e(t,2.94,3.32));night.style.opacity=e(t,2.57,3.72);
 letters.forEach((l,i)=>{
  let tx=W*.5+(1.5-Math.floor(i/5))*gapX,ty=H*.496+(i%5-2)*gapY;
  if(t>=5.02){l.style.visibility='visible';glyph(l,tx,ty,0,1);return}
  let j=clamp(t*hz,0,346),k=Math.floor(j), a=frames[i][k],b=frames[i][k+1]||a;
  if(!a){l.style.visibility='hidden';return}
  l.style.visibility='visible';
  let [x,y,r]=a.map((v,h)=>mix(v,b[h],j-k));r=Math.atan2(sin(r),cos(r));
  let phase=u(t,3.16+i*.045,4.14+i*.045),f=ease(phase);
  const since=t-release(i);
  let size=letterSize/textSize*e(since,0,.185);
  if(since<.19){
    const [sx,sy]=spoutOf(pouring(t)),fly=e(since,.01,.19);
    x=mix(sx-letterSize*1.05*sin(since*9),x,fly);
    y=mix(sy+letterSize*since*1.4,y,fly)
  }
  glyph(l,mix(x,tx,f),mix(y,ty,f)-Math.sin(Math.PI*phase)*H*.055,r*(1-f),mix(size,1,f))
 });
 chop.style.opacity=e(t,4.95,5.32);
 chrome.style.color=ink(e(t,2.84,3.3));
}
function play(t){
 if(t>=5.35){finish();return}
 place(pouring(t));pot.style.opacity=1-e(t,2.46,2.95);
 ground.style.opacity=1-e(t,0,.27);
 sun.style.opacity=1-e(t,.06,.73);
 sun.style.transform='translate(-50%,-50%) scale('+mix(1,1.55,e(t,0,.8))+')';
 poemFrame(t);
 if(t<2.4&&Math.floor((t-.51)/.16)!==Math.floor((last-.51)/.16)&&t>=.51)note([4,6,5,7,3,2,4,3,1,0,2,0][clamp(Math.floor((t-.51)/.16),0,11)],.36,.018);
 for(let i=0;i<4;i++){let edge=3.3+i*.26;if(t>=edge&&last<edge)note([0,2,3,5][i],1.48,.032)}
 last=t
}
function finish(){
 state='poem';intro.inert=quiz.inert=false;html.classList.remove('lock');last=performance.now();
 ground.style.opacity=sun.style.opacity=pot.style.opacity='0';pot.style.visibility='hidden';
 replay.hidden=false;poemFrame(6);frames=[];readout.textContent=spoken;
 lastScroll=0;position=target=0;window.scrollTo(0,0);paintScroll(0);
 restartScrollCue();
}
function paintScroll(progress){
 const t=Math.min(1,progress);
 const leave=e(progress,1.15,1.41);

 const fade=e(t,.01,.32),moonRise=e(t,.14,.83),split=e(t,.24,.95),show=e(t,.64,.97);
 scatter.style.opacity=1-fade;
 scatter.style.transform=move(0,-fade*H*.105);
 sky.style.opacity=e(t,.07,.28);
 const md=Math.min(W*1.12,H*1.13);
 const moonY=(H/2+md*.53)*(1-moonRise);
 moon.style.transform=move(0,moonY)+' translate(-50%,-50%) scale('+(mix(.39,1,moonRise)+leave*(Math.hypot(W,H)/md+.03-1))+')';
 const intro=1-e(t,.04,.32),amount=(small?83:67)*split+intro*35+45*leave;
 east.style.transform='translate(-'+amount+'%,'+mix(114,-30,split)+'%)';
 west.style.transform='translate('+amount+'%,'+mix(-102,24,split)+'%)';
 brand.style.opacity=show*(1-e(progress,1.15,1.46));
 chrome.style.color=ink(1-e(progress,1.26,1.39));brand.style.transform=move(0,(1-show)*H*.09)+' scale('+mix(.88,1,show)+')';
 if(t>.82&&lastScroll<=.82)note(2,2.05,.032);
 lastScroll=t;chromeTone()
}
function tick(now){
 raf=0;
 if(state==='idle'){if(now-last>=22){idle(now,Math.min(100,now-last));last=now}wake()}
 else if(state==='pour'){play((now-start)/1000);if(state==='pour')wake()}
 else if(state==='poem'){
  let gap=target-position;
  if(Math.abs(gap)<.00025||still)position=target;
  else {position+=gap*(1-Math.exp(-clamp(now-last,1,45)*.013));wake()}
  last=now; paintScroll(position)
 }
}
function wake(){if(!raf)raf=requestAnimationFrame(tick)}
function scroll(){if(state!=='poem')return;target=clamp(scrollY/(H*1.33),0,1.52);wake()}
function reset(){
 state='idle';readyAt=last=performance.now();position=target=delX=delY=angle=poke=0;
 html.classList.add('lock');window.scrollTo(0,0);readout.textContent='';
 night.style.opacity=chop.style.opacity=sky.style.opacity='0';
 pot.style.visibility='';pot.inert=false;grip.hidden=false;pot.style.opacity=ground.style.opacity=sun.style.opacity=scatter.style.opacity='1';
 scatter.style.transform='';sun.style.transform='translate(-50%,-50%)';chrome.style.color='';
 cue.style.display='';hint.textContent='提起壶柄，向左倒';
 for(let l of letters)l.style.visibility='hidden';
 replay.hidden=true;size();mouse={x:CX,y:CY};blinkAt=readyAt+1750;
 idle(last,16);wake();restartScrollCue()
}
function down(ev){
 if(state!=='idle'||drag||ev.button!==0)return;
 ev.preventDefault();ev.currentTarget.setPointerCapture(ev.pointerId);
 drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,dx:0,dy:0,onBody:ev.currentTarget===touch};
 document.body.classList.add('hold');poke=0
}
function up(ev){
 if(!drag||ev.pointerId!==drag.id)return;
 const d=drag;drag=null;document.body.classList.remove('hold');
 if(ev.type==='pointerup'&&Math.hypot(d.dx,d.dy)<10){
  if(!d.onBody)begin();else{
   if(d.y<CY-D*.03)blinkAt=performance.now();else poke=performance.now()+740;
   note(3,.23,.018)
  }
 }
}
for(let a of [grip,cue,touch]){
 a.addEventListener('pointerdown',down);a.addEventListener('pointerup',up);
 a.addEventListener('pointercancel',up);a.addEventListener('lostpointercapture',up)
}
grip.addEventListener('click',ev=>{if(ev.detail===0)begin()});
window.addEventListener('pointermove',ev=>{
 mouse.x=ev.clientX;mouse.y=ev.clientY;
 if(!drag||drag.id!==ev.pointerId)return;
 drag.dx=ev.clientX-drag.x;drag.dy=ev.clientY-drag.y;
 if(drag.dx<=-24||drag.dy< -37)begin()
},{passive:true});
window.addEventListener('keydown',ev=>{
 if(state==='idle'&&(ev.key==='Enter'||ev.key===' ')&&ev.target!==sound&&!ev.repeat){ev.preventDefault();begin()}
});
window.addEventListener('scroll',scroll,{passive:true});
window.addEventListener('resize',()=>{
 size();
 if(state==='poem'){poemFrame(6);scroll();paintScroll(position)}
 else if(state==='pour'){finish()}
});
replay.onclick=reset;
history.scrollRestoration='manual';html.classList.add('lock');

// Exhibition interactions
const intro = $('origin'), quiz=$('quiz'),zoom=$('zoom');
function compare(on) {
 $('specimen').classList.toggle('compare',on);
 $('relic').inert=on;
 $('original').setAttribute('aria-pressed',!on);
 $('toon').setAttribute('aria-pressed',on);
 $('true-copy').hidden=on;
 $('cartoon-copy').hidden=!on;
 note(on?5:2,.5,.018)
}
$('original').onclick=()=>compare(false);
$('toon').onclick=()=>compare(true);

// Each entry is tied to one exhibit. Never draw an answer for a wrong attempt.
const levels=JSON.parse($('questions').textContent);
const options=Array.from($('choices').children), names='一二三四五六';
const scene=$('pond'), ask=$('ask'), result=$('answer'), evidence=$('evidence'),
       photoButton=$('secondRelic'), chapter=$('progress'), title=ask.querySelector('h3'),
       response=$('response'), source=evidence.querySelector('a'), illustration=quiz.querySelector('.illustration');
let current=0, shown=false, shake, solved=0;
function asset(path){return window.embeddedImages?.[path]||path}
function zoomIn(second){
 const item=levels[second?current:5];
 const label='唐 · '+item.name;
 $('actual').src=second?asset(item.photo):asset('assets/reference.jpg');
 $('actual').alt=label;
 $('artname').textContent=label;
 $('inscribed').innerHTML=item.inscription.replace('。','。<br>');
 $('exhibit').href=item.url;
 $('details').textContent=item.provenance+'　'+item.dimensions.replaceAll('、','　');
 zoom.showModal();restartScrollCue()
}
$('exit').onclick=()=>zoom.close();
$('relic').onclick=()=>zoomIn(false);
photoButton.onclick=()=>zoomIn(true);
zoom.addEventListener('click',ev=>{if(ev.target===zoom)zoom.close()});
function changeView(show){
 shown=show;
 quiz.classList.toggle('answered',show);
 result.hidden=evidence.hidden=!show;ask.hidden=scene.hidden=show;restartScrollCue()
}
function register(index,focus=true){
 const item=levels[index];current=index;
 if(shake)shake.cancel();
 quiz.dataset.question=String(index+1);
 chapter.innerHTML='<b>第'+names[index]+'题</b><i></i>0'+(index+1)+' <em>/ 06</em>';
 title.innerHTML=item.prompt.replace('|','<br>');
 options.forEach((b,i)=>{
    b.classList.remove('miss');b.disabled=false;
    b.removeAttribute('aria-label');
    b.innerHTML='<span>'+b.dataset.choice+'</span>'+item.choices[i];
 });
 $('feedback').textContent='';
 scene.src=asset(item.image);scene.alt=item.alt;
 changeView(false);
 quiz.classList.add('resting');
 if(focus){
    if(quiz.offsetHeight<=innerHeight+2)window.scrollTo(0,quiz.offsetTop);
    title.focus({preventScroll:true});
    if(!still)scene.animate([{opacity:.1,transform:'translate(2%,1.2%)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
 }
}
function wrong(index){
 const b=options[index];
 b.classList.add('miss');
 b.disabled=true;
 b.setAttribute('aria-label',b.textContent+'，选错了');
 $('feedback').textContent='选项'+b.dataset.choice+'不对，再试试。';
 if(!still){
  shake?.cancel();
  shake=scene.animate([0,-3,2.5,-1.5,1,0].map(x=>({transform:'rotate('+x+'deg)'})),{duration:460,easing:'ease-in-out'});
 }
 if(b.matches(':focus-visible')||document.activeElement===document.body){
   const other=[...options.slice(index+1),...options.slice(0,index)].find(btn=>!btn.disabled);
   if(other&&keyboard)other.focus({preventScroll:true});
 }
 note(0,.25,.018)
}
quiz.addEventListener('pointermove',()=>quiz.classList.remove('resting'),{passive:true});
let keyboard=false;
function pick(index){
 if(shown||options[index].disabled)return;
 const item=levels[current];
 if(index!==item.correct){wrong(index);return}
 solved=Math.max(solved,current+1);$("lastActs").hidden=false;
 $('feedback').textContent='';
 response.innerHTML='<strong>'+options[index].dataset.choice+'</strong>'+item.success;
 result.querySelector('.verse').innerHTML=item.inscription.replace(item.key,'<mark>'+item.key+'</mark>').replace('。','。<br>');
 result.querySelector('.fact').innerHTML=item.explain.replace('|','<br>');
 const label='唐 · '+item.name;
 photoButton.setAttribute('aria-label','放大'+item.name);
 const svg=photoButton.querySelector('svg'), img=svg.querySelector('image');
 svg.setAttribute('viewBox',item.viewBox);
 svg.setAttribute('aria-label',item.collection+'，'+item.name+'正面');
 svg.querySelector('path').setAttribute('d',item.path);
 img.setAttribute('width',item.width);img.setAttribute('height',item.height);
 img.setAttribute('href',asset(item.photo));
 evidence.querySelector('figcaption b').textContent=label;
 source.href=item.url;
 source.setAttribute('aria-label','查看'+item.name+'的馆方展签');
 $('sticker').hidden=current===0;
 $('sticker').src=asset(item.image);
 evidence.querySelector('.mini-pot').hidden=current!==0;
 const end=current===levels.length-1;
 $('forward').innerHTML=end?'再玩一轮 <span>↻</span>':'下一题 <span>→</span>';
 $('feedback').textContent=end?'答对了，六题全部完成。':'答对了。';

 changeView(true);
 if(quiz.offsetHeight<=innerHeight+2)window.scrollTo(0,quiz.offsetTop);
 response.focus({preventScroll:true});
 note([5,4,6,5,3,7][current],end?1.5:.65)
}
options.forEach((b,i)=>b.onclick=ev=>{keyboard=ev.detail===0;pick(i)});
$('again').onclick=()=>register(current);
$('forward').onclick=()=>{
 if(!shown||current>=solved)return;
 if(current===levels.length-1){solved=0;register(0)}
 else register(current+1)
};


// Local verses stay available without a server.
const presets=[{"input":"没想你。","lines":["昨夜灯前坐","无端写君名"]},{"input":"就路过。","lines":["本来归路近","偏过你门前"]},{"input":"不用送了。","lines":["劝君留此步","我却屡回头"]},{"input":"我没生气。","lines":["低眉言未恼","手里折花枝"]},{"input":"没想家。","lines":["客中尝百味","犹记灶前香"]},{"input":"没事，睡吧。","lines":["话到唇边住","推窗说与月"]}], buttons=[...$('phrases').children];
const preview=$('preview'), input=$('input'), model=document.querySelector('.cartoon img'), logo=brand.querySelector('img');
const offlineRules=[
 [/想家|爸|妈|家乡|过年|故乡/,'客中尝百味','犹记灶前香'],
 [/累|忙|上班|下班|作业|考试|卷|工作|加班/,'灯下书犹半','窗前月已斜'],
 [/气|烦|讨厌|吵架/,'低眉言未恼','手里折花枝'],
 [/晚安|睡|梦/,'愿卿今夜梦','一路有花开'],
 [/对不起|道歉|原谅|后悔/,'昨夜言犹重','今朝折柳来'],
 [/谢|感激|幸好/,'微雨来时路','多君半把伞'],
 [/开心|好高兴|快乐|好消息|幸福/,'欲把春风寄','分君一半晴'],
 [/再见|送|离别|毕业|舍不得/,'劝君留此步','我却屡回头'],
 [/想|爱|喜欢|念|恋/,'昨夜灯前坐','无端写君名'],
 [/伤心|难过|哭|孤独|孤单/,'一人灯下坐','月也倚窗来'],
 [/饿|吃|饭|菜/,'嘴上言无意','筷尖先到盘'],
 [/钱|穷|工资/,'囊中余几许','且向月赊春']
];
let lines,revision=0,online=false;
const validPair=a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='string'&&/^\p{Script=Han}{5}$/u.test(x));
function printVerse(a){
 if(!validPair(a))return;
 lines=a;preview.setAttribute('aria-label',a.join('，')+'。');
 const g=preview.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,724,724);
 g.drawImage(model,0,0,724,724,0,0,724,724);
 // Use a blank section of the original belly to cover the three dots.
 g.drawImage(model,284,409,197,63,284,486,197,63);
 g.textAlign='center';g.textBaseline='middle';
 g.font='46px HuInk,"Kaiti SC",STKaiti,KaiTi,serif';
 // A thin light lower edge and deep upper edge suggest lacquer in a cut stroke.
 const ink=g.createLinearGradient(0,-22,0,22);
 ink.addColorStop(0,'#8f1d11');ink.addColorStop(.46,'#b02b17');ink.addColorStop(1,'#9e2114');
 a.forEach((s,j)=>[...s].forEach((ch,k)=>{
   g.save();
   g.translate(419-74*j+[0,1,0,-1,0][k],396+46*k);
   g.rotate([-.016,.012,-.01,.019,0][(k+2*j)%5]);
   g.fillStyle='#fff7dc';g.fillText(ch,0,.95);
   g.fillStyle='#771d15';g.fillText(ch,0,-.55);
   g.fillStyle=ink;g.fillText(ch,0,0);
   g.restore();
 }));
 if(!still)preview.animate([{transform:'translateY(5px) rotate(-3deg)'},{transform:'rotate(2deg)'},{transform:'none'}],{duration:380});
}
function cancelRequest(){revision++;$('send').disabled=false;$('send').textContent='题在壶上 ↗';$('info').textContent=''}
function selectVerse(i){
 cancelRequest();input.value='';$('count').textContent='0 / 60';
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));printVerse(presets[i].lines);
}
buttons.forEach((b,i)=>b.onclick=()=>{selectVerse(i);note(i+1)});
input.oninput=()=>{cancelRequest();$('count').textContent=input.value.length+' / 60';buttons.forEach(b=>b.setAttribute('aria-pressed','false'))};
if(/^https?:/.test(location.protocol) && !location.hostname.endsWith('.github.io'))fetch('api/verse').then(r=>r.ok?r.json():{}).then(d=>{online=!!d.enabled;if(online)$('input').placeholder='写一句话，交给 AI 题成两句诗…'}).catch(()=>{});
$('write').onsubmit=async ev=>{
 ev.preventDefault();const value=input.value.trim();
 if(!value){input.focus();return}
 cancelRequest();const id=revision;
 if(online){
  $('send').disabled=true;$('send').textContent='想一想…';
  try{
   const res=await fetch('api/verse',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:value}),signal:AbortSignal.timeout(12000)});
   if(!res.ok)throw Error();
   const data=await res.json();if(id!==revision)return;
   if(!validPair(data.lines))throw Error();
   cancelRequest();printVerse(data.lines);return;
  }catch{if(id!==revision)return;cancelRequest()}
 }
 const exact=presets.find(p=>p.input.replace('。','')===value.replace('。',''));
 const found=offlineRules.find(entry=>entry[0].test(value));
 if(exact||found){
   printVerse(exact?.lines||found.slice(1));$('info').textContent='从本地诗库选了一首。'
 }else{
   const chunks=value.split(/[\s，。,.！!？?]+/).filter(Boolean);
   const pair=chunks.length===1?[...value].length===10?[value.slice(0,5),value.slice(5)]:null:chunks;
   if(validPair(pair))printVerse(pair);
   else $('info').textContent='这句暂时没配到诗。试试上面的句子，或自写两句五言。'
 }
};
$('save').onclick=()=>{
 const card=document.createElement('canvas');card.width=1080;card.height=1440;
 const g=card.getContext('2d');g.fillStyle='#fdab8d';g.fillRect(0,0,1080,1440);
 g.fillStyle='#f4431d';g.beginPath();g.arc(540,614,470,0,Math.PI*2);g.fill();
 g.drawImage(preview,65,142,950,950);g.drawImage(logo,298,1146,484,186);
 const a=document.createElement('a');a.download='壶不说·'+lines[0]+'.png';a.href=card.toDataURL('image/png');a.click()
};
// Draw only the final pose on a clean belly. Keep the opening artwork intact.
function drawLastBody(){
 const g=$('lastBody').getContext('2d');
 g.drawImage(toy,0,0);
 g.save();
 g.beginPath();
 for(const x of [480,549,618]){g.moveTo(x+19,881);g.arc(x,881,19,0,Math.PI*2)}
 g.clip();
 // Average adjacent patches to preserve the curvature and shading.
 g.drawImage(toy,450,820,200,48,450,856,200,48);
 g.globalAlpha=.5;
 g.drawImage(toy,450,892,200,48,450,856,200,48);
 g.restore();
}
const goodbye=$('goodbye'),lastGrip=$('lastGrip');
let timers=[],spoke=false;
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function endScene(){
 clearTimers();spoke=false;goodbye.classList.remove('ready','said','shy');
 $('line').textContent='等一下。';
 restartScrollCue();
 timers.push(setTimeout(()=>{goodbye.classList.add('ready');$('line').textContent='我还有一句话……'},1250),
 setTimeout(()=>goodbye.classList.add('shy'),4900))
}
function thanks(){
 if(spoke)return;
 spoke=true;clearTimers();goodbye.classList.remove('ready','shy');goodbye.classList.add('said');
 $('line').innerHTML=[...'谢谢你听我说'].map((ch,i)=>'<span style="--n:'+i+'">'+ch+'</span>').join('');
 note(5,1.3);restartScrollCue()
}
new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!spoke)endScene()},{threshold:.54}).observe(goodbye);
lastGrip.onclick=thanks;
let grab;
lastGrip.onpointerdown=e=>{grab=e.clientX;lastGrip.setPointerCapture(e.pointerId)};
lastGrip.onpointermove=e=>{if(e.buttons&&grab!==undefined&&grab-e.clientX>18)thanks()};
lastGrip.onlostpointercapture=()=>grab=undefined;
$('once').onclick=endScene;$('againAll').onclick=()=>{replay.click();grip.focus({preventScroll:true})};
const chromeTone=()=>{if(!$('lastActs').hidden&&scrollY>=intro.offsetTop-10){let r=goodbye.getBoundingClientRect();const y=chrome.getBoundingClientRect().bottom-20;chrome.style.color=ink(r.top<=y&&document.querySelector('footer').getBoundingClientRect().top>y?1:0)}};
window.addEventListener('scroll',chromeTone,{passive:true});

document.querySelectorAll('[data-about]').forEach(link=>link.addEventListener('click',()=>{
 if(location.protocol==='file:')return;
 history.replaceState({visit:{y:scrollY,current,solved,shown,spoke}},'');
}));
function restore(){
 const visit=history.state?.visit;
 if(!visit)return;
 history.replaceState(null,'');
 cue.style.display='none';halo.classList.remove('wake');grip.hidden=true;pot.inert=true;finish();
 $('lastActs').hidden=false;solved=visit.solved;
 register(visit.current,false);if(visit.shown)pick(levels[visit.current].correct);
 if(visit.spoke){spoke=true;goodbye.classList.add('said');$('line').textContent='谢谢你听我说'}
 window.scrollTo(0,visit.y);scroll();position=target;paintScroll(position)
}
window.addEventListener('pageshow',ev=>{if(ev.persisted)history.replaceState(null,'')});

function clearExhibit(){
 clearTimers();spoke=false;goodbye.classList.remove("said","ready","shy");$("lastActs").hidden=true;
 intro.inert=quiz.inert=true;
 solved=0;register(0,false);
 if($('specimen').classList.contains('compare'))compare(false);
 if(zoom.open)zoom.close()
}
replay.onclick=()=>{clearExhibit();if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);reset()};
function boot(){
 clearExhibit();reset();
 const key=location.hash.slice(1);
 if(['brand','origin','quiz'].includes(key)){
   cue.style.display='none';halo.classList.remove('wake');grip.hidden=true;pot.inert=true;finish();
   const offset=key==='brand'?H*1.45:key==='origin'?intro.offsetTop:quiz.offsetTop;
   window.scrollTo(0,offset);scroll();position=target;paintScroll(position);
 }
}

// Offer a way forward only on screens where scrolling can continue the story.
const scrollCue = $('scrollCue');
const translateSection = $('translate');
const aboutEntry = document.querySelector('.aboutEntry');
let cueTimer, cueScreen, missedClicks = 0, lastMiss = 0;

function nextScrollStop() {
 if (state !== 'poem' || zoom.open || document.hidden || document.querySelector('iframe')) return;
 const y = window.scrollY;
 const midpoint = y + innerHeight / 2;
 if (y <= H * .06) return {id:'poem', top:H * 1.32, dark:true};
 if (y >= H * 1.21 && midpoint < intro.offsetTop) return {id:'brand', top:intro.offsetTop};
 if (midpoint >= intro.offsetTop && midpoint < quiz.offsetTop) return {id:'origin', top:quiz.offsetTop};
 if ($('lastActs').hidden || midpoint < quiz.offsetTop) return;
 if (midpoint < translateSection.offsetTop) {
  if (shown) return {id:'answer', top:translateSection.offsetTop};
  return;
 }
 if (midpoint < goodbye.offsetTop) return {id:'translate', top:goodbye.offsetTop};
 if (spoke && midpoint < aboutEntry.offsetTop) return {id:'goodbye', top:aboutEntry.offsetTop, dark:true};
}

function revealScrollCue(id) {
 const stop = nextScrollStop();
 if (stop?.id !== id) return;
 scrollCue.classList.toggle('cream', Boolean(stop.dark));
 scrollCue.inert = false;
 scrollCue.classList.add('visible');
}

function restartScrollCue() {
 clearTimeout(cueTimer);
 scrollCue.classList.remove('visible');
 scrollCue.inert = true;
 const id = nextScrollStop()?.id;
 if (id !== cueScreen) {
  cueScreen = id;
  missedClicks = 0;
 }
 if (id) cueTimer = setTimeout(() => revealScrollCue(id), 10000);
}

window.addEventListener('scroll', () => {
 missedClicks = 0;
 restartScrollCue();
}, {passive:true});
window.addEventListener('resize', restartScrollCue);
window.addEventListener('pageshow', restartScrollCue);
document.addEventListener('visibilitychange', restartScrollCue);
zoom.addEventListener('close', restartScrollCue);
document.addEventListener('click', event => {
 const stop = nextScrollStop();
 if (stop?.id !== cueScreen || !stop || event.detail === 0 ||
     event.target.closest('button, a, input, textarea, select, label, summary, dialog') ||
     window.getSelection()?.toString()) return;
 const now = performance.now();
 missedClicks = now - lastMiss <= 4500 ? missedClicks + 1 : 1;
 lastMiss = now;
 if (missedClicks >= 3) revealScrollCue(stop.id);
});
scrollCue.onclick = () => {
 const stop = nextScrollStop();
 if (!stop) return;
 missedClicks = 0;
 restartScrollCue();
 window.scrollTo({top:stop.top, behavior:still ? 'instant' : 'smooth'});
};

document.fonts.load('46px HuInk').then(()=>{if(lines)printVerse(lines)}).catch(()=>{});
Promise.all([toy.decode(),squeeze.decode(),model.decode(),logo.decode()]).then(()=>{drawLastBody();selectVerse(0);boot();restore()});
})();
