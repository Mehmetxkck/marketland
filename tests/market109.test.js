import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {stands109,standKey109,apply109,art109} from '../src/config/Play109.js';
import {FloorTileData} from '../src/config/FloorTileData.js';
import {StarterFurniture} from '../src/systems/StarterMarket.js';
import {seamPoint109} from '../src/visuals/FloorTileRenderer.js';
test('Dört açı, dolu ve boş reyonlar',()=>{
 const used=new Set(),keys=new Set();
 for(const row of stands109){
  keys.add(standKey109(row));
  for(const n of row.slice(0,2))if(n){
   used.add(n);
   for(let i=0;i<4;i++)assert.ok(existsSync('public/'+art109(n,i)));
  }
 }
 assert.equal(keys.size,79);assert.equal(used.size,133);
});
test('Katalog ve eski kayıt kimlikleri',()=>{
 const f={shelf:{},electronics:{}},p={shelf:{},electronics:{}};
 for(const row of stands109)if(row[5]){f[row[5]]={};p[row[5]]={}}
 apply109(f,p);
 assert.equal(f.electronics.hiddenReplacement,true);
 assert.equal(p.shelf.name,'Zeytinyağı');
 for(const row of stands109.filter(r=>!r[5])){
  const k=standKey109(row);
  assert.ok(f[k].price>0&&p[k].sellPrice>p[k].restockPrice);
 }
});
test('Başlangıç ve on karo',()=>{
 assert.deepEqual(StarterFurniture.map(x=>x.type),['books','product:fresh_fruit','decor103_70','checkout']);
 for(let i=0;i<10;i++)assert.ok(existsSync('public/assets/floor-tiles/'+FloorTileData['tile109_'+i].image));
});
test('Komşu karoların iki kenarı aynı desen noktasını örnekler',()=>{
 for(let c=0;c<2;c++)for(let r=0;r<2;r++)for(let j=0;j<=32;j++){
  const t=j/64;
  assert.deepEqual(seamPoint109(1-t,.5+t,c,r),seamPoint109(.5-t,t,c+1,r));
  assert.deepEqual(seamPoint109(t,.5+t,c,r),seamPoint109(.5+t,t,c,r+1));
 }
});
