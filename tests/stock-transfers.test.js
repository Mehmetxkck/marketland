import test from 'node:test';
import assert from 'node:assert/strict';
import I from '../src/systems/InventorySystem.js';
import D from '../src/systems/DeliverySystem.js';
import {sendShelfToWarehouse as store} from '../src/systems/StockTransfers.js';
const key='product:fresh_fruit';
function setup() {
    const i = new I();
    const items = ['fresh_fruit','vegetables','fresh_fruit'].map(productId=>({
        productId,type:'fruit',stock:2,data:{capacity:8},draw(){}
    }));
    const saves=[];
    const scene = {inventory:i,placement:{items},time:{addEvent(){}},
        saveSystem:{save(){saves.push([i.getStock(key),i.reserved,...items.map(x=>x.stock)]);}}};
    const d = new D(scene,{addXP(){}},i);
    d.showNotification=()=>{};
    i.addStock(key,5);
    i.reserve(16,key);
    items[0].deliveryStandId='A';
    d.orders=[{id:1,targetStandId:'A',type:key,status:'ready',quantity:16,spoilAt:Date.now()+60000}];
    return {i,d,items,scene,saves};
}
test('Only the selected shelf returns stock',()=>{
    const {scene,items,saves}=setup();
    assert.equal(store(scene,items[0],key),2);
    assert.equal(store(scene,items[0],key),0);
    assert.deepEqual(saves,[[7,16,0,2,2]]);
});
test('Warehouse respects reserved space',()=>{
    const {scene,items,i}=setup(); i.capacity=22;
    assert.equal(store(scene,items[0],key),1);
    assert.equal(store(scene,items[0],key),0);
    assert.equal(items[0].stock,1);
});
test('Wrong product is untouched',()=>{
    const {scene,items}=setup();assert.equal(store(scene,items[1],key),0);
});
test('Place only delivered stock and save overflow once',()=>{
    const {d,saves}=setup();
    assert.equal(d.placeDelivery(1).placed,6);
    assert.equal(d.placeDelivery(1).success,false);
    assert.deepEqual(saves,[[15,0,8,2,2]]);
    assert.equal(d.statistics.completedOrders,1);
});
test('No matching shelf',()=>{
    const {d,items,i}=setup();items.length=0;
    assert.equal(d.placeDelivery(1).stored,16);
    assert.equal(i.getStock(key),21);
});
test('Plenty of room leaves prior warehouse stock alone',()=>{
    const {d,i,items}=setup();items[0].data.capacity=50;
    assert.equal(d.placeDelivery(1).placed,16);
    assert.equal(i.getStock(key),5);
});
test('Invalid reservation leaves delivery and shelves intact',()=>{
    const {d,i,items}=setup();i.release(16,key);
    assert.equal(d.placeDelivery(1).success,false);
    assert.equal(items[0].stock,2);assert.equal(d.orders.length,1);
});
test('Unavailable orders cannot be placed',()=>{
    const {d,i}=setup();
    for (const state of ['delivering','damaged']) {
        d.orders[0].status=state;assert.equal(d.placeDelivery(1).success,false);
    }
    assert.equal(i.reserved,16);
});
test('Old collect action still stores the whole order',()=>{
    const {d,i}=setup();assert.ok(d.collectOrder(1).success);assert.equal(i.getStock(key),21);
});

test('Order follows the clicked second stand across move, reorder and reload',()=>{
    const {d,i,items,scene}=setup();
    d.economy={level:30,canAfford:()=>true,spend:()=>true,addXP(){}};
    const target=items[2];
    d.nextId=2;
    const result=d.placeOrder(key,'rupert',target);
    assert.ok(result.success);
    const o=result.order;
    assert.ok(o.targetStandId);
    assert.equal(o.targetStandId,target.deliveryStandId);
    target.gridX=27;
    scene.placement.items=JSON.parse(JSON.stringify(items)).map(x=>({...x,draw(){}}));
    d.orders=JSON.parse(JSON.stringify(d.orders));
    i.restoreReservations(d.orders);
    const restored=d.findOrder(o.id);
    restored.status='ready';
    restored.spoilAt=Date.now()+60000;
    const r=d.placeDelivery(o.id);
    assert.equal(r.placed,6);
    assert.equal(r.stored,o.quantity-6);
    assert.deepEqual(scene.placement.items.map(x=>x.stock),[2,2,8]);
    assert.equal(i.getStock(key),5+o.quantity-6);
    assert.equal(i.reserved,16);
});
for(const mode of ['full','sold','changed','legacy','ambiguous']){
    test('Warehouse fallback: '+mode,()=>{
        const {d,i,items}=setup();
        const target=items[0];
        if(mode==='full') target.stock=8;
        if(mode==='sold') items.shift();
        if(mode==='changed') target.productId='vegetables';
        if(mode==='legacy') delete d.orders[0].targetStandId;
        if(mode==='ambiguous') items[2].deliveryStandId='A';
        const before=items.map(x=>x.stock);
        const r=d.placeDelivery(1);
        assert.equal(r.placed,0);
        assert.equal(r.stored,16);
        assert.deepEqual(items.map(x=>x.stock),before);
        assert.equal(i.getStock(key),21);
        assert.equal(i.reserved,0);
    });
}
test('Wrong stand blocks payment',()=>{
    const {d,items,i}=setup();
    d.economy={canAfford:()=>true,spend:()=>assert.fail('charged')};
    assert.equal(d.placeOrder(key,'rupert',items[1]).success,false);
    assert.equal(i.reserved,16);
});
