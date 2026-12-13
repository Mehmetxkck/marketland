import {ProductCatalog as catalog} from '../src/data/ProductCatalog.js';import {getProductIdFromStorageKey as lookup} from '../src/data/ProductIdentity.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {wiki110,apply110,key110} from '../src/config/Play110.js';
import {ProductData as p,getSupplierOffer as offer} from '../src/data/ProductData.js';
import {orderProgress,recordOrder} from '../src/systems/OrderMastery.js';
const f={};
for(const row of Object.values(wiki110).flat()){
 const k=key110(row[0]);f[k]={originalSprite:'test'};const productId=lookup(k);p[k]={productId,suppliers:catalog[productId]?.suppliers};
}
f.other={originalSprite:'test',width:2,height:1};p.other={sellPrice:30};
apply110(f,p,catalog);
test('36 reyon ve örnek fiyatlar',()=>{
 assert.equal(Object.keys(f).length,37);
 assert.deepEqual([f.books.price,f.books.capacity,f.books.luxuryPoints,p.books.sellPrice],[5000,2500,33,5]);
 assert.equal(p.ice107.sellPrice,8);assert.equal(f.other.price,95000);
 for(const k of Object.keys(f))for(const s of p[k].suppliers){
  const o=offer(k,s.id);assert.ok(o.profit>0&&o.quantity<=f[k].capacity);
 }
});
test('Su ısıtıcısı ve teslimatlar',()=>{
 const k='stand109_11';assert.equal(f[k].requiredLevel,25);
 for(const [id,d,n,c] of [['janice',3600,80,3380],['laura',43200,502,20818],['bernard',172800,1412,61556]]){
 const o=offer(k,id);assert.deepEqual([o.duration,o.quantity,o.cost,o.profit],[d,n,c,n*59-c]);
 }
 assert.equal(orderProgress(k).target,2100);
});
test('Pantolon teslimatı, seviye sınırları ve ustalık',()=>{
 const k='stand109_99',o=offer(k,'rupert');
 assert.deepEqual([o.cost,o.quantity,o.profit,o.duration],[538,18,272,240]);
 assert.equal(offer(k,'laura').unlock107,30);assert.equal(offer(k,'bernard').unlock107,34);
 recordOrder(k,1000);assert.equal(offer(k,'rupert').quantity,20);
});
