// ML10.6

import test from 'node:test';
import assert from 'node:assert/strict';
import {CustomerData,getUnlockedCustomers,generateBudget} from '../src/data/CustomerData.js';
import {rules105,registerFun105,route105,enjoy105,points105} from '../src/config/Play105.js';
import {register103} from '../src/config/Decor103.js';
import {drive105,pose105} from '../src/visuals/Motion105.js';
import Economy from '../src/systems/EconomySystem.js';
import {DeliveryCardConfig} from '../src/config/DeliveryCardConfig.js';
import {CardConfig} from '../src/config/CardConfig.js';
import {readFileSync} from 'node:fs';
const f={},a={},d={};register103(f,d);registerFun105(f,a,d);
test('12 sınıf, sabit bütçe ve VIP',()=>{
 assert.equal(CustomerData.length,12);
 CustomerData.forEach((c,n)=>{
 assert.equal(generateBudget(c),c.maxBudget);
 assert.equal(getUnlockedCustomers(c.luxuryRequired).length,n+1);
 });
 assert.ok(CardConfig.vip.budgetMultiplier>1);
 assert.ok(rules105.stepMs>260);
});
test('14 eğlence ünitesi şarj ve lüks',()=>{
 assert.equal(Object.keys(a).length,14);
 for(const i of Object.values(a)){
 assert.equal(i.chargeDuration,32400000);assert.equal(i.budgetBonus,.10);
 assert.ok(points105(d[i.key],{data:i})>=180);
 }
});
test('Bütçe ve gelir yalnız başarılı ilk kullanımda artar',()=>{
 const eco={earn:n=>eco.money+=n,addXP:n=>eco.xp+=n,money:0,xp:0};
 const sys={totalRevenue:0,economy:eco},c={active:true,budget:100};
 const item={active:true,getRemainingCharge:()=>0,data:a.decor103_66,totalRevenue:0};
 assert.equal(enjoy105(sys,c,item),0);item.getRemainingCharge=()=>1;
 assert.equal(enjoy105(sys,c,item),10);assert.equal(enjoy105(sys,c,item),0);
 assert.deepEqual([eco.money,eco.xp,c.budget],[12,2,110]);
});
test('Robot engellerin çevresinden dolaşır',()=>{
 const start={x:0,y:0},goal=[{gridX:2,gridY:0}];
 assert.equal(route105(start,goal,3,2,x=>x===1).length,0);
 assert.equal(route105(start,goal,3,2,(x,y)=>x===1&&!y).length,5);
});
test('Robot hedefe varınca temizler ve inşaatta geri döner',()=>{
 let tick,move,n=0;
 const art={active:true,x:0,y:32,depth:2,setDepth(){return this},setPosition(){return this}};
 const robot={type:'cleaner10',art10:art,gridX:0,gridY:0,power10:{until:Date.now()+1e6}};
 const s={placement:{items:[robot],isOccupied:()=>false},time:{addEvent:e=>tick=e.callback},
 events:{once(){},on(k,f){tick=()=>f(0,100)}},buildSystem:{},tweens:{add:e=>move=e,killTweensOf(){}},
 cleaningSystem:{dirt:[{gridX:1,gridY:0,active:true}],cleanDirt(d){d.active=false;n++}}};
 drive105(s);tick();tick();assert.equal(n,0);tick();tick();assert.equal(n,1);
 s.buildSystem.active=true;tick();assert.equal(n,1);
});
test('Yürüme ve ödeme kareleri ayrı, hareketsiz poz korunur',()=>{
 const ctx=new Proxy({},{get:()=>()=>{}});
 const scene={time:{now:144},textures:{exists:k=>k==='base',get:()=>({getSourceImage:()=>({width:98,height:168})}),createCanvas:()=>({getContext:()=>ctx,refresh(){}})}};
 assert.notEqual(pose105(scene,'base','walk'),pose105(scene,'base','pay'));
 assert.equal(pose105(scene,'base',''),'base');
});
test('Seviye ödülleri ve çoklu seviye geçişi',()=>{
 const e=Object.assign(Object.create(Economy.prototype),{cash:2,money:0,level:1,requiredXP:100,xp:0,updateUI(){}});
 e.addXP(240);assert.deepEqual([e.level,e.cash,e.money],[3,4,1000]);
 for(const key of ['product','quickDelivery'])assert.equal(DeliveryCardConfig[key].rewardPerLevel,3);
});
test('Müşteri paneli açıkken sepet güncellenir',()=>{
 const code=readFileSync('src/visuals/Panels105.js','utf8').replace(/^import .*$/gm,'').replaceAll('export function','function').replace('import.meta.env.BASE_URL',"'/ '");
 const {level105,refresh105}=new Function('titles105','catalogTR','getBuildShelfImage',code+';return {level105,refresh105}')({daily:'Günlük'},s=>s,()=>null);
 const info={},btn={},c={active:true,type:{id:'daily'},basket:[],budget:50,getBasketTotal(){return this.basket.length*12}};
 const ui={customer:c,system:{canUseCard:()=>!c.shopperCardUsed},panel:{querySelector:s=>s==='.inside105'?info:btn,querySelectorAll:()=>[]}};
 refresh105(ui);assert.equal((info.innerHTML.match(/<i><\/i>/g)||[]).length,8);
 c.basket.push({type:'bread',product:{name:'Ekmek',sellPrice:12}});c.shopperCardUsed=true;
 refresh105(ui);assert.match(info.innerHTML,/bread.webp/);assert.equal(btn.disabled,true);
 assert.match(level105({level:17,unlocked:[],bonus:500}),/Seviye<br>17/);
});
