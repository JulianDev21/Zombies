export class Input{
 constructor(){
  this.move={x:0,y:0};this.look={x:0,y:0};this.fire=false;this.pressed={};this.sens=1;this.sprint=false;this.aim=false;this.touch=false;
  const k={};
  const upd=()=>{this.move.x=(k.KeyD?1:0)-(k.KeyA?1:0);this.move.y=(k.KeyS?1:0)-(k.KeyW?1:0);this.sprint=!!k.ShiftLeft||this.sprintT};
  addEventListener('keydown',e=>{k[e.code]=1;if(!e.repeat)this.pressed[e.code]=1;upd()});
  addEventListener('keyup',e=>{k[e.code]=0;upd()});
  addEventListener('mousemove',e=>{if(document.pointerLockElement){this.look.x+=e.movementX*.0022*this.sens;this.look.y+=e.movementY*.0022*this.sens}});
  addEventListener('mousedown',e=>{if(this.touch||!document.body.classList.contains('playing'))return;if(!document.pointerLockElement)document.getElementById('game').requestPointerLock?.();else if(e.button===0)this.fire=true;else this.aim=true});
  addEventListener('mouseup',()=>{this.fire=false;this.aim=false});
  const base=document.getElementById('joy'),knob=document.getElementById('knob');
  let lid=null,rid=null,ox=0,oy=0,lx=0,ly=0;const R=50;
  addEventListener('touchstart',e=>{for(const t of e.changedTouches){
   if(t.target.closest('.btn')||!document.body.classList.contains('playing'))continue;this.touch=true;
   if(t.clientX<innerWidth/2&&lid===null){lid=t.identifier;ox=t.clientX;oy=t.clientY;base.style.cssText=`display:block;left:${ox-60}px;top:${oy-60}px`;knob.style.transform='translate(0,0)'}
   else if(t.clientX>=innerWidth/2&&rid===null){rid=t.identifier;lx=t.clientX;ly=t.clientY}}},{passive:false});
  addEventListener('touchmove',e=>{if(!document.body.classList.contains('playing'))return;e.preventDefault();for(const t of e.changedTouches){
   if(t.identifier===lid){let dx=t.clientX-ox,dy=t.clientY-oy;const d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d}this.move.x=dx/R;this.move.y=dy/R;knob.style.transform=`translate(${dx}px,${dy}px)`}
   else if(t.identifier===rid){this.look.x+=(t.clientX-lx)*.005*this.sens;this.look.y+=(t.clientY-ly)*.005*this.sens;lx=t.clientX;ly=t.clientY}}},{passive:false});
  const end=e=>{for(const t of e.changedTouches){if(t.identifier===lid){lid=null;this.move.x=this.move.y=0;base.style.display='none'}if(t.identifier===rid)rid=null}};
  addEventListener('touchend',end);addEventListener('touchcancel',end);
  const bind=(id,down,up)=>{const b=document.getElementById(id);b.addEventListener('touchstart',e=>{e.preventDefault();this.touch=true;down()},{passive:false});b.addEventListener('touchend',e=>{e.preventDefault();up&&up()},{passive:false})};
  bind('b-fire',()=>this.fire=true,()=>this.fire=false);
  bind('b-aim',()=>this.aim=!this.aim);
  bind('b-reload',()=>this.pressed.KeyR=1);bind('b-jump',()=>this.pressed.Space=1);bind('b-swap',()=>this.pressed.KeyQ=1);
  bind('b-run',()=>{this.sprintT=true;this.sprint=true},()=>{this.sprintT=false;this.sprint=false});bind('b-use',()=>this.pressed.KeyE=1);
 }
 take(c){const v=!!this.pressed[c];this.pressed[c]=0;return v}
}
