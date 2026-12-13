import test from 'node:test';
import assert from 'node:assert/strict';
import {enabled99,label99,offer99,pending99,installShelfHints99} from '../src/visuals/ShelfHints99.js';
const stand=id=>({type:'fruit',productId:'vegetables',deliveryStandId:id,stock:0,data:{capacity:20},width:1,height:1,gridX:1,gridY:2});
const scene=()=>({delivery:{orders:[]},luxurySystem:{getPoints:()=>120},placement:{items:[]},inventory:{getFurnitureStorageKey:()=> 'fruit'}});
test('Boş ve dolu reyon ayrımı',()=>{
    const a=stand('a'),s=scene();
    assert.ok(offer99(s,a));a.stock=1;assert.equal(offer99(s,a),false);
    a.type='checkout';a.stock=0;assert.equal(offer99(s,a),false);
});
test('Lüks kilidi ve sarı artı üst üste gelmez',()=>{
    const s=scene();s.luxurySystem.getPoints=()=>0;
    assert.equal(offer99(s,stand('a')),false);
});
test('Ürün adı reyonun atanan ürününü izler',()=>{
    const a=stand('a');assert.equal(label99(a),'Sebze');
    a.productId='fresh_fruit';assert.equal(label99(a),'Meyve');
});
test('Sipariş yalnızca ilgili reyonu etkiler',()=>{
    const s=scene(),a=stand('a'),b=stand('b');
    const o={type:'fruit',targetStandId:'b',status:'delivering'};s.delivery.orders.push(o);
    assert.ok(offer99(s,a));assert.equal(offer99(s,b),false);
    assert.equal(pending99(s,b),'Sipariş yolda');
    o.status='ready';assert.equal(pending99(s,b),'Teslimat hazır');
    o.status='damaged';assert.equal(pending99(s,b),'Hasarlı teslimat');
    o.type='books';assert.ok(offer99(s,b));
});
test('İnşa, kart ve depo seçimi gizler',()=>{
    for(const state of [{buildSystem:{active:true}},{buildSystem:{pending:true}},{classicWarehouseUI:{pickKey:'fruit'}},{shopperCardSystem:{active:true}},{deliveryCardSystem:{activeCard:'quick'}}]){
        assert.equal(enabled99({...scene(),...state}),false);
    }
});
test('Simge seçimi, satış, kamera ölçeği ve temizleme',t=>{
    const old=[globalThis.window,globalThis.document];
    t.after(()=>{[globalThis.window,globalThis.document]=old});
    const canvas={addEventListener(){},removeEventListener(){}};
    globalThis.window=canvas;globalThis.document={createElement:()=>({children:[],remove(){}}),body:{append(){}}};
    const s=scene(),a=stand('a'),b=stand('b');b.gridX=5;s.placement.items=[a,b];
    const marks=[];
    function sprite(){return {setDepth(){return this},setVisible(v){this.visible=v;return this},setDisplaySize(w){this.displayWidth=w;return this},setPosition(x,y){this.x=x;this.y=y;return this},destroy(){this.removed=true}}}
    Object.assign(s,{game:{canvas},cameras:{main:{zoom:1}},events:{on(k,f){this[k]=f},off(){},once(k,f){this[k]=f}},
        add:{graphics:sprite,image(){const m=sprite();marks.push(m);return m}}});
    installShelfHints99(s);s.events.update(0);
    assert.equal(marks.length,2);assert.equal(s.orderMarker99(marks[1]),b);
    s.buildSystem={active:true};s.events.update(50);assert.equal(marks[1].visible,false);
    s.buildSystem.active=false;s.cameras.main.zoom=2;a.stock=1;s.events.update(100);
    assert.equal(marks[0].removed,true);assert.equal(marks[1].displayWidth,12);
    s.placement.items=[];s.events.update(150);assert.equal(marks[1].removed,true);
    s.events.shutdown();assert.equal(s.orderMarker99,undefined);
});
