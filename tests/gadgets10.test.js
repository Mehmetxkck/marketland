import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {boosts,week,newState,action10,isOn,clean10,machines} from '../src/systems/Gadgets10.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import {counters998,counterPath998} from '../src/config/Catalog998.js';
import {AttractionData} from '../src/data/AttractionData.js';
const scene=()=>({
 economy:{money:0,cash:8,earn(n){this.money+=n;return true},spendCash(n){if(this.cash<n)return false;this.cash-=n;return true}},
 shopperCardSystem:{amount:100,addCards(n){this.amount+=n;return true}},
 deliveryCardSystem:{amounts:{product:0,quickDelivery:20},addCards(k,n){this.amounts[k]+=n;return true}},
 saveSystem:{save(){return true}},placement:{items:[]}
});
const item=type=>({type,power10:newState(type,0)});
test('4 cihaz, 34 otomat ve 28 kasa yönü',()=>{
 const paths=new Set();
 for(const [id,[,views]] of Object.entries(boosts)){
    assert.equal(FurnitureData[id].price,100000);
    views.forEach(k=>paths.add('assets/models10/'+k+'.webp'));
 }
 assert.equal(machines.length,34);
 machines.forEach(([,views],i)=>{
    assert.equal(AttractionData['auto10_'+i].category,'coinop');
    views.forEach(k=>paths.add('assets/models10/'+k+'.webp'));
 });
 for(let r=0;r<4;r++){
    paths.add('assets/models10/checkout-'+r+'.webp');
    for(const key of Object.keys(counters998))paths.add(counterPath998(key,r));
 }
 assert.equal(paths.size,180);
 for(const path of paths)assert.ok(existsSync(new URL('../public/'+path,import.meta.url)),path);
});
test('Kart ağacı 30 dakika, üç kart türü ve çift tıklama',()=>{
 const s=scene(),i=item('cardTree10');
 action10(i,s,1799999,()=>0);
 assert.equal(s.shopperCardSystem.amount,100);
 for(let n=1;n<=3;n++){
    action10(i,s,n*1800000,()=>n/3-.1);action10(i,s,n*1800000,()=>0);
 }
 assert.equal(s.shopperCardSystem.amount,101);
 assert.equal(s.deliveryCardSystem.amounts.quickDelivery,21);
 assert.equal(s.deliveryCardSystem.amounts.product,1);
});
test('Jeton şelalesi saatlik tek ödül, çevrim dışı birikim yok',()=>{
 const s=scene(),i=item('cascade10');
 action10(i,s,3599999);assert.equal(s.economy.money,0);
 action10(i,s,3600000);action10(i,s,3600000);
 assert.equal(s.economy.money,5000);
 action10(i,s,2*86400000);assert.equal(s.economy.money,10000);
});
test('7 günlük şarj bedelleri ve yetersiz bakiye',()=>{
 for(const type of Object.keys(boosts)){
    const s=scene(),i=item(type);
    action10(i,s,week);
    assert.equal(i.power10.until,2*week);
    assert.equal(type==='cleaner10'?s.shopperCardSystem.amount:type==='hotspot10'?s.deliveryCardSystem.amounts.quickDelivery:s.economy.cash,0);
    action10(i,s,2*week);assert.equal(i.power10.until,2*week);
 }
});
test('Çevrim dışı temizleme şarj süresiyle sınırlı',()=>{
 const s=scene();s.placement.items.push(item('cleaner10'));
 s.cleaningSystem={dirt:Array.from({length:5},()=>({active:true})),cleanDirt(x){x.active=false}};
 assert.equal(clean10(s,week+50000,week-8000),2);
 assert.equal(clean10(s,week+50001),0);
});
test('Depoda güçlendirme kapalı, süre kayıttan sonra devam eder',()=>{
 const s=scene(),i=JSON.parse(JSON.stringify(item('hotspot10')));
 assert.equal(isOn(s,i.type,0),false);s.placement.items.push(i);
 assert.ok(isOn(s,i.type,week-1));assert.ok(!isOn(s,i.type,week));
});
test('Kayıt hatasında ödül ve şarj geri alınır',()=>{
 const s=scene(),i=item('cascade10');s.saveSystem.save=()=>false;
 action10(i,s,3600000);assert.equal(s.economy.money,0);assert.equal(i.power10.next,3600000);
 action10(i,s,week);assert.equal(s.economy.cash,8);assert.equal(i.power10.until,week);
});
