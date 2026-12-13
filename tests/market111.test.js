import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {greeting111,welcome111} from '../src/visuals/Welcome111.js';
test('Kayıtlı markette karşılama açılmaz',()=>{
 assert.equal(greeting111("Mehmet's Store"),'Merhaba Mehmet, ben Lisa!');
 welcome111({saveSystem:{}});
});
test('Yeni markette Lisa bir kez açılır, onaydan sonra kontrol geri gelir',()=>{
 let shown=0,saved=0;
 const title={classList:{add(){}}},btn={};
 const dialog={setAttribute(){},querySelector:q=>q==='h2'?title:btn,addEventListener(_,f){this.end=f},showModal(){shown++},close(){this.end()},remove(){}};
 globalThis.document={createElement:()=>dialog,body:{append(){}}};
 globalThis.localStorage={getItem:()=>'Deniz'};
 try{
 const s={input:{enabled:true},saveSystem:{newMarket111:true,save(){saved++}}};
 welcome111(s);welcome111(s);
 assert.equal(shown,1);assert.equal(s.input.enabled,false);
 assert.equal(title.textContent,'Merhaba Deniz, ben Lisa!');
 btn.onclick();assert.equal(saved,1);assert.equal(s.input.enabled,true);
 }finally{delete globalThis.document;delete globalThis.localStorage}
});
test('İki yönde de aynı ok görselleri ve boyutları',()=>{
 const build=readFileSync('src/ui/BuildUI.js','utf8'),css=readFileSync('src/visuals/Layout111.css','utf8');
 for(const dir of ['left','first'])assert.equal(build.split("icon('arrow-"+dir+"')").length,3);
 assert.match(css,/scaleX\(-1\)/);assert.match(css,/height:65px/);assert.match(css,/height:43px/);
});
