'use strict';
// Additive gameplay director: classic v0.1 remains available.
const hybridEnabled=()=>['hybrid','adventure'].includes($('gameMode').value);
const base={demo:demoBuffer,build,reset,update,draw,attack,magic,move,controls,end};
const RULES={split:.48,firstBoss:.22,waveEvery:7,moveSpeed:240,dashSpeed:780,dashTime:.22,dashCooldown:.9,range:245,damage:1,contactCooldown:.65,xpPerLevel:4,maxEnemies:70};
let arena,splitAt=Infinity,guardHeld=false,guardUntil=-99,guardReady=-99,jumpAt=-99,previousTime=0;
const keys=new Set();
function freshArena(){return {active:false,x:450,y:260,tx:450,ty:260,foes:[],shots:[],gems:[],xp:0,level:1,kills:0,beat:0,last:0,lastDamage:-99,dashUntil:-99,dashReady:-99,dx:0,dy:0,noticeUntil:0};}
arena=freshArena();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const xpGoal=()=>$('gameMode').value==='adventure'?6+Math.floor((arena.level-1)*1.5):RULES.xpPerLevel;
const inArena=()=>hybridEnabled()&&arena.active&&mode==='playing'&&($('gameMode').value!=='adventure'||chapter===2);
demoBuffer=function(){
 if(!hybridEnabled())return base.demo();
 const rate=22050,sections=$('gameMode').value==='adventure'?[{n:32,bpm:108},{n:40,bpm:132},{n:48,bpm:156},{n:40,bpm:120}]:[{n:16,bpm:108},{n:16,bpm:132},{n:24,bpm:156},{n:16,bpm:120}],beats=[];let time=1;
 for(const s of sections)for(let k=0;k<s.n;k++){beats.push({t:time,step:60/s.bpm,section:sections.indexOf(s)});time+=60/s.bpm;}
 const b=ctx().createBuffer(1,Math.ceil((time+1)*rate),rate),a=b.getChannelData(0);
 let seed=410;const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1};
 function mix(at,len,fn){let offset=Math.floor(at*rate);for(let j=0;j<len*rate&&offset+j<a.length;j++)a[offset+j]+=fn(j/rate);}
 const notes=[55,65.41,73.42,49];
 beats.forEach((p,i)=>{const f=notes[Math.floor(i/4)%4],energy=.62+p.section*.12;
 mix(p.t,Math.min(.36,p.step*.84),t=>energy*(.52*Math.sin(2*Math.PI*(48*t+2.4*(1-Math.exp(-30*t))))*Math.exp(-t*19)+(i%2?.20*noise()*Math.exp(-t*28):0)+.19*Math.sin(2*Math.PI*f*t)*Math.exp(-t*6)+.06*Math.sin(2*Math.PI*f*4*t)*Math.exp(-t*12)));
 if(p.section>=1)mix(p.t+p.step/2,.055,t=>noise()*.14*Math.exp(-t*68));
 if(p.section>=2&&i%4===0)mix(p.t+p.step*.75,.04,t=>noise()*.085*Math.exp(-t*90));
 });for(let i=0;i<a.length;i++)a[i]=clamp(a[i],-1,1);return b;
};
build=function(beats,d){
 const list=base.build(beats,d);if(!hybridEnabled())return list;
 const cut=beats.findIndex((b,i)=>i>=3&&b.t>=d*RULES.split&&i<beats.length-2);
 splitAt=cut<0?d*.60:beats[cut].t;
 let bossIndex=0;
 return list.map((e,i)=>{if(e.t>=splitAt)return {...e,kind:'arena',phase:'RHYTHM SURVIVAL'};
 const boss=e.t>=d*RULES.firstBoss;if(boss){bossIndex++;if(bossIndex%RULES.waveEvery===0)return {...e,kind:'dodge',wave:true,phase:'RHYTHM RUSH · JEFE'};return {...e,kind:i%5===3?'dodge':'boss',phase:'RHYTHM RUSH · JEFE'};}
 return {...e,phase:'RHYTHM RUSH'};});
};
reset=function(){base.reset();arena=freshArena();guardHeld=false;guardUntil=guardReady=jumpAt=-99;keys.clear();previousTime=0;};
controls=function(){base.controls();$('gameMode').disabled=mode==='playing'||analyzing;$('guard').disabled=$('dash').disabled=mode!=='playing'||!hybridEnabled();};
function guard(){if(mode==='playing'&&hybridEnabled()&&!arena.active){const t=clock();if(t<guardReady)return;guardUntil=t+.40;guardReady=t+.85;feedbackNow('AEGIS · BLOQUEO');}}
function dash(){if(mode!=='playing'||!hybridEnabled())return;let t=clock();
 if(!arena.active){if(t-jumpAt>.9){jumpAt=t;feedbackNow('ESQUIVE RÁPIDO');}return;}
 if(t<arena.dashReady)return;let dx=arena.tx-arena.x,dy=arena.ty-arena.y,d=Math.hypot(dx,dy);
 if(d<2){const f=arena.foes[0];dx=f?arena.x-f.x:1;dy=f?arena.y-f.y:0;d=Math.hypot(dx,dy)||1;}
 arena.dx=dx/d;arena.dy=dy/d;arena.dashUntil=t+RULES.dashTime;arena.dashReady=t+RULES.dashCooldown;feedbackNow('DASH');}
function enterArena(t){arena.active=true;arena.last=t;arena.noticeUntil=t+2.2;arena.x=LANES[lane];arena.tx=arena.x;arena.ty=arena.y;guardHeld=false;guardUntil=-99;keys.clear();feedbackNow('RHYTHM SURVIVAL');status('Arena libre · mové el mouse, clic para dash, ataques automáticos al ritmo.');}
function spawn(t,energy){if(arena.foes.length>=RULES.maxEnemies)return;const n=arena.beat,edge=n%4,position=45+((n*137)%350);let x=edge===0?20:edge===1?W-20:40+(n*173)%(W-80),y=edge<2?position:edge===2?20:H-25;let heavy=n%7===0;
 arena.foes.push({x,y,hp:heavy?3:1,speed:heavy?63:84+Math.min(55,arena.level*8),r:heavy?14:10,heavy});}
function earn(e){arena.kills++;arena.gems.push({x:e.x,y:e.y});score+=80;mana=Math.min(100,mana+8);}
function fire(t,manual=false){const targets=arena.foes.map(e=>({e,d:Math.hypot(e.x-arena.x,e.y-arena.y)})).filter(x=>x.d<=RULES.range+arena.level*14).sort((a,b)=>a.d-b.d).slice(0,1+Math.floor((arena.level-1)/2));
 for(const {e} of targets){e.hp-=RULES.damage+Math.floor((arena.level-1)/3);arena.shots.push({x1:arena.x,y1:arena.y,x2:e.x,y2:e.y,t});if(e.hp<=0)earn(e);}
 arena.foes=arena.foes.filter(e=>e.hp>0);if(targets.length){good++;combo++;score+=25;mana=Math.min(100,mana+3);}}
function arenaTick(t){const dt=clamp(t-arena.last,0,.065);arena.last=t;
 if(keys.has('arrowleft')||keys.has('a'))arena.tx=arena.x-100;if(keys.has('arrowright')||keys.has('d'))arena.tx=arena.x+100;if(keys.has('arrowup')||keys.has('w'))arena.ty=arena.y-100;if(keys.has('arrowdown')||keys.has('s'))arena.ty=arena.y+100;
 let dx=arena.tx-arena.x,dy=arena.ty-arena.y,d=Math.hypot(dx,dy);
 if(t<arena.dashUntil){arena.x+=arena.dx*RULES.dashSpeed*dt;arena.y+=arena.dy*RULES.dashSpeed*dt;}else if(d>2){const step=Math.min(d,(RULES.moveSpeed+Math.min(70,(arena.level-1)*8))*dt);arena.x+=dx/d*step;arena.y+=dy/d*step;}
 arena.x=clamp(arena.x,18,W-18);arena.y=clamp(arena.y,18,H-18);
 while(idx<events.length&&events[idx].t<=t){const e=events[idx++];if(e.done)continue;e.done=true;if(e.kind!=='arena')continue;arena.beat++;if(arena.beat%2===1||arena.level>=3)spawn(t,e.energy);fire(t);}
 for(const e of arena.foes){let vx=arena.x-e.x,vy=arena.y-e.y,dist=Math.hypot(vx,vy)||1;if(dist>e.r+12){e.x+=vx/dist*e.speed*dt;e.y+=vy/dist*e.speed*dt;}if(dist<e.r+14&&t>=arena.dashUntil&&t-arena.lastDamage>RULES.contactCooldown){hp=Math.max(0,hp-8);arena.lastDamage=t;combo=0;miss++;feedbackNow('¡IMPACTO!');}}
 for(const gem of arena.gems){let gx=arena.x-gem.x,gy=arena.y-gem.y,dist=Math.hypot(gx,gy);if(dist<125&&dist>0){gem.x+=gx/dist*Math.min(dist,220*dt);gem.y+=gy/dist*Math.min(dist,220*dt);}if(dist<17){gem.done=true;arena.xp++;if(arena.xp>=xpGoal()){arena.xp-=xpGoal();arena.level++;hp=Math.min(100,hp+10);feedbackNow('NIVEL '+arena.level+' · PODER AUMENTADO');}}}
 arena.gems=arena.gems.filter(e=>!e.done);arena.shots=arena.shots.filter(e=>t-e.t<.24);hud();
 $('phase').textContent='RHYTHM SURVIVAL · NIVEL '+arena.level;$('timing').textContent='EXP '+arena.xp+'/'+xpGoal()+' · DASH '+(t>=arena.dashReady?'LISTO':Math.max(0,arena.dashReady-t).toFixed(1)+'s');
 $('progress').style.width=clamp(t/duration*100,0,100)+'%';
 if(hp<=0)end('Has caído');else if(t>=duration)end('¡Canción sobrevivida!');
}
update=function(t){if(!hybridEnabled())return base.update(t);if(t>=splitAt&&!arena.active){for(const e of events.slice(idx)){if(e.t>=splitAt)break;if(!e.done){if(e.kind==='dodge'&&!e.wave&&lane!==e.lane)success(e,true);else fail(e);}}while(idx<events.length&&events[idx].t<splitAt)idx++;enterArena(t);}
 if(arena.active){arenaTick(t);return;}
 for(let i=idx;i<events.length;i++){const e=events[i];if(e.t>t)break;if(!e.done&&e.wave){const safe=t<=guardUntil||t-jumpAt<=.26;if(safe){success(e,true);feedbackNow('¡ONDA EVITADA!');}else{fail(e);hp=Math.max(0,hp-7);feedbackNow('ONDA EXPANSIVA');}hud();}}
 base.update(t);if(mode==='playing'){$('phase').textContent=t>=duration*RULES.firstBoss?'RHYTHM RUSH · JEFE':'RHYTHM RUSH';$('timing').textContent='↓ Bloqueo · ↑ Esquive · ±170 ms';}
};
attack=function(){if(inArena())return;if(hybridEnabled()&&mode==='playing'&&clock()<=guardUntil)return;return base.attack();};
magic=function(){if(!inArena())return base.magic();if(mana<40)return;const t=clock();mana-=40;spellAt=t;for(const e of arena.foes){if(Math.hypot(e.x-arena.x,e.y-arena.y)<180){e.hp-=3;if(e.hp<=0)earn(e);}}arena.foes=arena.foes.filter(e=>e.hp>0);feedbackNow('IGNIS · ONDA DE FUEGO');hud();};
move=function(d){if(inArena()){arena.tx=clamp(arena.x+d*110,18,W-18);return;}base.move(d);};
end=function(reason){const survival=arena.active&&hybridEnabled(),level=arena.level,kills=arena.kills;base.end(reason);if(survival){const p=document.createElement('p');p.textContent='Survival · nivel '+level+' · '+kills+' enemigos eliminados';$('message').append(p);}};
function circle(x,y,r,fill,stroke){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke();}}
function drawArena(t){g.fillStyle='#111b29';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=45)line(x,0,x,H,'#243246');for(let y=0;y<H;y+=45)line(0,y,W,y,'#243246');
 const pulse=events[Math.max(0,idx-1)]?.t??-99;circle(arena.x,arena.y,RULES.range+arena.level*14,null,'#283d4b');if(t-pulse<.16&&t>=pulse)circle(arena.x,arena.y,25+(t-pulse)*480,null,'#5a9289');
 for(const gem of arena.gems)poly([[gem.x,gem.y-5],[gem.x+5,gem.y],[gem.x,gem.y+5],[gem.x-5,gem.y]],'#9695ed','#b9b7ff');
 for(const e of arena.foes){circle(e.x,e.y,e.r,e.heavy?'#81466c':'#713c50','#f28ba2');line(e.x-4,e.y-2,e.x+4,e.y-2,'#ffc4ce',2);}
 for(const s of arena.shots){if(s.shape)continue;g.globalAlpha=clamp(1-(t-s.t)/.24,0,1);line(s.x1,s.y1,s.x2,s.y2,'#ffdb97',3);g.globalAlpha=1;}
 if(t-spellAt<.5&&t>=spellAt)circle(arena.x,arena.y,20+(t-spellAt)*320,null,'#ffcf85');
 circle(arena.x,arena.y,12,t<arena.dashUntil?'#f9d18c':'#8debd9','#e5fff5');circle(arena.tx,arena.ty,5,null,'#87a9ba');
 text('RHYTHM SURVIVAL',18,26,14,'#b5d5e2','left');text('NIVEL '+arena.level+' · BAJAS '+arena.kills,882,26,13,'#c2b6fc','right');
 g.fillStyle='#293349';g.fillRect(18,H-14,W-36,5);g.fillStyle='#a39be7';g.fillRect(18,H-14,(W-36)*arena.xp/xpGoal(),5);
 if(t<arena.noticeUntil){g.fillStyle='#101a27dd';g.fillRect(220,160,460,90);text('RHYTHM SURVIVAL',450,193,27,'#aeece1');text('Mouse: moverte · clic: dash · ataques automáticos',450,224,15,'#dce8f3');}
 if(feedback&&t-feedbackAt<.75)text(feedback,450,H-30,19,'#ffcf85');
}
draw=function(t){if(inArena()){drawArena(t);return;}base.draw(t);if(mode!=='playing'||!hybridEnabled())return;
 for(let i=idx;i<events.length;i++){const e=events[i],dt=e.t-t;if(dt>LEAD)break;if(!e.wave||e.done||dt<0)continue;let y=LINE-dt/LEAD*330;g.fillStyle='#e2768950';g.fillRect(180,y-11,540,22);line(180,y,720,y,'#ff91a5',4);text('ONDA · ↓ / ↑',450,y-16,14,'#ffb7c3');}
 if($('gameMode').value!=='adventure'){if(t<=guardUntil)circle(LANES[lane],LINE+25,31,null,'#9acaff');if(t-jumpAt<.26)circle(LANES[lane],LINE+25,27,null,'#ffdb92');}
 if(splitAt-t<2&&splitAt>t)text('TRANSICIÓN A ARENA LIBRE',450,145,20,'#e8d0ff');
};
function target(e){const r=canvas.getBoundingClientRect();arena.tx=clamp((e.clientX-r.left)*W/r.width,18,W-18);arena.ty=clamp((e.clientY-r.top)*H/r.height,18,H-18);}
canvas.addEventListener('pointermove',e=>{if(inArena())target(e);});canvas.addEventListener('pointerdown',e=>{if(inArena()){target(e);dash();}});
$('guard').onpointerdown=()=>{guardHeld=true;guard();};$('guard').onpointerup=$('guard').onpointerleave=()=>{guardHeld=false;};$('dash').onclick=dash;
window.addEventListener('keydown',e=>{if(!hybridEnabled()||mode!=='playing'||e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k);}if(!arena.active&&k==='arrowdown'){guardHeld=true;if(!e.repeat)guard();}if(!arena.active&&k==='arrowup'&&!e.repeat)dash();});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys.delete(k);if(k==='arrowdown')guardHeld=false;});window.addEventListener('blur',()=>{keys.clear();guardHeld=false;});
$('gameMode').onchange=()=>{if(isDemo)buffer=null;mode='ready';arena=freshArena();splitAt=Infinity;events=[];$('timing').textContent='Ventana de ataque: ±170 ms';setOverlay(true,hybridEnabled()?'El ritmo transforma la batalla.':'El ritmo es tu arma.',hybridEnabled()?['Primero: flechas, espacio, ↓ bloqueo, ↑ esquive.','Después: arena libre, mouse y clic para dash.','Tu música controla las pulsaciones.']:['Modo clásico v0.1 · tres carriles.','Atacá en la línea verde.']);controls();};
setOverlay(true,'El ritmo transforma la batalla.',['Rhythm Rush: flechas, espacio, ↓ bloqueo, ↑ esquive.','Rhythm Survival: mouse, clic para dash y ataques automáticos.','La demo cambia de tempo; tu archivo conserva su velocidad.']);controls();
