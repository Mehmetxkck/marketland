import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import Queue from '../src/systems/PhysicalQueueSystem.js';
import {drive105,pose105} from '../src/visuals/Motion105.js';
import {available106,ring106} from '../src/config/Play106.js';
import {QuestConfig} from '../src/config/QuestConfig.js';
import {OriginalShelfCatalog,registerOriginalShelfCatalog} from '../src/data/OriginalShelfCatalog.js';
import {ProductData} from '../src/data/ProductData.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import {toIso} from '../src/utils/Isometric.js';
for(const [rotation,direction,facing] of [[0,'back',1],[1,'front',1],[2,'front',-1],[3,'back',-1]]){
 test('Kasa yönü '+rotation,()=>{
  const c={};Queue.prototype.face106({rotation},c);
  assert.deepEqual(c,{direction,facing});
 });
}
test('Arkadan ödeme ek kol çizmez',()=>{
 let strokes=0;
 const g={scale(){},drawImage(){},stroke(){strokes++}};
 const s={time:{now:100},textures:{exists:k=>!k.startsWith('pose105'),get:()=>({getSourceImage:()=>({width:100,height:160})}),createCanvas:()=>({getContext:()=>g,refresh(){}})}};
 for(const k of ['classic-cashier-male-back-left','customer-four-daily-back-right'])pose105(s,k,'pay');
 assert.equal(strokes,0);
});
test('Süpürge 3 karo boyunca her karede ilerler ve kiri alır',()=>{
 let tick;
 const p=toIso(.5,.5);
 const art={active:true,x:p.x,y:p.y+16,setPosition(x,y){Object.assign(this,{x,y});return this},setDepth(){return this}};
 const dirt={active:true,gridX:3,gridY:0};
 const item={type:'cleaner10',art10:art,gridX:0,gridY:0,power10:{until:Date.now()+99999}};
 const s={events:{on(k,f){tick=f},once(){}},placement:{items:[item],isOccupied:()=>false},buildSystem:{},cleaningSystem:{dirt:[dirt],cleanDirt(d){d.active=false}},tweens:{killTweensOf(){}}};
 drive105(s);
 for(let i=0;i<53;i++){const x=art.x;tick(i*20,20);assert.ok(art.x>x)}
 assert.equal(dirt.active,false);s.buildSystem.active=true;tick(1100,16);assert.equal(art.x,p.x);
});
test('Görevler bittiğinde üç yeni hedef sabit kalır',()=>{
 const q={claimedQuests:new Set(QuestConfig.quests.map(q=>q.id)),claimedDaily:new Set(QuestConfig.dailyQuests.map(q=>q.id)),getMetrics:()=>({customers:21,products:11,sales:123})};
 const a=available106(q,QuestConfig,1);assert.equal(a.length,3);
 q.getMetrics=()=>({customers:42,products:12,sales:456});
 assert.equal(available106(q,QuestConfig,1)[0].q.target,40);
 q.claimedQuests.add(a[0].q.id);assert.equal(available106(q,QuestConfig,1)[0].q.target,60);
});
test('Kampanya zaman halkası',()=>assert.deepEqual([120,60,0,-1].map(n=>ring106(n,120)),[1,.5,0,0]));
test('Dört reyon ve 16 açı',()=>{
 registerOriginalShelfCatalog();
 const rows=OriginalShelfCatalog.filter(c=>c.id.endsWith('106'));assert.equal(rows.length,4);
 for(const {id} of rows){
  assert.ok(ProductData[id].sellPrice>0);assert.equal(FurnitureData[id].originalSprite,id);
  for(let r=0;r<4;r++)assert.equal(readFileSync('public/assets/shelves/'+id+'-'+r+'.png').readUInt32BE(),0x89504e47);
 }
});
import MarketWalls from '../src/world/MarketWalls.js';
import {wallLayout} from '../src/systems/WallLayout.js';
test('Kapı açılınca her iki duvarda da giriş boş kalır, kapanınca duvar geri gelir',()=>{
 const old={...wallLayout.door};
 try{
  for(const side of ['right','left']){
   Object.assign(wallLayout.door,{side,position:4,width:2});
   const p=side==='right'?toIso(4,0):toIso(0,4);
   let count=0;
   const walls={graphics:{clear(){}},drawWindow(){},drawWall(a){if(a.x===p.x&&a.y===p.y)count++}};
   walls.open106=true;MarketWalls.prototype.draw.call(walls);assert.equal(count,0);
   walls.open106=false;MarketWalls.prototype.draw.call(walls);assert.equal(count,1);
  }
 }finally{Object.assign(wallLayout.door,old)}
});
