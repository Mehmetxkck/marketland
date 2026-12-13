import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {achievements997 as list,progress997,page997} from '../src/systems/Ribbons9971.js';
import {Ribbons9971 as Panel} from '../src/visuals/Ribbons9971.js';
function fixture(){
 const p=Object.create(Panel.prototype);
 const scene={customerSystem:{totalSales:100000000,decorationSpent:10000000,totalServed:100000},ecommerceSystem:{statistics:{completedOrders:0}},economy:{cash:2,earnCash(n){this.cash+=n;return true},spendCash(n){this.cash-=n}},saveSystem:{save:()=>true}};
 Object.assign(p,{scene,page:0,panel:{querySelector:()=>({scrollTop:0})}});return p;
}
test('12 hedefin 36 rozeti ulaşılabilir',()=>{
 const s={customerSystem:{totalSales:1e9,decorationSpent:1e9,totalServed:1e9,totalProductsSold:1e9},ecommerceSystem:{statistics:{completedOrders:500,productsSold:9000}},delivery:{statistics:{completedOrders:2000}},questSystem:{completedCollections:{a:20,b:30}},advertisingSystem:{statistics:{campaignsCompleted:150}},cleaningSystem:{manualCleaned:600,robotCleaned:1200},economy:{level:30}};
 assert.equal(list.length,12);assert.equal(list.reduce((n,a)=>n+progress997(s,a).earned,0),36);
});
test('Eski kayıt, eksik alan ve bozuk sayaç',()=>{
 for(const a of list)assert.equal(progress997({},a).earned,0);
 assert.equal(progress997({questSystem:{completedCollections:{a:-2,b:NaN,c:1}}},list[6]).value,1);
});
test('Tam eşikte rozet ve yeni hedef',()=>{
 const p=fixture();const st=p.scene.ecommerceSystem.statistics;
 st.completedOrders=2;assert.equal(p.getRibbonCount(),9);
 st.completedOrders=3;assert.equal(p.getRibbonCount(),10);
 assert.equal(p.getProgress(list[3]).target,30);
});
test('İlk, orta ve son sayfada dörder farklı hedef',()=>{
 const p=fixture();assert.equal(page997(-1),0);assert.equal(page997(4),2);
 for(let i=0;i<3;i++){
   p.page=i;p.render();
   const html=p.panel.innerHTML;
   assert.equal(html.split('class="ca-achievement"').length-1,4);
   assert.ok(html.includes((i+1)+' / 3'));
   list.forEach((a,j)=>assert.equal(html.includes(a.name),Math.floor(j/4)===i));
 }
});
test('Ödül yalnız bir kez verilir',()=>{
 const p=fixture();assert.equal(p.claimRookie(),false);
 p.scene.ecommerceSystem.statistics.completedOrders=3;
 assert.equal(p.claimRookie(),true);assert.equal(p.claimRookie(),false);
 assert.equal(p.scene.economy.cash,5);
});
test('Kayıt başarısız olunca ödül geri alınır',()=>{
 const p=fixture();p.scene.economy.level=5;p.scene.saveSystem.save=()=>false;
 assert.equal(p.claimRookie(),false);assert.equal(p.scene.economy.cash,2);assert.equal(p.scene.customerSystem.rookieAwardClaimed,0);
});
test('Kurdele düğmesi yeni ekrana bağlanır',()=>{
 const src=readFileSync(new URL('../src/visuals/ClassicAchievementsUI.js',import.meta.url),'utf8');
 assert.match(src,/new\s+Ribbons9971\s*\(/);
 assert.match(src,/import \{Ribbons9971\} from '\.\/Ribbons9971.js'/);
});
test('Açma, sayfalama ve kapanış',t=>{
 const prev=globalThis.document;
 let click,stop;
 const windowMock={scrollTop:0};
 globalThis.document={body:{appendChild(){}},createElement(){return {addEventListener(type,fn){click=fn},querySelector(){return windowMock},remove(){}}}};
 t.after(()=>{stop?.();globalThis.document=prev});
 const p=new Panel({economy:{},customerSystem:{},events:{once(k,fn){stop=fn}}});
 p.toggle();assert.equal(p.panel.hidden,false);
 click({target:{closest:sel=>sel==='[data-ca-page]'?{dataset:{caPage:'2'}}:null}});
 assert.match(p.panel.innerHTML,/3 \/ 3/);
 p.toggle();assert.equal(p.panel.hidden,true);
});
