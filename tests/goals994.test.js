// ML10.2

import test from 'node:test';
import assert from 'node:assert/strict';
import {start,expire,deliver,choose,restore,award,day,quest} from '../src/systems/Goals994.js';
import {pixel994,label99} from '../src/visuals/ShelfHints99.js';
import FurnitureInventory from '../src/systems/FurnitureInventory.js';
import {ECommerceConfig} from '../src/config/ECommerceConfig.js';
const types=['fruit','bakery','books'];
function fixture(){
 const m={active:true,orders:[],completedOrders:0,totalSales:0},stock={fruit:15,bakery:10,books:8};
 const scene={time:{now:500},placement:{items:[m]},questSystem:{claimedQuests:new Set()},furnitureInventory:new FurnitureInventory()};
 let n=0;
 const sys={scene,placement:scene.placement,getMachines:()=>scene.placement.items,
 make:type=>({id:++n,type,quantity:10,revenue:100,xp:25}),
 inventory:{removeStock(k,v){if(stock[k]<v)return false;stock[k]-=v;return true}},
 economy:{money:0,earn(n){this.money+=n},addXP(){}},
 statistics:{totalRevenue:0,productsSold:0,expiredOrders:0,completedOrders:0,generatedOrders:0}};
 return {sys,m,stock,scene};
}
test('Kiosk 1x1 ve 10. seviye',()=>{const c=ECommerceConfig.machine;assert.deepEqual([c.width,c.height,c.requiredLevel],[1,1,10])});
test('Üç farklı hedef ve ortak 24 saat',()=>{
 const {sys,m}=fixture();
 assert.equal(sys.statistics.end994,undefined);
 assert.equal(start(sys,m,['fruit','fruit','books'],0),false);
 assert.ok(start(sys,m,types,123));assert.equal(sys.statistics.end994,86400123);
 assert.equal(new Set(m.orders.map(o=>o.expiresAt)).size,1);
 assert.equal(start(sys,m,types,400),false);assert.equal(sys.statistics.end994,86400123);
 assert.deepEqual(new Set(choose([...types,'a','b'],new Set(types))),new Set(types));
});
test('Stok fazlası kalır, eksik ürün ve çift teslim engellenir',()=>{
 const {sys,m,stock}=fixture();start(sys,m,types,0);
 assert.ok(deliver(sys,m,1,1));assert.equal(stock.fruit,5);
 assert.equal(deliver(sys,m,1,2),false);assert.equal(deliver(sys,m,3,2),false);
 assert.equal(stock.books,8);assert.equal(sys.economy.money,100);
 assert.ok(deliver(sys,m,2,3));stock.books+=2;assert.ok(deliver(sys,m,3,4));
 assert.equal(m.orders.length,0);assert.equal(sys.statistics.end994,0);assert.equal(sys.statistics.completedOrders,3);
});
test('Yeniden açınca süre sıfırlanmaz, bitince yeni tur bekler',()=>{
 const {sys,m}=fixture();start(sys,m,types,100);
 restore(sys,day);assert.equal(sys.statistics.end994,day+100);
 assert.equal(deliver(sys,m,1,day+100),false);assert.ok(expire(sys,m,day+100));
 assert.equal(m.orders.length,0);assert.equal(sys.statistics.end994,0);
});
test('Eski makineler ve ayrılmış ürünler kaybolmaz',()=>{
 const {sys,m,scene,stock}=fixture();
 scene.placement.items.push({...m,orders:[{...sys.make('fruit'),status:'preparing'}],destroy(){this.active=false}});
 restore(sys,100);restore(sys,101);
 assert.equal(sys.economy.money,2500);assert.equal(sys.getMachines().length,1);assert.ok(scene.questSystem.claimedQuests.has(quest));
 m.orders=sys.statistics.queue994.splice(0);sys.statistics.end994=200;
 assert.ok(deliver(sys,m,1,150));assert.equal(stock.fruit,15);
});
test('Tek ödül ve aynı beğeninin tekrar kullanılmaması',()=>{
 const {sys}=fixture();sys.statistics.completedOrders=3;
 assert.ok(award(sys,1));assert.equal(award(sys,1),'');assert.equal(award(sys,2),'');assert.equal(sys.economy.money,15000);
});
test('Şeffaf kenar, ters görsel ve Kırtasiye adı',()=>{
 const sp={getBounds:()=>({x:10,y:10,width:4,height:4,contains:()=>true}),texture:{getSourceImage:()=>({width:4,height:4})},frame:{},scene:{textures:{getPixelAlpha:x=>x===0?0:255}}};
 assert.equal(pixel994(sp,{x:10,y:11}),false);sp.flipX=true;assert.ok(pixel994(sp,{x:10,y:11}));
 assert.equal(label99({type:'books'}),'Kırtasiye');
});
import {readFileSync} from 'node:fs';
import {QuestConfig} from '../src/config/QuestConfig.js';
const read=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
test('10. seviyenin altında verilemez, tekrar alınamaz ve ikinci kiosk eklenemez',()=>{
 const Class=Function('QuestConfig','return class '+read('systems/QuestSystem').split('export default class ')[1])(QuestConfig);
 const {scene}=fixture(),q=Object.create(Class.prototype);
 Object.assign(scene,{saveSystem:{save(){return true}},ecommerceSystem:{getMachineCount:()=>0},showMessage(){}});
 Object.assign(q,{economy:{level:9},scene,claimedQuests:new Set(),checkDailyReset(){},getMetrics(){return {level:this.economy.level}},refresh(){}});
 scene.economy=q.economy;assert.equal(q.claimQuest(quest),false);q.economy.level=10;assert.ok(q.claimQuest(quest));
 assert.equal(q.claimQuest(quest),false);assert.equal(scene.furnitureInventory.add('ecommerce'),false);
 assert.equal(scene.furnitureInventory.getQuantity('ecommerce'),1);
});
test('Üçlü hedefler yalnızca etkinleştirme ile başlar, aktifken tıklamak saati yenilemez',()=>{
 const {sys,scene,m}=fixture();
 scene.buildSystem={};scene.saveSystem={save(){}};scene.showMessage=()=>{};
 sys.arrow={};sys.open=()=>{};sys.economy.level=10;sys.inventory.isValidProduct=()=>true;
 assert.equal(m.orders.length,0);
 const run=Function('start','choose','ProductData','FurnitureData','getProduct','return class '+read('systems/ECommerceSystem').replaceAll('import.meta.env.BASE_URL',"''").split('export default class ')[1])(start,choose,Object.fromEntries(types.map(t=>[t,{}])),Object.fromEntries(types.map(t=>[t,{capacity:10}])),()=>({sellPrice:10}));
 run.prototype.activate.call(sys,m);assert.equal(m.orders.length,3);
 const first=sys.statistics.end994;sys.statistics.end994-=100;
 run.prototype.activate.call(sys,m);assert.equal(sys.statistics.end994,first-100);
});


