// ML10.4

// ML10.2

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stroke} from '../src/ui/Decor98.js';
import {getWallpaperStock,resetWallpapers,applyWallpaper} from '../src/systems/WallpaperSystem.js';
import {wallLayout,restoreWallLayout,serializeWallLayout} from '../src/systems/WallLayout.js';
import {WallDecorationData} from '../src/config/WallDecorationData.js';
import {storeWall999,placeWall999,purchaseDecoration} from '../src/systems/WallDecorationSystem.js';
import Inventory from '../src/systems/FurnitureInventory.js';
import Renderer from '../src/visuals/WallDecorationRenderer.js';
import Placement from '../src/visuals/WallDecorationPlacement.js';
const eco=()=>({money:1000,level:20,cash:4,canAfford(n){return this.money>=n},spend(n){if(!this.canAfford(n))return false; this.money-=n;return true},spendCash(n){if(this.cash<n)return false;this.cash-=n;return true}});
test('Duvar kâğıdı yalnızca yeni ve geçerli bölümlerde ücretli',()=>{
 resetWallpapers();
 const e=eco(), brush=stroke(true,'cream','coins',e);
 assert.equal(e.money,1000);
 assert.equal(brush.pass(null),0);
 assert.equal(brush.pass({side:'right',section:0}),1);
 assert.equal(brush.pass({side:'right',section:2}),2);
 assert.equal(brush.pass({side:'right',section:0}),0);
 assert.equal(applyWallpaper('right',0,'cream','coins',e),false);
 assert.equal(e.money,400);
 assert.equal(getWallpaperStock('classic'),3);
 assert.equal(getWallpaperStock('cream'),0);
 assert.equal(applyWallpaper('right',1,'classic'),true);
 assert.equal(e.money,400);
});
test('Duvar aksesuarı depoya kaldırılır, kayıt sonrası ücretsiz yerleşir',()=>{
 const old=serializeWallLayout(), e=eco(),inv=new Inventory();
 try{
 const type='wall998_w63';
 assert.ok(purchaseDecoration(e,type,'right',0));
 assert.equal(e.cash,2);
 const item=wallLayout.decorations.at(-1);
 assert.ok(storeWall999(inv,item));
 assert.equal(storeWall999(inv,item),false);
 const next=new Inventory();assert.ok(next.restore(inv.serialize()));
 assert.equal(placeWall999(next,type,'left',2),false);
 assert.equal(next.getQuantity(type),1);
 assert.ok(placeWall999(next,type,'left',0));
 assert.equal(next.getQuantity(type),0);
 assert.equal(placeWall999(next,type,'right',0),false);
 assert.equal(e.cash,2);
 assert.equal(e.money,1000);
 }finally{restoreWallLayout(old)}
});
test('Televizyon boyutları, giyinme kabini ve tablolar',()=>{
 function size(type,w=220,h=320){
 const s={width:w,height:h,setOrigin(){},setScale(x,y=x){this.w=w*x;this.h=h*y},setPosition(){},setFlipX(){},scene:{textures:{exists:()=>true,get:()=>({getSourceImage:()=>({width:294,height:480})})}}};
 Renderer.prototype.fit998(s,{type,width:2,side:'right',position:0});
 return s;
 }
 assert.ok(size('wall998_w02').w<size('wall998_w03').w);
 assert.ok(size('painting').h>70);
 assert.ok(Math.abs(size('wall998_w15',70).h-96*480/294*.7)<.01);
 assert.equal(WallDecorationData.wall998_w60.price,20000);
});
test('İnşa modunda sadece aksesuarın üstüne tıklayınca düzenleme açılır',()=>{
 const old=serializeWallLayout();
 try{
 assert.ok(purchaseDecoration(eco(),'clock','right',0));
 const item=wallLayout.decorations.at(-1);
 const sprite={visible:true,getBounds:()=>({contains:(x,y)=>x===30&&y===10})};
 const tool={scene:{placement:{},buildSystem:{active:true},walls:{wallDecorationRenderer:{sprites:new Map([[item.id,sprite]])}},cameras:{main:{getWorldPoint:(x,y)=>({x,y})}}},prepare:()=>true,updateStatus(){}};
 assert.equal(Placement.prototype.selectAt999.call(tool,{x:20,y:10}),false);
 assert.ok(Placement.prototype.selectAt999.call(tool,{x:30,y:10}));
 assert.equal(tool.selected,item);
 }finally{restoreWallLayout(old)}
});
import {registerExpandedCatalog} from '../src/data/ExpandedCatalog.js';
import {registerOriginalShelfCatalog} from '../src/data/OriginalShelfCatalog.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
test('Kırtasiye ve kayıtlı eski reyonları 1×2',()=>{
    registerExpandedCatalog();registerOriginalShelfCatalog();
    for(const id of ['books','stationery']){
        const {width,height}=FurnitureData[id];
        assert.deepEqual([width,height],[1,2]);
    }
});
test('Dolu yerde ve bakiye yetersizken ödeme yapılmaz',()=>{
    const e=eco(),cash=e.cash;
    assert.equal(purchaseDecoration(e,'wall998_w63','right',2),false);
    assert.equal(e.cash,cash);
    assert.equal(purchaseDecoration(e,'wall998_w60','right',0),false);
    assert.equal(e.money,1000);
});




