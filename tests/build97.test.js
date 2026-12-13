import test from 'node:test';
import assert from 'node:assert/strict';
import {sellStored,installDrag97} from '../src/ui/BuildDrag97.js';
import Build from '../src/systems/BuildSystem.js';
import Inventory from '../src/systems/FurnitureInventory.js';
function state(){
    const inv=new Inventory();
    const s={furnitureInventory:inv,economy:{money:100,earn(n){this.money+=n;return true},updateUI(){}},
        saveSystem:{save:()=>true},showMessage(){},inventory:{getFurnitureStorageKey:()=> 'fruit',getAvailableSpace:()=>0}};
    const item={type:'fruit',gridX:2,gridY:2,width:1,height:1,rotation:0,data:{width:1,height:1},draw(){},destroy(){}};
    const p=s.placement={items:[item]};
    const b=Object.assign(Object.create(Build.prototype),{active:true,scene:s,placement:p,refreshHighlight(){},notify(){},highlight:{clear(){}},customers:{entrance:{x:0,y:0}},selected:item});
    return {inv,s,item,p,b};
}
test('Envanter satışı tek adet düşer ve çift ödemeyi engeller',()=>{
    const {s,inv}=state();inv.add('fruit');
    assert.equal(sellStored(s,'fruit',50),true);
    assert.equal(sellStored(s,'fruit',50),false);
    assert.equal(s.economy.money,150);
});
test('Kayıt başarısız olursa satış geri alınır',()=>{
    const {s,inv}=state();inv.add('fruit',2);s.saveSystem.save=()=>false;
    assert.equal(sellStored(s,'fruit',50),false);
    assert.equal(inv.getQuantity('fruit'),2);assert.equal(s.economy.money,100);
});
for(const mode of ['dolu depo','sipariş','serbest'])test('Envantere kaldırma / '+mode,()=>{
    const {b,item,p,inv}=state();
    if(mode==='dolu depo')item.stock=12;
    if(mode==='sipariş')item.orders=[{}];
    const ok=mode==='serbest';
    assert.equal(b.storeSelected(),ok);
    assert.equal(inv.getQuantity('fruit'),Number(ok));assert.equal(p.items.length,Number(!ok));
});
test('Dolu kareye taşınmaz ve boş konuma kimliği korunarak taşınır',()=>{
    const {b,p,item}=state();p.items.push({...item,gridX:3});
    b.moveSelected(3,2);assert.equal(item.gridX,2);
    b.moveSelected(4,2);assert.equal(item.gridX,4);assert.equal(p.items[0],item);
});
test('Dönüşte çakışma engellenir',()=>{
    const {b,p,item}=state();item.width=item.data.width=2;
    p.items.push({...item,gridY:3});b.rotateSelected();assert.equal(item.rotation,0);
    p.items.pop();b.rotateSelected();assert.equal(item.height,2);
});
test('Sürükleme olayları ve Esc',t=>{
    const {b,p,s,inv,item}=state();
    const node=()=>({classList:{contains:()=>false,toggle(){},add(){},remove(){}},style:{},append(){},cloneNode:node,setAttribute(){},closest:()=>null,addEventListener(k,f){this[k]=f}});
    const canvas=node(),box=node(),panel=node(),card=node(),win=node();
    const old=[globalThis.window,globalThis.document];
    t.after(()=>{[globalThis.window,globalThis.document]=old});
    globalThis.window=win;globalThis.document={body:node(),createElement:node,elementFromPoint:x=>x===9?box:canvas};
    panel.querySelector=k=>k==='#cb-inventory-tab'?box:node();panel.contains=el=>el===card;box.contains=el=>el===box;
    card.closest=()=>card;card.dataset={buy:'fruit'};
    Object.assign(s,{events:{once(){},on(){}},game:{canvas},scale:{width:100,height:100},cameras:{main:{}}});
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100});
    b.getGrid=g=>g;b.drawHighlight=()=>{};
    let buys=0,restores=0;
    Object.assign(p,{getItemAt:()=>item,select(k){this.selectedType=k},selectStored(k){this.selectedType=k;this.inventorySelection=true},
        cancel(){this.selectedType=null;this.inventorySelection=false},drawPreview(){},preview:{clear(){}},canPlace:x=>x<50,
        place(){this.inventorySelection?restores++:buys++;this.cancel();return true}});
    const event=(target,x)=>({target,button:0,pointerId:1,clientX:x,clientY:2,preventDefault(){},stopImmediatePropagation(){}});
    const ui={build:b,panel,refresh(){}};
    installDrag97(ui,()=>'<img>');
    function drag(target,x,esc=false){
        win.pointerdown(event(target,target===canvas?2:80));
        win.pointermove(event(target,x));
        if(esc)win.keydown({key:'Escape'});
        win.pointerup(event(target,x));
        assert.equal(ui.hold97,false);
    }
    drag(card,60);drag(card,5,true);assert.equal(buys,0);
    drag(card,5);assert.equal(buys,1);
    drag(canvas,9);assert.equal(inv.getQuantity('fruit'),1);
    card.dataset={stored:'fruit'};drag(card,5);assert.equal(restores,1);assert.equal(buys,1);
});
