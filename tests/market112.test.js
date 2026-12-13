import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {carry112} from '../src/visuals/Bag112.js';
import MarketSurroundings from '../src/visuals/MarketSurroundings.js';
const source=name=>readFileSync('src/'+name+'.js','utf8');
test('Çanta iki yönde eli izler, sepet boşalınca gizlenir',()=>{
 let n=0;
 const pic={setOrigin(){return this},setDisplaySize(){return this},setPosition(x,y){this.x=x;this.y=y;return this},setDepth(z){this.z=z;return this},setFlipX(f){this.f=f;return this},setVisible(v){this.v=v;return this}};
 const c={scene:{textures:{exists:()=>true},add:{image(){n++;return pic}}},basket:[],facing:1};
 carry112(c,80,100,1);assert.equal(n,0);
 c.basket.push(1);carry112(c,80,100,1);assert.deepEqual([pic.x,pic.y,pic.v],[96,71,true]);
 c.facing=-1;c.direction='back';carry112(c,80,102,1);assert.deepEqual([pic.x,pic.f,pic.z],[64,true,1.1]);
 c.basket=[];carry112(c,80,100,1);assert.equal(pic.v,false);assert.equal(n,1);
});
test('Envanterden iki eşya art arda yerleştirilebilir',()=>{
 const src=source('systems/PlacementSystem');
 const methods=src.slice(src.indexOf('    placeStored('),src.lastIndexOf('}'));
 const P=Function('Furniture','AttractionData','return class P{'+methods+'}')(class {},{});
 let count=2,visible=false,updated=0;
 const p=Object.assign(new P(),{items:[],preview:{clear(){}},canPlace:()=>true,scene:{
 buildSystem:{active:true},buildUI:{panel:{classList:{remove(k){visible=k==='hidden'}}},refresh(){updated++}},
 furnitureInventory:{has:()=>count>0,remove:()=>count-->0},showMessage(){}}});
 for(let i=0;i<2;i++){
 p.inventorySelection=true;p.selectedType='chair';assert.ok(p.placeStored(i,1));
 assert.equal(p.selectedType,null);assert.ok(p.scene.buildSystem.active && visible);
 }
 assert.equal(updated,2);assert.equal(count,0);assert.equal(p.items.length,2);
 assert.doesNotMatch(source('ui/BuildUI'),/selectStored.*classList.add/);
});
test('Çiçeklikler kaldırılır, kaldırım ve giriş korunur',()=>{
 let n=0;const inc=()=>n++;
 MarketSurroundings.prototype.draw.call({graphics:{clear(){}},drawSidewalk:inc,drawEntrancePath:inc,drawCurb:inc});
 assert.equal(n,3);
});
