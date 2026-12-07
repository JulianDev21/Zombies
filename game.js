import * as THREE from 'three';
import {registerLevel,loadLevel} from './scene-manager.js';
import {Input} from './controls.js';
const $=id=>document.getElementById(id);
const W={
 pistol:{n:'Pistola',dmg:25,mag:12,rate:.28,spread:.012,pel:1,rl:1.2,auto:false,f:700,res:60},
 shotgun:{n:'Escopeta',dmg:14,mag:6,rate:.9,spread:.07,pel:8,rl:2.2,auto:false,f:200,res:24},
 smg:{n:'Subfusil',dmg:14,mag:30,rate:.075,spread:.03,pel:1,rl:1.6,auto:true,f:500,res:90},
 rifle:{n:'Rifle de asalto',dmg:30,mag:30,rate:.11,spread:.015,pel:1,rl:2,auto:true,f:400,res:90}
};
const ORDER=['pistol','shotgun','smg','rifle'];
const T={normal:{hp:60,sp:1.8,dmg:8,col:0x6a8f5a,s:1,pts:10},fast:{hp:35,sp:4,dmg:6,col:0x9a6a4a,s:.9,pts:15},tank:{hp:220,sp:1.2,dmg:20,col:0x5a5a7a,s:1.45,pts:40}};
const WAVES=[[6,0,0],[6,4,0],[8,6,1],[8,8,3]];
const SK='zs3d_save';
const load=()=>{try{return JSON.parse(localStorage.getItem(SK))||{coins:0,best:0,done:0}}catch(e){return{coins:0,best:0,done:0}}};
const store=s=>{try{localStorage.setItem(SK,JSON.stringify(s))}catch(e){}};
let actx;
function snd(freq,dur,type='sawtooth',vol=.2){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(freq,actx.currentTime);o.frequency.exponentialRampToValueAtTime(30,actx.currentTime+dur);g.gain.setValueAtTime(vol*(window.zsVol??1),actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+dur);o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+dur)}catch(e){}}
const M=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function facade(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#2a2d33';g.fillRect(0,0,128,128);for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=Math.random()<.2?'#d9b45a':'#0d1015';g.fillRect(x*32+6,y*32+6,20,20)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const obst=[];
registerLevel('city1',engine=>{
 obst.length=0;const sc=new THREE.Scene();sc.background=new THREE.Color(0x0b0f14);sc.fog=new THREE.FogExp2(0x0b0f14,.028);
 sc.add(new THREE.HemisphereLight(0x5566aa,0x1a1510,.55));
 const moon=new THREE.DirectionalLight(0x8899ff,.6);moon.position.set(20,40,15);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-45,right:45,top:45,bottom:-45});sc.add(moon);
 const gc=document.createElement('canvas');gc.width=gc.height=128;const gx=gc.getContext('2d');gx.fillStyle='#22261c';gx.fillRect(0,0,128,128);for(let i=0;i<500;i++){const v=20+Math.random()*30|0;gx.fillStyle=`rgb(${v},${v+4},${v-4})`;gx.fillRect(Math.random()*128,Math.random()*128,2,2)}const gt=new THREE.CanvasTexture(gc);gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(60,60);const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({map:gt,roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
 const rd=new THREE.Mesh(new THREE.PlaneGeometry(14,300),M(0x25272b));rd.rotation.x=-Math.PI/2;rd.position.y=.01;sc.add(rd);
 const tex=facade();
 for(let i=0;i<14;i++){const side=i%2?1:-1,z=-60+Math.floor(i/2)*20,w=10+Math.random()*4,h=8+Math.random()*14,d=12;
  const t=tex.clone();t.needsUpdate=true;t.repeat.set(w/4,h/4);
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({map:t,roughness:.9}));
  const x=side*(16+w/2);b.position.set(x,h/2,z);b.castShadow=b.receiveShadow=true;b.userData.wall=1;sc.add(b);obst.push({x,z,hw:w/2,hd:d/2});}
 for(let i=0;i<26;i++){const x=(Math.random()<.5?-1:1)*(9+Math.random()*50),z=-70+Math.random()*100;if(Math.abs(x)<14&&Math.abs(x)>=9&&false)continue;
  const tr=new THREE.Group(),tk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,2.5,6),M(0x3b2a1a));tk.position.y=1.25;
  const lf=new THREE.Mesh(new THREE.ConeGeometry(1.6,4,7),M(0x1d3a22));lf.position.y=4;tr.add(tk,lf);tr.position.set(x,0,z);tr.traverse(m=>m.castShadow=true);if(Math.abs(x)>17)sc.add(tr)}
 for(let i=0;i<7;i++){const car=new THREE.Group(),col=[0x7a2a2a,0x2a4a6a,0x555555,0x6a6a2a][i%4];
  const bd=new THREE.Mesh(new THREE.BoxGeometry(2,.8,4.2),M(col,.5)),cb=new THREE.Mesh(new THREE.BoxGeometry(1.8,.7,2.2),M(0x1a2330,.3));bd.position.y=.7;cb.position.set(0,1.45,-.2);car.add(bd,cb);
  for(const [wx,wz] of [[1,1.4],[-1,1.4],[1,-1.4],[-1,-1.4]]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.3,10),M(0x111111));wh.rotation.z=Math.PI/2;wh.position.set(wx,.38,wz);car.add(wh)}
  const x=(i%2?4:-4),z=-50+i*13;car.position.set(x,0,z);car.rotation.y=(Math.random()-.5)*.6;car.traverse(m=>m.castShadow=true);sc.add(car);obst.push({x,z,hw:1.3,hd:2.3});}
 for(let z=-60;z<=20;z+=20){for(const sx of[-1,1]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,6,6),M(0x222222));pole.position.set(sx*7.6,3,z);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshBasicMaterial({color:0xffd9a0}));bulb.position.set(sx*7.0,6.1,z);pole.castShadow=true;sc.add(pole,bulb)}}
 for(const z of[-45,-10,20]){const l=new THREE.PointLight(0xffc070,1.6,30);l.position.set(0,6,z);sc.add(l)}
 for(const sx of[-1,1]){const sw=new THREE.Mesh(new THREE.BoxGeometry(3.5,.18,300),M(0x3a3a3a));sw.position.set(sx*8.8,.09,0);sw.receiveShadow=true;sc.add(sw)}
 for(let z=-75;z<30;z+=6){const ln=new THREE.Mesh(new THREE.PlaneGeometry(.25,2.5),new THREE.MeshBasicMaterial({color:0xcfc07a}));ln.rotation.x=-Math.PI/2;ln.position.set(0,.02,z);sc.add(ln)}
 for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1,10),M(i%2?0x7a3a1a:0x2a4a5a,.6));const bx=(Math.random()<.5?-1:1)*(8+Math.random()*2.5);b.position.set(bx,.5,-70+Math.random()*95);b.castShadow=true;sc.add(b)}
 for(let i=0;i<20;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(.4+Math.random()*.8,.2+Math.random()*.3,.4+Math.random()*.8),M(0x4a4640));r.position.set((Math.random()-.5)*12,.12,-70+Math.random()*95);r.rotation.y=Math.random()*3;r.castShadow=true;sc.add(r)}
 return sc});
export class Game{
 constructor(engine){this.e=engine;this.in=new Input();this.save=load();this.pl={};this.running=false;
  $('btn-new').onclick=()=>{this.save.done=0;this.start()};
  $('btn-cont').onclick=()=>this.start();$('btn-cont').style.display=this.save.coins||this.save.best?'':'none';
  $('btn-menu').onclick=()=>this.menu();
  $('s-vol').oninput=e=>window.zsVol=e.target.value/100;
  $('s-sens').oninput=e=>this.in.sens=e.target.value/50;
  $('s-q').onchange=e=>this.e.setQuality(e.target.value);
  $('btn-pause').onclick=()=>this.pause(!this.paused);
  document.addEventListener('pointerlockchange',()=>{if(this.running&&!document.pointerLockElement&&!this.in.touch)this.pause(true)})}
 pause(p){if(!this.running)return;this.paused=p;$('pause').classList.toggle('hidden',!p);if(!p&&!this.in.touch)$('game').requestPointerLock?.()}
 menu(){this.running=false;document.body.classList.remove('playing');$('end').classList.add('hidden');$('pause').classList.add('hidden');$('menu').classList.remove('hidden');$('btn-cont').style.display=this.save.coins||this.save.best?'':'none';document.exitPointerLock?.()}
 start(){
  this.scene=loadLevel(this.e,'city1');const cam=this.e.camera;this.scene.add(cam);
  Object.assign(this.pl,{x:0,z:12,y:0,vy:0,yaw:0,pitch:0,hp:100,st:100,wi:0,t:0,rec:0,rl:0,score:0,own:ORDER.slice(0,1+Math.min(this.save.done,3))});
  this.pl.ammo={};ORDER.forEach(k=>this.pl.ammo[k]={mag:W[k].mag,res:W[k].res});
  this.gun=new THREE.Group();const mt=M(0x222222,.4),skn=M(0xc9a27e);const bar=new THREE.Mesh(new THREE.BoxGeometry(.06,.07,.5),mt),grip=new THREE.Mesh(new THREE.BoxGeometry(.06,.16,.07),M(0x4a3020)),sight=new THREE.Mesh(new THREE.BoxGeometry(.02,.03,.02),mt),arm=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.4),skn),arm2=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.35),skn);grip.position.set(0,-.1,0);sight.position.set(0,.05,-.35);arm.position.set(.02,-.2,.2);arm.rotation.x=.5;arm2.position.set(-.1,-.1,-.15);arm2.rotation.set(.3,.3,0);this.mf=new THREE.PointLight(0xffaa44,0,8);this.mf.position.set(0,0,-.8);this.gun.add(bar,grip,sight,arm,arm2,this.mf);this.bar=bar;
  this.gun.position.set(.22,-.2,-.4);cam.add(this.gun);this.setGun();this.decals=[];
  this.zs=[];this.fx=[];this.pick=[];this.wave=0;this.kills=0;this.coinsRun=0;this.paused=false;this.over=false;this.sh=0;
  const CT=[['ammo',0xd9a000],['ammo',0xd9a000],['ammo',0xd9a000],['med',0x22cc55],['med',0x22cc55],['med',0x22cc55],['weapon',0x3388ff],['weapon',0x3388ff]];
  CT.forEach(([ty,col],i)=>{const box=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.9),new THREE.MeshStandardMaterial({color:0x4a4030,emissive:col,emissiveIntensity:.45,roughness:.6}));const lid=new THREE.Mesh(new THREE.BoxGeometry(.96,.12,.96),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6}));lid.position.y=.38;box.add(lid);box.position.set((Math.random()-.5)*10,.45,-8-i*8);box.castShadow=true;box.userData={crate:ty,rt:0};this.scene.add(box);this.pick.push(box)});
  this.spawnWave();this.e.onUpdate(dt=>this.update(dt));
  $('menu').classList.add('hidden');$('end').classList.add('hidden');document.body.classList.add('playing');this.running=true;
  if(!this.in.touch)$('game').requestPointerLock?.();this.msg('Oleada 1')}
 msg(t){const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(this.mt);this.mt=setTimeout(()=>m.style.opacity=0,2200)}
 spawnWave(){const w=WAVES[this.wave];['normal','fast','tank'].forEach((k,i)=>{for(let n=0;n<w[i];n++)this.zombie(k)});this.msg('Oleada '+(this.wave+1)+' de '+WAVES.length)}
 zombie(kind){const d=T[kind],g=new THREE.Group(),sk=M(d.col),cl=M([0x3a3a44,0x4a2a2a,0x2a3a4a,0x3a4a2a][Math.random()*4|0]);const meshes=[];
  const part=(geo,m,x,y,z,tag)=>{const p=new THREE.Mesh(geo,m);p.position.set(x,y,z);p.castShadow=true;p.userData.tag=tag;meshes.push(p);return p};
  const torso=part(new THREE.BoxGeometry(.55,.7,.28),cl,0,1.15,0,'body'),head=part(new THREE.SphereGeometry(.17,10,8),sk,0,1.7,0,'head');
  const mk=(x,y,len,tag,m)=>{const pv=new THREE.Group();pv.position.set(x,y,0);const l=part(new THREE.BoxGeometry(.16,len,.16),m,0,-len/2,0,tag);l.position.set(0,-len/2,0);pv.add(l);return pv};
  const aL=mk(-.38,1.45,.7,'body',sk),aR=mk(.38,1.45,.7,'body',sk),lL=mk(-.14,.8,.8,'body',cl),lR=mk(.14,.8,.8,'body',cl);aL.rotation.x=aR.rotation.x=-1.3;
  const eyeM=new THREE.MeshBasicMaterial({color:0xff2200});g.add(torso,head,aL,aR,lL,lR,part(new THREE.SphereGeometry(.028,6,6),eyeM,-.06,1.72,.14,'head'),part(new THREE.SphereGeometry(.028,6,6),eyeM,.06,1.72,.14,'head'));g.scale.setScalar(d.s);const a=Math.random()*6.28,r=28+Math.random()*10;g.position.set(Math.sin(a)*r*.5,0,Math.max(-70,Math.min(25,this.pl.z-Math.cos(a)*r)));
  const z={g,d,hp:d.hp,aL,aR,lL,lR,meshes,t:Math.random()*6,cd:0,dead:0,kind};meshes.forEach(m=>m.userData.z=z);this.scene.add(g);this.zs.push(z)}
 setGun(){const k=ORDER[this.pl.wi],c={pistol:[.55,0x2a2a2e],shotgun:[1.3,0x3a2a1a],smg:[.85,0x1e1e22],rifle:[1.5,0x2a3020]}[k];this.bar.scale.z=c[0];this.bar.position.z=-.2*c[0]-.05;this.bar.material.color.setHex(c[1])}
 blood(p,col=0xaa0000){for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.04,4,4),new THREE.MeshBasicMaterial({color:col}));m.position.copy(p);this.scene.add(m);this.fx.push({m,v:new THREE.Vector3((Math.random()-.5)*3,Math.random()*3,(Math.random()-.5)*3),t:.6})}}
 hud(){const p=this.pl,k=ORDER[p.wi];$('hp').style.width=p.hp+'%';$('st').style.width=p.st+'%';$('wname').textContent=W[k].n;$('ammo').textContent=p.ammo[k].mag+' / '+p.ammo[k].res;$('left').textContent='Zombis: '+this.zs.filter(z=>!z.dead).length+' · Oleada '+(this.wave+1)+'/'+WAVES.length;$('score').textContent='★ '+p.score}
 shoot(){const p=this.pl,k=ORDER[p.wi],w=W[k],a=p.ammo[k];if(p.t<p.rec||p.rl>0)return;if(a.mag<=0){this.reload();return}
  a.mag--;p.rec=p.t+w.rate;snd(w.f,.12,'sawtooth',.25);this.gun.position.z=-.3;this.mf.intensity=4;this.sh=.03;p.pitch-=.006;
  const cam=this.e.camera,rc=new THREE.Raycaster(),zm=[];this.zs.forEach(z=>{if(!z.dead)zm.push(...z.meshes)});
  for(let i=0;i<w.pel;i++){const sp=w.spread*(this.in.aim?.4:1);rc.setFromCamera({x:(Math.random()-.5)*sp*8,y:(Math.random()-.5)*sp*8},cam);rc.far=70;
   const hit=rc.intersectObjects(zm.concat(this.scene.children.filter(o=>o.userData.wall)),false)[0];
   if(hit&&hit.object.userData.z){const z=hit.object.userData.z,head=hit.object.userData.tag==='head';z.hp-=w.dmg*(head?2.5:1);this.blood(hit.point);z.stun=.15;if(z.hp<=0&&!z.dead)this.kill(z)}else if(hit)this.blood(hit.point,0xffcc66)}
  if(a.mag<=0&&a.res>0)setTimeout(()=>this.reload(),250)}
 reload(){const p=this.pl,k=ORDER[p.wi],a=p.ammo[k];if(p.rl>0||a.mag>=W[k].mag||a.res<=0)return;p.rl=W[k].rl;snd(180,.2,'square',.12);this.gun.rotation.x=-.8}
 kill(z){const dc=new THREE.Mesh(new THREE.CircleGeometry(.6+Math.random()*.4,10),new THREE.MeshBasicMaterial({color:0x4a0707}));dc.rotation.x=-Math.PI/2;dc.position.set(z.g.position.x,.03,z.g.position.z);this.scene.add(dc);this.decals.push(dc);if(this.decals.length>30)this.scene.remove(this.decals.shift());z.dead=1;z.dt=0;this.kills++;this.pl.score+=z.d.pts;this.coinsRun+=z.d.pts;snd(90,.4,'sawtooth',.2)}
 hurt(n){const p=this.pl;p.hp-=n;snd(120,.2,'square',.2);$('dmg').style.opacity=.6;setTimeout(()=>$('dmg').style.opacity=0,200);if(p.hp<=0)this.finish(false)}
 finish(win){this.over=true;this.running=false;document.exitPointerLock?.();document.body.classList.remove('playing');const s=this.save;s.coins+=this.coinsRun;s.best=Math.max(s.best,this.pl.score);if(win)s.done=Math.max(s.done,Math.min(this.save.done+1,4));store(s);
  $('end-t').textContent=win?'¡VICTORIA!':'HAS MUERTO';$('end-s').textContent='Puntos: '+this.pl.score+' · Récord: '+s.best+' · Monedas: '+s.coins+(win&&s.done<=3?' · Nueva arma desbloqueada':'');$('end').classList.remove('hidden');$('btn-again').onclick=()=>this.start()}
 collide(o,r){for(const b of obst){const dx=o.x-b.x,dz=o.z-b.z,ox=b.hw+r-Math.abs(dx),oz=b.hd+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)o.x+=dx>0?ox:-ox;else o.z+=dz>0?oz:-oz}}}
 update(dt){if(!this.running||this.paused||this.over)return;const p=this.pl,i=this.in,cam=this.e.camera;p.t+=dt;
  p.yaw-=i.look.x;p.pitch=Math.max(-1.4,Math.min(1.4,p.pitch-i.look.y));i.look.x=i.look.y=0;
  const run=(i.sprint||(i.touch&&Math.hypot(i.move.x,i.move.y)>.92))&&p.st>5&&(i.move.x||i.move.y),sp=(run?7:4)*(i.aim?.6:1);p.st=Math.max(0,Math.min(100,p.st+(run?-20:12)*dt));
  const mx=i.move.x,mz=i.move.y,c=Math.cos(p.yaw),s=Math.sin(p.yaw);p.x+=(mx*c+mz*s)*sp*dt;p.z+=(-mx*s+mz*c)*sp*dt;
  p.x=Math.max(-60,Math.min(60,p.x));p.z=Math.max(-75,Math.min(30,p.z));this.collide(p,.4);
  if(i.take('Space')&&p.y<=0)p.vy=6;p.vy-=18*dt;p.y=Math.max(0,p.y+p.vy*dt);if(p.y===0)p.vy=0;
  if(i.take('KeyR'))this.reload();if(i.take('KeyQ')){p.wi=(p.wi+1)%p.own.length;p.rl=0;this.gun.rotation.x=0;this.setGun();this.msg(W[ORDER[p.wi]].n)}
  if(p.rl>0){p.rl-=dt;if(p.rl<=0){const k=ORDER[p.wi],a=p.ammo[k],n=Math.min(W[k].mag-a.mag,a.res);a.mag+=n;a.res-=n;this.gun.rotation.x=0}}
  if(i.fire&&(W[ORDER[p.wi]].auto||!this.fired)){this.shoot();this.fired=true}if(!i.fire)this.fired=false;
  const bob=(mx||mz)?Math.sin(p.t*(run?14:9))*.03:0;cam.position.set(p.x,1.7+p.y+bob,p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');
  cam.fov+=((i.aim?40:run?80:72)-cam.fov)*Math.min(1,dt*10);cam.updateProjectionMatrix();
  this.gun.position.z+=(-.4-this.gun.position.z)*Math.min(1,dt*14);this.mf.intensity=Math.max(0,this.mf.intensity-dt*40);
  let near=null;for(const b of this.pick){if(b.visible){b.rotation.y+=dt;b.position.y=.45+Math.sin(p.t*2+b.position.z)*.08;if(Math.hypot(b.position.x-p.x,b.position.z-p.z)<2)near=b}else{b.userData.rt-=dt;if(b.userData.rt<=0){b.position.x=(Math.random()-.5)*10;b.position.z=-70+Math.random()*95;b.visible=true;this.msg('Aparecieron cajas nuevas')}}}
  const ub=$('b-use');ub.classList.toggle('on',!!near);$('hint').style.opacity=near?1:0;$('hint').textContent=near?'[E] Abrir caja de '+({ammo:'munición',med:'botiquín',weapon:'arma'}[near.userData.crate]):'';
  if(i.take('KeyE')&&near){near.visible=false;near.userData.rt=near.userData.crate==='weapon'?40:20+Math.random()*10;if(near.userData.crate==='med'){p.hp=Math.min(100,p.hp+40);this.msg('+40 salud')}else if(near.userData.crate==='weapon'&&p.own.length<ORDER.length){const k=ORDER[p.own.length];p.own.push(k);p.wi=p.own.length-1;p.rl=0;this.gun.rotation.x=0;this.setGun();this.msg('Nueva arma: '+W[k].n+' (Q / ⇄ para cambiar)')}else{ORDER.forEach(k=>p.ammo[k].res+=W[k].mag);this.msg('+Munición')}snd(600,.15,'triangle',.2)}
  for(const z of this.zs){const g=z.g;if(z.dead){z.dt+=dt;g.rotation.x=Math.max(-1.5,-z.dt*3);if(z.dt>4)g.visible=false;continue}
   const dx=p.x-g.position.x,dz=p.z-g.position.z,d=Math.hypot(dx,dz);z.t+=dt*z.d.sp*3;
   if(z.stun>0)z.stun-=dt;else if(d>1.2){g.position.x+=dx/d*z.d.sp*dt;g.position.z+=dz/d*z.d.sp*dt;this.collide(g.position,.4)}
   g.rotation.y=Math.atan2(dx,dz);const sw=Math.sin(z.t)*.7;z.lL.rotation.x=sw;z.lR.rotation.x=-sw;z.aL.rotation.x=-1.3+Math.sin(z.t)*.2;z.aR.rotation.x=-1.3-Math.sin(z.t)*.2;
   z.cd-=dt;if(d<1.5&&z.cd<=0){z.cd=1;this.hurt(z.d.dmg)}}
  for(let n=this.fx.length-1;n>=0;n--){const f=this.fx[n];f.t-=dt;f.v.y-=9*dt;f.m.position.addScaledVector(f.v,dt);if(f.t<=0){this.scene.remove(f.m);this.fx.splice(n,1)}}
  if(!this.zs.some(z=>!z.dead)){this.wave++;if(this.wave>=WAVES.length)this.finish(true);else{this.zs.forEach(z=>this.scene.remove(z.g));this.zs=[];this.spawnWave()}}
  this.hud()}
}
