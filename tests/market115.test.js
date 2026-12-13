import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FurnitureData as f} from '../src/data/FurnitureData.js';
import {boosts,machines} from '../src/systems/Gadgets10.js';
import {stands109,apply109} from '../src/config/Play109.js';
const read=name=>readFileSync('src/'+name+'.js','utf8');
const source=read('systems/PlacementSystem');
const method=(a,b)=>source.slice(source.indexOf('    '+a+'('),source.indexOf('    '+b+'(',source.indexOf('    '+a+'(')));
const methods=Function('FurnitureData','return ({'+method('getSize','isOccupied')+','+method('canPlace','drawPreview')+'})');
test('Dört güçlendirici hem mağazada hem envanterde 20. seviyede açılır',()=>{
 assert.equal(Object.keys(boosts).length,4);
 for(const selectedType of Object.keys(boosts)){
  for(const level of [19,20,21])for(const inventorySelection of [false,true]){
   const state={...methods(f),selectedType,inventorySelection,scene:{},economy:{level,canAfford:()=>true},rules:{canPlace:()=>true}};
   assert.equal(state.canPlace(0,0),level>=20);
  }
 }
});
test('Gazete dört yönde de tek hücre kaplar, kırtasiye değişmez',()=>{
 const a={shelf:{},stationery:{width:1,height:2}},p={shelf:{}};
 for(const row of stands109)if(row[5]){a[row[5]]={width:1,height:2};p[row[5]]={}}
 apply109(a,p);
 for(let rotation=0;rotation<4;rotation++)assert.deepEqual(methods(a).getSize.call({selectedType:'books',rotation}),{width:1,height:1});
 assert.deepEqual(a.stationery,{width:1,height:2});
});
test('34 otomatın her yönünde görüntü %130, taban aynı',()=>{
 const code=read('visuals/Gadgets10');
 const draw=Function('toIso','return '+code.slice(code.indexOf('function draw10('),code.indexOf('\n}',code.indexOf('function draw10('))+2))((x,y)=>({x,y}));
 assert.equal(machines.length,34);
 for(let n=0;n<machines.length;n++)for(let rotation=0;rotation<4;rotation++){
  const type='auto10_'+n,data=f[type],{width,height}=data;
  const art={width:125+rotation*50,height:240,setTexture(){return this},setScale(v){this.scale=v;return this},setPosition(x,y){this.x=x;this.y=y;return this},setDepth(){return this}};
  const item={type,data,width,height,rotation,scene:{},gridX:0,gridY:0,graphics:{clear(){}},art10:art,label:art,updateLabel(){}};
  const original=Math.min((width+height)*31/art.width,(width===2?110:96)/art.height);
  draw(item);
  assert.equal(art.scale,1.3*original);
  assert.deepEqual([item.width,item.height],[width,height]);
 }
});
