import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ProductData} from '../src/data/ProductData.js';
import {StarterFurniture} from '../src/systems/StarterMarket.js';
import {shelfLimit} from '../src/systems/ShelfLimit117.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import {registerExpandedCatalog} from '../src/data/ExpandedCatalog.js';
import {registerOriginalShelfCatalog} from '../src/data/OriginalShelfCatalog.js';
import {registerProduceDisplays} from '../src/data/ProduceDisplays.js';
registerExpandedCatalog();
registerOriginalShelfCatalog();
registerProduceDisplays();
const initial = [...StarterFurniture];
const extra = {type:'bakery'};
test('Başlangıç ve her iki seviyede ek bir reyon',()=>{
 for(let level=1;level<=20;level++){
   const items=[...initial];
   const limit=2+Math.floor(level/2);
   for(let n=2;n<=limit;n++){
     assert.deepEqual(shelfLimit('bakery',items,level),{used:n,limit,next:2*(limit-1),full:n===limit});
     items.push(extra);
   }
 }
});
test('Eski kayıt ve envantere kaldırma',()=>{
 const items=[...initial,extra,extra];
 assert.equal(shelfLimit('books',items,1).next,6);
 items.pop();items.pop();items.pop();items.shift();
 assert.equal(shelfLimit('books',items,1).full,false);
});
test('Reyon dışındaki eşyalar kotaya girmez',()=>{
 for(const type of ['checkout','decor103_70','ecommerce','auto10_0','plant'])
   assert.equal(shelfLimit(type,initial,1),null);
});
const src=readFileSync('src/systems/PlacementSystem.js','utf8');
const Placement=Function('shelfLimit','FurnitureData','return '+src.slice(src.indexOf('class PlacementSystem')))(shelfLimit,FurnitureData);
test('Satın alma ve envanter aynı kotayı uygular, reddedilen işlem harcama yapmaz',()=>{
 const p=Object.create(Placement.prototype);
 Object.assign(p,{items:initial,preview:{clear(){}},scene:{buildSystem:{active:true},showMessage(){},furnitureInventory:{has:()=>true,remove:()=>assert.fail()}},economy:{level:1,canAfford:()=>true,spend:()=>assert.fail()},rules:{canPlace:()=>true}});
 assert.equal(p.select('bakery'),false);
 assert.equal(p.selectStored('bakery'),false);
 for(const stored of [false,true]){
   p.selectedType='bakery';p.inventorySelection=stored;
   assert.equal(p.place(1,1),false);
   p.economy.level=2;
   assert.equal(p.canPlace(1,1),true);
   p.items=[...initial,extra];
   assert.equal(p.place(1,1),false);
   p.economy.level=1;p.items=initial;
 }
});
