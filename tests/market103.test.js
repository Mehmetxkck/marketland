// ML10.4

import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {decor103,draw103,fit103} from '../src/config/Decor103.js';
import {registerExpandedCatalog} from '../src/data/ExpandedCatalog.js';
import {registerOriginalShelfCatalog} from '../src/data/OriginalShelfCatalog.js';
import {FurnitureData as f} from '../src/data/FurnitureData.js';
import {DecorationData as d} from '../src/data/DecorationData.js';
import {applyFurnitureFootprints} from '../src/config/FurnitureFootprints.js';
import {handleWallpaperClick} from '../src/ui/WallpaperCatalogUI.js';
import {paperKey103} from '../src/world/Paper103.js';
registerExpandedCatalog();registerOriginalShelfCatalog();applyFurnitureFootprints();
test('106 dekorasyon ve görseller',()=>{
 assert.equal(new Set(decor103.map(r=>r.key)).size,106);
 for(const {key} of decor103){
  assert.ok(f[key].price>0&&d[key].luxuryPoints>0);
  assert.ok(existsSync('public/assets/models10/'+key+'.webp'));
 }
});
test('Dekorasyonların her iki yönü',()=>{
 for(const data of decor103)for(let rotation=0;rotation<4;rotation++){
 const a={width:100,height:180,setOrigin(){return this},setScale(s){assert.ok(s>0);return this},setPosition(){return this},setDepth(){return this},setFlipX(b){assert.equal(b,!!(rotation%2));return this}};
 draw103({...data,data,rotation,type:data.key,gridX:2,gridY:3,scene:{add:{image:()=>a}},graphics:{clear(){}},stockLabel:{setVisible(){}}},{x:3,y:4});
 }
});
test('Kırtasiye 1×2 ve market rafı 2×1',()=>{
 for(const k of ['books','stationery','shelf'])assert.deepEqual([f[k].width,f[k].height],k==="shelf"?[2,1]:[1,2]);
});
test('Dar alanda kayıtlı raf taşınır',()=>{
 const i={type:'books',gridX:3,gridY:2,width:2,height:1,draw(){}};
 fit103([i],{canPlace:(x,y,w)=>x+w<=4},4,4);
 assert.deepEqual([i.gridX,i.gridY],[2,2]);
});
test('Duvar kâğıdı paneli açık kalır',()=>{
 for(const mode of ['build','inventory']){
 let removed=false,source;
 const ui={mode,panel:{classList:{remove:k=>removed=k==='hidden'}},build:{active:true,scene:{wallpaperPlacement:{start:(id,s)=>{source=s;return true}}}}};
 assert.ok(handleWallpaperClick(ui,{target:{closest:()=>({dataset:{paper999:'paper102_1'}})}}));
 assert.ok(removed);assert.equal(source,mode==='inventory'?'inventory':'coins');
 }
});
test('Duvar yüzeyi tam genişlikte ve önbellekte',()=>{
 const calls=[];let cached=false;
 const textures={exists:k=>k.startsWith('ml102')||cached,get:()=>({getSourceImage:()=>({width:90,height:256})}),createCanvas:()=>({getContext:()=>({drawImage:(...a)=>calls.push(a)}),refresh:()=>cached=true})};
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(90*256*4).fill(255)})})})};
 try{
 for(let n=0;n<2;n++)paperKey103({textures},'w002');
 assert.equal(calls.length,128);
 calls.forEach((a,x)=>assert.deepEqual(a.slice(5),[x,Math.floor(x/2),1,301]));
 }finally{delete globalThis.document}
});


