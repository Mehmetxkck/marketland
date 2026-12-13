// ML10.8

// ML10.6

import {route105} from '../config/Play105.js';
import {GameConfig} from '../config/GameConfig.js';
import {toIso} from '../utils/Isometric.js';

// In-game animation frames are cached per costume, direction and pose.
export function pose105(scene,source,mode,side=1){
 const tm=scene.textures;
 if(!mode||!tm.createCanvas||!tm.exists(source))return source;
 const phase=Math.round(3*Math.sin(scene.time.now/(mode==='walk'?106:143)));
 if(!phase&&mode==='walk')return source;
 const key='pose105-'+source+mode+side+phase;
 if(tm.exists(key))return key;
 const img=tm.get(source).getSourceImage();
 const h=Math.min(216,img.height),w=Math.round(img.width*h/img.height);
 const tex=tm.createCanvas(key,w,h),g=tex.getContext();
 g.scale(w,h);
 if(mode==='pay'&&source.includes('-back-')){
  // Keep the far arm behind the torso. Bend the visible sleeve with the sprite.
  for(let y=0;y<h;y++){
    const t=y/h,weight=Math.max(0,1-Math.abs(t-.737)/.107);
    g.drawImage(img,0,t*img.height,img.width,img.height/h,side*weight*phase*.006,t,1,1.02/h);
  }
  tex.refresh();return key;
 }
 g.drawImage(img,0,0,1,1);
 const q=phase/3,walk=mode==='walk';
 for(const sign of [-1,1]){
  const hip=.5+sign*.055;
  if(walk){
   const x=sign<0?.26:.5;
   g.clearRect(x,.827,.24,.18);
  }
 }
 for(const sign of [-1,1]){
  const hip=.5+sign*.055;
  if(walk){
   const x=sign<0?.26:.5;
   g.save();g.translate(hip,.827);g.rotate(sign*q*.29);
   g.scale(1,1-.17*Math.max(0,sign*q));g.translate(-hip,-.827);
   g.drawImage(img,x*img.width,.82*img.height,.24*img.width,.18*img.height,x,.82,.24,.18);
   g.restore();
  }else{
   const start=.5+sign*.116;
   const reach=.6+.32*sign*q;
   const elbow=start+side*.079,ey=.754-reach*.032;
   g.lineCap='round';g.strokeStyle='#462d2a';g.lineWidth=.067;
   const arm=()=>{g.beginPath();g.moveTo(start,.681);g.lineTo(elbow,ey);g.lineTo(elbow+side*.123,ey-reach*.094);g.stroke()};
   arm();g.strokeStyle='#ffd4be';g.lineWidth=.049;arm();
  }
 }
 tex.refresh();return key;
}
export function face108(r,dx,dy){
 const a=r.sprite;
 if(!a.setTexture)return;
 const key=dx>0?'b03':dx<0?'b02':dy>0?'b01':'b00';
 const h=r.height108??=a.displayHeight;
 a.setTexture('m10-'+key);
 a.setFlipX?.(dx>0);
 if(h&&a.height)a.setScale(h/a.height);
}
export function drive105(s){
 const bots=new Map();
 const reset=(i,r)=>{
   s.tweens.killTweensOf(r.sprite);
   if(r.sprite.active)r.sprite.setPosition(r.x,r.y).setDepth(r.depth);
   if(r.sprite.active&&r.key108){
     r.sprite.setTexture(r.key108);r.sprite.setFlipX(false);r.sprite.setScale(r.scale108);
     i.stockLabel?.setPosition?.(r.x,r.y-r.sprite.displayHeight-9);
   }
   bots.delete(i);
 };
 const update106=(_,dt)=>{
  const items=s.placement.items, paused=s.buildSystem.active||s.buildSystem.pending;
  for(const [i,r] of bots)if(paused||!items.includes(i)||i.power10.until<=Date.now())reset(i,r);
  if(paused)return;
  const targets=(s.cleaningSystem?.dirt||[]).filter(x=>x.active);
  for(const i of items){
   if(i.type!=='cleaner10'||!i.art10?.active||i.power10.until<=Date.now())continue;
   let r=bots.get(i);
   if(!r){
    const a=i.art10;
    r={sprite:a,key108:a.texture?.key,scale108:a.scaleX,x:a.x,y:a.y,depth:a.depth,at:{x:i.gridX,y:i.gridY}};
    bots.set(i,r);
   }
   let remaining=Math.min(dt,120)/350;
   while(remaining>0){
    if(r.next){
      const step=Math.min(remaining,1-r.t);
      r.t+=step;remaining-=step;
      const p=toIso(.5+r.at.x+(r.next.x-r.at.x)*r.t,.5+r.at.y+(r.next.y-r.at.y)*r.t);
      const ease=1-Math.exp(-step*6);
      r.sprite.setPosition(r.sprite.x+(p.x-r.sprite.x)*ease,r.sprite.y+(p.y+16-r.sprite.y)*ease);
      i.stockLabel?.setPosition?.(r.sprite.x,r.sprite.y-r.sprite.displayHeight-9);
      if(r.t<1)break;
      r.at=r.next;r.next=null;
    }
   const dirt=targets.find(d=>d.active&&d.gridX===r.at.x&&d.gridY===r.at.y);
   if(dirt){
    s.cleaningSystem.cleanDirt(dirt,'robot');s.saveSystem?.save(false);
   }
   const blocked=(x,y)=>!(x===i.gridX&&y===i.gridY)&&s.placement.isOccupied(x,y);
   const route=to=>route105(r.at,to,GameConfig.mapWidth,GameConfig.mapHeight,blocked);
   let path=targets.length?route(targets):[];
   if(!path.length){
    if(!r.patrol||r.at.x===r.patrol.gridX&&r.at.y===r.patrol.gridY){
      r.patrol=null;
      for(let n=0;n<10;n++){
       const gridX=Math.floor(Math.random()*GameConfig.mapWidth),gridY=Math.floor(Math.random()*GameConfig.mapHeight);
       if(!blocked(gridX,gridY)){r.patrol={gridX,gridY};break}
      }
    }
    if(r.patrol)path=route([r.patrol]);
    if(!path.length){r.patrol=null;path=route([i]);}
   }
   if(path.length<2)break;
   r.next=path[1];r.t=0;
   face108(r,r.next.x-r.at.x,r.next.y-r.at.y);
   r.sprite.setDepth((r.next.x+r.next.y+2)*100+1);
   }
  }
 };
 s.events.on('update',update106);
 s.events.once('shutdown',()=>s.events.off('update',update106));
 s.events.once('shutdown',()=>bots.clear());
}
