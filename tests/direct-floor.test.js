import test from 'node:test';
import assert from 'node:assert/strict';
import {stroke,installBrush98} from '../src/ui/Decor98.js';
import {allowed,lay} from '../src/systems/DirectFloor.js';
import {handleFloorTileClick} from '../src/ui/FloorTileCatalogUI.js';
import FloorTool from '../src/visuals/FloorTilePlacement.js';
import {resetFloorTiles,getFloorTileId,getFloorTileStock,purchaseFloorTiles} from '../src/systems/FloorTileSystem.js';
let eco;
test.beforeEach(()=>{
    resetFloorTiles();
    eco={money:1000,cash:5,level:20,spend(n){if(n>this.money)return false;this.money-=n;return true},
        spendCash(n){if(n>this.cash)return false;this.cash-=n;return true}};
});
test('Seçim ve önizleme ücretsiz, mağaza açık kalır',()=>{
    let started;
    const ui={mode:'build',build:{active:true,scene:{floorTilePlacement:{start(...a){started=a}}}},refresh(){}};
    handleFloorTileClick(ui,{target:{closest:()=>({dataset:{source:'coins',tile981:'wood'}})}});
    assert.deepEqual(started,['wood','coins']);assert.equal(ui.mode,'build');
    assert.equal(allowed(1,1,'wood','coins',eco),true);assert.equal(eco.money,1000);
});
test('Eski karo geri alınır, aynı konum ve sınır dışı ücretsiz',()=>{
    assert.ok(lay(1,1,'wood','coins',eco));
    assert.equal(lay(1,1,'wood','coins',eco),false);
    assert.equal(lay(-1,1,'wood','coins',eco),false);
    assert.equal(getFloorTileStock('classic'),1);assert.equal(eco.money,750);
    assert.equal(getFloorTileId(1,1),'wood');
});
test('Sürükleme bütçeyi aşmaz ve ikinci kez ödeme almaz',()=>{
    eco.money=760;
    const b=stroke(false,'wood','coins',eco);
    b.pass({x:0,y:0});b.pass({x:4,y:0});b.pass({x:0,y:0});
    assert.equal(getFloorTileStock('classic'),3);assert.equal(eco.money,10);
    assert.equal(getFloorTileId(3,0),'classic');
});
test('Envanter ve mağaza birbirinden bağımsız',()=>{
    purchaseFloorTiles(eco,'wood',1);
    lay(0,1,'wood','coins',eco);assert.equal(getFloorTileStock('wood'),1);
    assert.ok(lay(0,2,'wood','inventory',eco));assert.equal(eco.money,500);
    assert.equal(lay(0,3,'wood','inventory',eco),false);assert.equal(eco.money,500);
});
test('Kilitli karo ve geçersiz ödeme',()=>{
    eco.level=1;assert.equal(lay(0,1,'wood','coins',eco),false);
    assert.equal(lay(0,1,'pavement','cash',eco),false);
    assert.equal(lay(0,1,'pavement','other',eco),false);
    assert.equal(eco.money,1000);assert.equal(getFloorTileStock('classic'),0);
});
test('Banknot ancak açıkça seçilirse harcanır',()=>{
    assert.equal(lay(0,1,'neon','coins',eco),false);assert.equal(eco.cash,5);
    assert.ok(lay(0,1,'neon','cash',eco));assert.equal(eco.cash,3);
});
test('Katalogdan gerçek fırça ile yerleştirme ve Esc',t=>{
    const win=globalThis.window,doc=globalThis.document;
    t.after(()=>{globalThis.window=win;globalThis.document=doc});
    const canvas={getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};
    globalThis.window={addEventListener(k,cb){this[k]=cb}};
    globalThis.document={elementFromPoint:()=>canvas};
    let saves=0;
    const b={active:true,economy:eco,subscribe(){},clearSelection(){}};
    const ui={mode:'build',category:'floor',build:b,panel:{classList:{contains:()=>false,remove(){}}},refresh(){}};
    const s=b.scene={buildSystem:b,buildUI:ui,input:{on(){},off(){}},game:{canvas},scale:{width:100,height:100},
        events:{once(){}},add:{graphics:()=>({clear(){},setDepth(){}})},placement:{cancel(){}},
        floor:{draw(){}},cameras:{main:{getWorldPoint:(x,y)=>({x,y})}},saveSystem:{save(){saves++}},
        wallpaperPlacement:{start(){},stop(){}}};
    s.floorTilePlacement=new FloorTool(s);
    installBrush98(s);
    handleFloorTileClick(ui,{target:{closest:()=>({dataset:{source:'coins',tile981:'wood'}})}});
    assert.equal(eco.money,1000);
    const e={button:0,pointerId:1,target:canvas,clientX:0,clientY:32,preventDefault(){},stopImmediatePropagation(){}};
    window.pointerdown(e);window.pointerup(e);
    assert.equal(getFloorTileId(0,0),'wood');assert.equal(eco.money,750);
    assert.equal(ui.mode,'build');assert.equal(saves,1);
    window.keydown({key:'Escape'});assert.equal(s.floorTilePlacement.active,false);
});
