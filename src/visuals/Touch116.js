export function adjust(cam,a,b){
 const old=cam.zoom;
 const z=Math.max(.5,Math.min(2,old*b.span/a.span));
 const dx=(a.x-cam.width/2)/old-(b.x-cam.width/2)/z;
 const dy=(a.y-cam.height/2)/old-(b.y-cam.height/2)/z;
 cam.setZoom(z);
 cam.scrollX+=dx;
 cam.scrollY+=dy;
}
export function gestures(canvas,cam,send){
 const points=new Map();
 let first,previous,pinching=false,mode='wait';
 function metric(){
  const [p,q]=points.values(),r=canvas.getBoundingClientRect();
  const x=q?(p.x+q.x)/2:p.x,y=q?(p.y+q.y)/2:p.y;
  return {x:(x-r.left)*cam.width/r.width,y:(y-r.top)*cam.height/r.height,
   span:q?Math.max(4,Math.hypot(p.x-q.x,p.y-q.y)):1};
 }
 function cancel(){if(mode==='drag')send('pointercancel',first);mode='wait'}
 function reset(){cancel();points.clear();pinching=false;first=null}
 function handle(e){
  if(e.pointerType!=='touch')return;
  const id=e.pointerId,p={id,x:e.clientX,y:e.clientY};
  if(e.type==='pointerdown'){
   if(e.target!==canvas||(!points.size&&!e.isPrimary))return;
   points.set(id,p);
   if(points.size===1)first=p;
   else{cancel();pinching=true}
   previous=metric();
  }else if(!points.has(id))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='pointermove'){
   points.set(id,p);
   const next=metric();
   if(pinching){
    if(points.size===2)adjust(cam,previous,next);
   }else{
    if(mode==='wait'&&Math.hypot(p.x-first.x,p.y-first.y)>=6)
     mode=send('pointerdown',first)?'drag':'pan';
    if(mode==='drag')send('pointermove',p);
    if(mode==='pan')adjust(cam,previous,next);
   }
   if(pinching||mode!=='wait')previous=next;
  }
  if(e.type==='pointercancel'||e.type==='pointerup'){
   if(!pinching&&e.type==='pointerup'){
    if(mode==='drag')send('pointerup',p);
    else if(mode==='wait'){
     const used=send('pointerdown',p);
     send('pointerup',p);
     if(!used)send('tap',p);
    }
   }else cancel();
   mode='wait';points.delete(id);
   if(!points.size)reset();else previous=metric();
  }
 }
 return {handle,reset};
}
let active;
// Register before the construction tools so a second finger can cancel a drag.
if(typeof window!=='undefined'){
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
  window.addEventListener(type,e=>active?.handle(e),{capture:true,passive:false});
 }
 for(const type of ['touchstart','touchmove','touchend','touchcancel']){
  window.addEventListener(type,e=>{
   if(active&&e.target===active.canvas){
    e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();
   }
  },{capture:true,passive:false});
 }
}
export function mobile116(s){
 if(!navigator.maxTouchPoints||!window.PointerEvent)return;
 const canvas=s.game.canvas,cam=s.cameras.main;
 canvas.style.touchAction='none';
 const router=gestures(canvas,cam,(type,p)=>{
  const opt={clientX:p.x,clientY:p.y,button:0,bubbles:true,cancelable:true,view:window};
  if(type==='tap'){
   for(const t of ['mousemove','mousedown','mouseup'])
    canvas.dispatchEvent(new MouseEvent(t,{...opt,buttons:t==='mousedown'?1:0}));
   return;
  }
  const evt=new PointerEvent(type,{...opt,pointerType:'mouse',pointerId:p.id,isPrimary:true,buttons:type==='pointerdown'||type==='pointermove'?1:0});
  return !canvas.dispatchEvent(evt);
 });
 active={canvas,...router};
 const tools=document.createElement('div');
 tools.id='mobile116';tools.hidden=true;
 tools.innerHTML='<button aria-label="Döndür">Döndür</button><button>İptal</button>';
 document.body.append(tools);
 const [rotate,stop]=tools.children;
 rotate.onclick=()=>s.input.keyboard.emit('keydown-R');
 stop.onclick=()=>{
  window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}));
  s.input.keyboard.emit('keydown-ESC');
  s.placement.cancel();
 };
 const update=()=>{
  const selected=!!s.placement.selectedType;
  const visible=selected||s.buildSystem.moving||s.wallEditor?.active||s.floorTilePlacement?.active||s.wallpaperPlacement?.active||s.wallDecorationPlacement?.active||s.deliveryCardSystem?.activeCard||s.shopperCardSystem?.active;
  if(tools.hidden===!!visible)tools.hidden=!visible;
  if(rotate.hidden===selected)rotate.hidden=!selected;
 };
 s.events.on('update',update);
 window.addEventListener('blur',router.reset);
 window.addEventListener('resize',router.reset);
 s.events.once('shutdown',()=>{
  window.removeEventListener('blur',router.reset);window.removeEventListener('resize',router.reset);
  router.reset();active=null;tools.remove();s.events.off('update',update);
 });
}
