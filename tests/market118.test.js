import test from 'node:test';
import assert from 'node:assert/strict';
import {toggleScreen118} from '../src/visuals/Screen118.js';
import {readFileSync} from 'node:fs';
import {FurnitureData} from '../src/data/FurnitureData.js';
import {shelfLimit} from '../src/systems/ShelfLimit117.js';
import {registerExpandedCatalog} from '../src/data/ExpandedCatalog.js';
import {registerOriginalShelfCatalog} from '../src/data/OriginalShelfCatalog.js';
import {registerProduceDisplays} from '../src/data/ProduceDisplays.js';
registerExpandedCatalog();
registerOriginalShelfCatalog();
registerProduceDisplays();
test('Seviye 1: boş yer olsa bile yeni reyon satın alınamaz, eski reyon geri konabilir',()=>{
 const src=readFileSync('src/systems/PlacementSystem.js','utf8');
 const Placement=Function('shelfLimit','FurnitureData','return '+src.slice(src.indexOf('class PlacementSystem')))(shelfLimit,FurnitureData);
 const p=Object.create(Placement.prototype);
 Object.assign(p,{items:[],scene:{buildSystem:{active:true},input:{},showMessage(){},furnitureInventory:{has:()=>true}},preview:{clear(){}},economy:{level:1,canAfford:()=>true},rules:{canPlace:()=>true},drawPreview(){},getGrid:()=>({x:1,y:1})});
 assert.equal(p.select('bakery'),false);
 p.selectedType='bakery';
 assert.equal(p.canPlace(1,1),false);
 assert.equal(p.selectStored('bakery'),true);
 assert.equal(p.canPlace(1,1),true);
 assert.equal(p.select('checkout'),true);
 assert.equal(p.canPlace(1,1),true);
});
test('Tam ekran tarayıcı menülerini gizlemeyi ister ve tekrar basıldığında kapanır',async()=>{
 let options;
 const root={requestFullscreen(o){options=o;document.fullscreenElement=root}};
 globalThis.document={documentElement:root,exitFullscreen(){this.fullscreenElement=null}};
 try {
  await toggleScreen118();
  assert.equal(options.navigationUI,'hide');
  await toggleScreen118();
  assert.equal(document.fullscreenElement,null);
  delete root.requestFullscreen;
  root.webkitRequestFullscreen=()=>{document.webkitFullscreenElement=root};
  await toggleScreen118();
  assert.equal(document.webkitFullscreenElement,root);
 }finally{delete globalThis.document}
});
