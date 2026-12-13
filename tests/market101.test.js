// ML10.2

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fillNow,sellOne} from '../src/systems/Vending101.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import {AttractionData} from '../src/data/AttractionData.js';
import LuxurySystem from '../src/systems/LuxurySystem.js';
import Renderer from '../src/visuals/WallDecorationRenderer.js';
const src=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
function fixture(data=FurnitureData.auto10_0){
    const item={type:'auto10_0',active:true,busy:false,loads:0,totalRevenue:0,data,draw(){}};
    const customer={active:true,budget:500,getRemainingBudget(){return this.budget}};
    const economy={money:1000,xp:0,spend(n){if(n>this.money)return false;this.money-=n;return true},earn(n){this.money+=n;return true},addXP(n){this.xp+=n;return true}};
    const sys={placement:{items:[item]},totalRevenue:0,economy,scene:{showMessage(){},saveSystem:{save(){return true}}},ui:{refresh(){}}};
    return {sys,item,customer,economy};
}
test('34 otomatın her biri satışta XP ve jeton, yerleştirmede lüks verir',()=>{
    for(let n=0;n<34;n++){
        const type='auto10_'+n, data=AttractionData[type];
        const {sys,item,customer,economy}=fixture(data);
        item.type=type;
        assert.ok(data.luxuryPoints>0);
        assert.equal(LuxurySystem.prototype.calculateFloorPoints.call(sys),data.luxuryPoints);
        assert.ok(fillNow(sys,item));
        assert.equal(economy.xp,0);
        for(let k=0;k<data.maxLoads;k++)assert.ok(sellOne(sys,customer,item));
        assert.equal(item.loads,0);
        assert.equal(sellOne(sys,customer,item),false);
        assert.equal(economy.money,1000-data.reloadCost+data.usePrice*data.maxLoads);
        assert.equal(economy.xp,data.maxLoads*data.xp);
        assert.equal(item.totalRevenue,sys.totalRevenue);
        assert.equal(customer.budget,500-item.totalRevenue);
        sys.placement.items=[];
        assert.equal(LuxurySystem.prototype.calculateFloorPoints.call(sys),0);
        assert.equal(fillNow(sys,item),false);
    }
});
test('Boş otomat tek ücretle hemen dolar, ikinci tıklamada ücret kesilmez',()=>{
    const {sys,item,economy}=fixture();
    assert.ok(fillNow(sys,item));
    assert.equal(item.loads,item.data.maxLoads);
    assert.equal(fillNow(sys,item),false);
    assert.equal(economy.money,1000-item.data.reloadCost);
});
test('Yetersiz bakiye veya kullanım sırasında dolum olmaz',()=>{
    const {sys,item,economy}=fixture();
    item.busy=true;assert.equal(fillNow(sys,item),false);
    item.busy=false;economy.money=0;assert.equal(fillNow(sys,item),false);
    assert.equal(item.loads,0);
});
test('Bütçesi yetersiz müşteriden stok ve para düşülmez',()=>{
    const {sys,item,customer,economy}=fixture();
    item.loads=1;customer.budget=0;
    assert.equal(sellOne(sys,customer,item),false);
    assert.equal(item.loads,1);assert.equal(economy.xp,0);assert.equal(economy.money,1000);
});
test('14 kabin ve kapı her iki yönde aynı görünür ölçüyü kullanır',()=>{
    for(const n of [15,16,...Array.from({length:12},(_,i)=>47+i)]){
        assert.ok(existsSync(new URL('../public/assets/cabins101/w'+n+'.webp',import.meta.url)));
        for(const side of ['left','right']){
            const sprite={width:64,height:272,setOrigin(){},setPosition(){},setFlipX(x){this.flip=x},setScale(x,y){this.w=this.width*x;this.h=this.height*y}};
            Renderer.prototype.fit998(sprite,{side,width:2,position:0,type:'wall998_w'+n});
            assert.equal(sprite.flip,side==='left');const factor=n<=53?.7:1;assert.ok(sprite.w>38*factor&&sprite.w<44*factor);assert.ok(sprite.h>145*factor);
        }
    }
});
test('Eski süpürgenin satın alma ve kayıt geri yükleme yolları kaldırıldı',()=>{
    assert.doesNotMatch(src('systems/CleaningSystem.js'),/buyRobot\(|id="buy-robot"|this\.updateRobot\(\)/);
    assert.doesNotMatch(src('systems/ExperienceSystem.js'),/data\.robot\b|cleaning\.robot\b/);
    assert.equal(FurnitureData.cleaner10.price,100000);
});


