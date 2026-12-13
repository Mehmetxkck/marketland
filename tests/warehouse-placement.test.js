import test from 'node:test';
import assert from 'node:assert/strict';
import Inventory from '../src/systems/InventorySystem.js';
import {moveWarehouseStock as move} from '../src/systems/StockTransfers.js';
const k='product:fresh_fruit';
function setup(){
    const inventory=new Inventory();
    inventory.addStock(k,20);
    inventory.reserve(11,k);
    const items=['fresh_fruit','fresh_fruit','vegetables'].map(productId=>({
        type:'fruit',productId,data:{capacity:10},stock:3,draw(){}
    }));
    return {inventory,placement:{items},saveSystem:{save:()=>true}};
}
test('Only the second stand receives stock',()=>{
    const s=setup(), a=s.placement.items;
    assert.equal(move(s,k,a[1]),7);
    assert.deepEqual(a.map(i=>i.stock),[3,10,3]);
    assert.equal(s.inventory.getStock(k),13);
    assert.equal(s.inventory.reserved,11);
    assert.equal(move(s,k,a[1]),0);
});
for(const mode of ['wrong','removed','empty','building','failed-save']){
    test(mode,()=>{
        const s=setup(),a=s.placement.items;
        const item=mode==='wrong'?a[2]:a[1];
        if(mode==='removed')a.splice(1,1);
        if(mode==='empty')s.inventory.removeStock(k,20);
        if(mode==='building')s.buildSystem={active:true};
        if(mode==='failed-save')s.saveSystem.save=()=>false;
        const before=s.inventory.getStock(k);
        assert.equal(move(s,k,item),mode==='failed-save'?-1:0);
        assert.equal(item.stock,3);
        assert.equal(s.inventory.getStock(k),before);
        assert.equal(s.inventory.getReservedStock(k),11);
    });
}
test('No excess stock created',()=>{
    const s=setup();
    s.inventory.removeStock(k,18);
    assert.equal(move(s,k,s.placement.items[0]),2);
    assert.equal(s.inventory.getStock(k),0);
});
