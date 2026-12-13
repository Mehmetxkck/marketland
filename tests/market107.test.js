import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {shelf107,step107,stock107,balance107,pack107} from '../src/config/Play107.js';
import {QuestConfig} from '../src/config/QuestConfig.js';
import {available106} from '../src/config/Play106.js';
import {registerOriginalShelfCatalog} from '../src/data/OriginalShelfCatalog.js';
import {ProductData,getSupplierOffer,registerOriginalSuppliers} from '../src/data/ProductData.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import Inventory from '../src/systems/InventorySystem.js';
registerOriginalShelfCatalog();registerOriginalSuppliers();
for(const key of ['kitap106','et106','stationery','bottle-display','mixer','seafood','sut106','ice107','frame107','icecek106']){
 test('Yerleşim ve dört açı '+key,()=>{
 const seen=new Set();
 for(let r=0;r<4;r++){
  const longX=(r%2===0)!==(key==='stationery');
  const {frame,flip}=shelf107(key,r,longX?2:1,longX?1:2);seen.add(frame);
  const bases=key==='icecek106'?[1,1,1,2]:['seafood','sut106','ice107','frame107'].includes(key)?[2,1,2,1]:[2,1,1,2];
  assert.equal(flip?3-bases[frame]:bases[frame],longX?2:1);
 }
 assert.equal(seen.size,4);
 });
}
for(const id of ['ice107','frame107']){
 test('Dolu ve boş stok '+id,()=>{
  assert.equal(FurnitureData[id].startsEmpty,true);
  for(let i=0;i<4;i++){
   const sizes=['','-empty'].map(s=>readFileSync('public/assets/shelves/'+id+s+'-'+i+'.png').readUInt32BE(16));
   assert.deepEqual(sizes,[300,300]);
  }
  assert.equal(ProductData[id].suppliers.length,3);
 });
}
test('Dergi ve oyun siparişlerinde ikinci indirim uygulanmaz',()=>{
 const inv=new Inventory();
 assert.equal(inv.getAvailableSpace('product:magazine'),1500);
 assert.equal(inv.getAvailableSpace('computer'),1300);
 for(const [k,name,cost,n,xp] of [['product:magazine','janice',175,17,20],['product:magazine','laura',4729,417,1076],['product:magazine','bernard',12502,988,2351],['computer','rupert',956,16,33],['computer','janice',18632,298,1364],['computer','eric',54654,838,4742]]){
  const o=getSupplierOffer(k,name);assert.deepEqual([o.cost,o.quantity,o.xp],[cost,n,xp]);assert.ok(o.profit>0);
 }
});
test('İlk görev, stok, ödül ve yeniden açma',()=>{
 const src=readFileSync('src/systems/QuestSystem.js','utf8').replace(/^import .*$/gm,'').replace('export default class','class');
 const Quest=new Function('step107','QuestConfig',src+';return QuestSystem')(step107,QuestConfig);
 const q=Object.create(Quest.prototype),scene={showMessage(){},questSystem:q,placement:{items:[{type:'ice107'}]}};
 let coins=0,xp=0;
 Object.assign(q,{scene,claimedDaily:new Set(),claimedQuests:new Set(),checkDailyReset(){},refresh(){},economy:{earn:n=>coins+=n,addXP:n=>xp+=n}});
 const first=QuestConfig.quests.find(x=>x.name==='Soğuk Tatlı 1');
 assert.equal(q.getProgress(first),1);assert.equal(q.claimQuest(first.id),false);
 stock107(scene,scene.placement.items[0],20);
 assert.equal(q.claimQuest(first.id),true);assert.equal(q.claimQuest(first.id),false);
 assert.deepEqual([coins,xp],[10000,500]);
 assert.ok(!available106(q,QuestConfig,3).some(x=>x.q.id===first.id));
});
test('Paket satın alımı ve yetersiz bakiye',()=>{
 let cash=5,amount=0;
 const s={economy:{spendCash:n=>cash>=n?(cash-=n,true):false},deliveryCardSystem:{addCards:(t,n)=>Boolean(amount+=n)},saveSystem:{save(){}}};
 assert.ok(pack107(s));assert.equal(pack107(s),false);assert.deepEqual([cash,amount],[0,15]);
});
test('Satış fiyatları ve lüks bağımsız',()=>{
 const f={checkout:{price:400},kitap106:{price:1000},decor103_65:{price:500,luxuryPoints:15}};
 balance107(f,{});
 assert.deepEqual([f.checkout.price,f.checkout.luxuryPoints,f.kitap106.price,f.decor103_65.price,f.decor103_65.luxuryPoints],[450000,4,27500,10000,15]);
});
test('Sebze tedarikçileri ve depoda ayrılan miktar',()=>{
 const inv=new Inventory();
 assert.equal(getSupplierOffer('fruit','rupert').cost,194);
 assert.equal(getSupplierOffer('fruit','janice').unlock107,6);
 assert.equal(getSupplierOffer('fruit','eric').unlock107,10);
 assert.equal(inv.getCapacity('fruit'),3000);
 assert.ok(inv.reserve(703,'fruit'));
 assert.equal(inv.getAvailableSpace('fruit'),2297);
 assert.ok(!inv.reserve(2298,'fruit'));
});
test('Dondurma görev sırası ve seviye kilidi',()=>{
 const q={claimedQuests:new Set(),claimedDaily:new Set(),scene:{}};
 const list=l=>available106(q,QuestConfig,l).map(x=>x.q.name).filter(n=>n.startsWith('Soğuk Tatlı'));
 assert.deepEqual(list(2),[]);
 assert.deepEqual(list(3),['Soğuk Tatlı 1']);
 q.claimedQuests.add('supply107-ice107');
 assert.deepEqual(list(3),['Soğuk Tatlı 2']);
 q.claimedQuests.add('cold2');
 assert.deepEqual(list(3),['Soğuk Tatlı 3']);
});
import {applyOrderMastery,recordOrder} from '../src/systems/OrderMastery.js';
import {getProductSupplier} from '../src/data/ProductCatalog.js';
test('Eski ürünlerde kurulu ustalık hesabı korunur',()=>{
 const supplier=getProductSupplier('newspaper','janice');
 const actual=getSupplierOffer('books','janice');
 const original=applyOrderMastery('books',{...supplier,productId:'newspaper'},5);
 for(const k of ['quantity','cost','xp','profit'])assert.equal(actual[k],original[k]);
});
test('Yıldızlı siparişte miktar ve deneyim artarken fiyat sabit kalır',()=>{
 const key='product:magazine';
 recordOrder(key,62500);
 const actual=getSupplierOffer(key,'janice');
 assert.equal(actual.cost,175);
 assert.ok(actual.quantity>17 && actual.xp>20);
 assert.equal(actual.profit,actual.quantity*18-175);
});
