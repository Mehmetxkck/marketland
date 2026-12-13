import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {frames102,floors102,papers102,frameList} from '../src/config/Surfaces102.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import Inventory from '../src/systems/FurnitureInventory.js';
import {dropFrame} from '../src/ui/Interior102.js';
import {wallLayout as l,serializeWallLayout,restoreWallLayout} from '../src/systems/WallLayout.js';
import {rewards102,award} from '../src/systems/Rewards102.js';
import {FloorTileData} from '../src/config/FloorTileData.js';
import {WallpaperCatalog} from '../src/systems/WallpaperSystem.js';
const original=serializeWallLayout();
const state=()=>({buildSystem:{active:true},placement:{isOccupied:()=>false},furnitureInventory:new Inventory(),
 economy:{level:99,money:100000,spend(n){if(n>this.money)return false;this.money-=n;return true}}});
test.beforeEach(()=>restoreWallLayout(original));
test('105 görsel, 22 açık ve kapalı kapı çifti, 26 pencere, 19 duvar kâğıdı ve 16 karo',()=>{
 const set=new Set();
 for(const [id,p] of Object.entries(papers102)){assert.equal(WallpaperCatalog[id],p);set.add(p.art)}
 for(const [id,p] of Object.entries(floors102)){assert.equal(FloorTileData[id],p);set.add(p.image.split('.')[0])}
 for(const [,v] of frameList('doors')){set.add(v.art);set.add(v.open)}
 for(const [,v] of frameList('windows'))if(v.art)set.add(v.art);
 assert.equal(set.size,105);
 for(const key of set)assert.ok(existsSync(new URL('../public/assets/'+(key[0]==='f'?'floor-tiles':'interior102')+'/'+key+'.webp',import.meta.url)),key);
});
test('Kapı değişimi, kayıt ve ücretsiz geri yerleştirme',()=>{
 const s=state(),t={side:'right',section:3},door='door102_0';
 assert.ok(dropFrame(s,{key:door},t));assert.equal(l.door.model102,door);
 assert.ok(dropFrame(s,{key:'door102_1'},t));assert.equal(s.furnitureInventory.getQuantity(door),1);
 const paid=s.economy.money;
 assert.ok(dropFrame(s,{key:door,stored:true},t));
 assert.equal(s.economy.money,paid);
 restoreWallLayout(serializeWallLayout());assert.equal(l.door.model102,door);
 assert.ok(dropFrame(s,{item:l.door},null,true));assert.ok(!l.door.model102);
 assert.equal(s.furnitureInventory.getQuantity(door),1);
});
test('Dolu giriş ve pencere çakışması ücret kesmez',()=>{
 const s=state();s.placement.isOccupied=()=>true;
 assert.equal(dropFrame(s,{key:'door102_0'},{side:'left',section:0}),false);
 assert.equal(dropFrame(s,{key:'window102_0'},{side:'left',section:1}),false);
 assert.equal(s.economy.money,100000);
});
test('Pencere ve duvar süsünü sürükle, depola, yeniden yerleştir',()=>{
 for(const key of ['window102_5','wall998_w53']){
    restoreWallLayout(original);
    const s=state(),t={side:'right',section:0},a=key.startsWith('window')?'windows':'decorations';
    assert.ok(dropFrame(s,{key},t));const paid=s.economy.money;
    assert.ok(dropFrame(s,{item:l[a].at(-1),key},{side:'left',section:0}));
    restoreWallLayout(serializeWallLayout());const i=l[a].at(-1);
    assert.equal(i.type||i.model102,key);assert.equal(i.side,'left');
    assert.ok(dropFrame(s,{item:i,key},null,true));assert.equal(s.furnitureInventory.getQuantity(key),1);
    assert.ok(dropFrame(s,{key,stored:true},t));assert.equal(s.economy.money,paid);
    assert.equal(s.furnitureInventory.getQuantity(key),0);
 }
});
test('48 ödül eşiği, erken ve yinelenen talepler',()=>{
 const s=state(),totals={coins:0,shopper:0,quickDelivery:0,product:0,xp:0};
 const sys={scene:s,statistics:{completedOrders:0},economy:{earn(n){totals.coins+=n},addXP(n){totals.xp+=n}}};
 s.shopperCardSystem={addCards(n){totals.shopper+=n}};
 s.deliveryCardSystem={addCards(k,n){totals[k]+=n}};
 assert.deepEqual(rewards102.map(r=>r[0]),[3,6,12,20,25,32,43,60,66,72,84,100,109,118,133,160,169,178,193,220,229,238,253,280,289,297,313,340,352,364,392,440,452,463,492,540,551,564,592,640,652,664,692,740,752,764,792,840]);
 rewards102.forEach(([n],i)=>{
    sys.statistics.completedOrders=n-1;assert.equal(award(sys,i+1),'');
    sys.statistics.completedOrders=n;assert.ok(award(sys,i+1));assert.equal(award(sys,i+1),'');
 });
 assert.equal(s.furnitureInventory.getTotal(),12);
 for(const {type} of s.furnitureInventory.getEntries())assert.ok(FurnitureData[type].prize102);
 assert.deepEqual(totals,{coins:420000,xp:43500,shopper:690,quickDelivery:495,product:465});
 assert.equal(award(sys,49),'');
});
import {install102} from '../src/ui/Interior102.js';
test('Alt menünün sol, orta ve sağ kenarına sürükle, tıklayınca yerinden çıkmasın',t=>{
 const win=globalThis.window,doc=globalThis.document;
 t.after(()=>{globalThis.window=win;globalThis.document=doc});
 const handlers={},canvas={closest(){return null},getBoundingClientRect:()=>({left:0,top:0,width:900,height:700})};
 const panel={classList:{contains:()=>false,toggle(){},remove(){}},getBoundingClientRect:()=>({left:20,right:880,top:560,bottom:700})};
 globalThis.window={addEventListener(k,f){handlers[k]=f}};
 globalThis.document={body:{append(){}},elementFromPoint:()=>canvas,createElement:()=>({style:{}})};
 const s=state(),ui={build:{active:true,scene:s},panel,refresh(){}};
 const sprite={visible:true,getBounds:()=>({contains:()=>true})};
 Object.assign(s,{placement:{items:[],isOccupied:()=>false},game:{canvas},scale:{width:900,height:700},events:{once(){}},customerSystem:{},floor:{draw(){}},
 cameras:{main:{getWorldPoint:(x,y)=>({x:x-450,y:y-300})}},walls:{windowSprites:[sprite],draw(){}},
 add:{graphics:()=>({setDepth(){return this},clear(){},fillStyle(){},fillPoints(){}})}});
 install102(ui);
 const fire=(key,x,y)=>handlers[key]({button:0,pointerId:1,target:canvas,clientX:x,clientY:y,stopImmediatePropagation(){},preventDefault(){}});
 for(const x of [21,450,879]){
    restoreWallLayout(original);
    fire('pointerdown',350,225);fire('pointerup',350,225);
    assert.equal(l.windows.length,3);
    fire('pointerdown',350,225);fire('pointermove',x,650);fire('pointerup',x,650);
    assert.equal(l.windows.length,2);
 }
 assert.equal(s.furnitureInventory.getQuantity('window102_base'),3);
});
