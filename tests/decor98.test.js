import test from 'node:test';
import assert from 'node:assert/strict';
import {stroke,quote98,pay98,installBrush98} from '../src/ui/Decor98.js';
import {GameConfig as C} from '../src/config/GameConfig.js';
import {resetFloorTiles,purchaseFloorTiles,getFloorTileStock,getFloorTileId,syncFloorTiles} from '../src/systems/FloorTileSystem.js';
import {resetWallpapers,purchaseWallpaper,getWallpaperStock,getWallpaperId,syncWallSections} from '../src/systems/WallpaperSystem.js';
import Build from '../src/systems/BuildSystem.js';
let eco;
test.beforeEach(()=>{
    C.mapWidth=C.mapHeight=10;
    resetFloorTiles();resetWallpapers();
    eco={level:12,money:10000,canAfford(n){return n<=this.money},spend(n){if(!this.canAfford(n))return false;this.money-=n;return true},addXP(){}};
});
const at=x=>({x,y:1});
const wall=(section,side='left')=>({side,section});
test('Hızlı sürüklemede aradaki karolar doluyor, geri dönüşte stok değişmiyor',()=>{
    purchaseFloorTiles(eco,'wood',6);
    const price=eco.money,b=stroke(false,'wood');
    assert.equal(b.pass(at(0)),1);assert.equal(b.pass(at(4)),4);
    assert.equal(b.pass(at(0)),0);assert.equal(b.stock(),1);
    assert.equal(getFloorTileStock('classic'),5);assert.equal(price,eco.money);
});
test('Stok bittiğinde durur',()=>{
    purchaseFloorTiles(eco,'wood',2);const b=stroke(false,'wood');
    b.pass(at(0));b.pass(at(4));assert.equal(b.stock(),0);assert.equal(getFloorTileId(2,1),'classic');
});
test('Alan dışına çıkış hayali bağlantı kurmaz',()=>{
    purchaseFloorTiles(eco,'wood',4);const b=stroke(false,'wood');
    b.pass(at(0));b.pass(null);b.pass(at(4));assert.equal(b.stock(),2);
    assert.equal(stroke(false,'wood').pass(at(4)),0);
});
test('Sağ ve sol duvar aynı bölüm numarasıyla ayrılır',()=>{
    purchaseWallpaper(eco,'cream',8);const b=stroke(true,'cream');
    b.pass(wall(4));b.pass(wall(0));b.pass(wall(3));b.pass(wall(3,'right'));
    assert.equal(b.stock(),2);assert.equal(getWallpaperStock('classic'),6);
    assert.equal(getWallpaperId('right',0),'classic');
});
function build(){
    const b=Object.create(Build.prototype);
    Object.assign(b,{customers:{},economy:eco,active:true,maxMapSize:30,expansionCount:0,notify(){},scene:{
        floor:{draw:syncFloorTiles},walls:{draw:syncWallSections,graphics:{clear(){}}},
        showMessage(){},productUI:{refresh(){}},saveSystem:{n:0,save(){this.n++;return true}}
    }});
    return b;
}
for(const direction of ['width','height'])test('Genişletme için tek ödeme ve kayıt '+direction,()=>{
    const b=build(),q=quote98(b,direction);
    assert.equal(eco.money,10000);assert.equal(pay98(b,q),true);assert.equal(pay98(b,q),false);
    assert.equal(eco.money,8500);assert.equal(b.scene.saveSystem.n,1);
    assert.equal(C.mapWidth,q.x);assert.equal(C.mapHeight,q.y);
});
test('Eski fiyat, yetersiz bakiye ve üst sınır',()=>{
    const b=build(),q=quote98(b,'height');
    b.expansionCount++;assert.equal(pay98(b,q),false);
    b.expansionCount--;eco.money=0;assert.equal(pay98(b,q),false);
    C.mapHeight=30;assert.equal(quote98(b,'height'),null);
    assert.equal(b.scene.saveSystem.n,0);
});
test('Sürükleme sonunda tek kayıt, miktar bittiğinde menüye dönüş',t=>{
    const a=globalThis.window,d=globalThis.document;
    t.after(()=>{globalThis.window=a;globalThis.document=d});
    const canvas={getBoundingClientRect:()=>({width:100,height:100,left:0,top:0})};
    globalThis.window={addEventListener(k,fn){this[k]=fn}};
    globalThis.document={elementFromPoint:()=>canvas};
    const b=build(),s=b.scene,tool=()=>({active:false,start(){},stop(){this.active=false},getTarget:point=>point,preview:{clear(){}},updateStatus(){}});
    Object.assign(s,{floorTilePlacement:tool(),wallpaperPlacement:tool(),buildSystem:b,game:{canvas},scale:{width:100,height:100},events:{once(){}},input:{off(){}},buildUI:{panel:{classList:{remove(){}}},refresh(){}}});
    purchaseFloorTiles(eco,'wood',3);installBrush98(s);
    Object.assign(s.floorTilePlacement,{selected:'wood',active:true});
    const e={button:0,buttons:1,pointerId:1,target:canvas,clientX:0,clientY:1,preventDefault(){},stopImmediatePropagation(){}};
    window.pointerdown(e);e.clientX=4;window.pointermove(e);window.pointerup(e);window.blur();
    assert.equal(s.saveSystem.n,1);assert.equal(s.floorTilePlacement.active,false);
    assert.equal(getFloorTileStock('classic'),3);
});
import {getWallSectionAt} from '../src/utils/WallHitTest.js';
test('Duvarın üst kenarındaki gerçek tıklama alanı',()=>{
    for(const sign of [-1,1]){
        const y=16-C.wallHeight;
        assert.equal(getWallSectionAt(32*sign,y-1),null);
        assert.equal(getWallSectionAt(32*sign,y+1).section,0);
    }
});
