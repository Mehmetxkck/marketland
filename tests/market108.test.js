import test from 'node:test';
import assert from 'node:assert/strict';
import {rows108,balance108} from '../src/config/Play108.js';
import {face108} from '../src/visuals/Motion105.js';
import {readFileSync} from 'node:fs';
test('İlk sayfa ve seviye sırası',()=>{
 const f={},p={},c={newspaper:{sellPrice:5}};
 for(const [id] of rows108){f[id]={};p[id]={}}
 p.books.productId='newspaper';
 f.auto10_0={machine10:true};
 balance108(f,p,c);
 assert.equal(f.auto10_0.price,30000);
 assert.equal(c.newspaper.requiredLevel,1);
 assert.equal(c.newspaper.sellPrice,5);
 assert.deepEqual(rows108.slice(0,6).map(([id])=>id),['bakery','product:fresh_fruit','books','fruit','jar-display','icecek106']);
 for(let n=1;n<rows108.length;n++){
  assert.ok(rows108[n][2]>=rows108[n-1][2]);
  assert.ok(rows108[n][1]>=rows108[n-1][1]);
 }
});
test('Dört robot görünümü',()=>{
 const frames=[];
 const r={sprite:{setTexture:k=>frames.push(k)}};
 for(const [x,y] of [[0,-1],[0,1],[-1,0],[1,0]])face108(r,x,y);
 assert.deepEqual(frames,['m10-b00','m10-b01','m10-b02','m10-b03']);
});
test('Görev penceresi',()=>{
 const css=readFileSync('src/visuals/Hud106.css','utf8');
 assert.ok(css.includes('margin:auto!important'));
 assert.ok(!css.includes('dialog button:first-child'));
 assert.ok(css.includes('footer>button[data-skip]'));
});
