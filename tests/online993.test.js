import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installAlerts} from '../src/visuals/Alerts991.js';
import {getProduct} from '../src/data/ProductData.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import {resolveProductImage} from '../src/data/ProductImages.js';
import {productNameTR} from '../src/visuals/ProductTurkish.js';
import {catalogTR} from '../src/visuals/CatalogTR.js';
const src=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
test('Kamera kesirli hareketleri bir kare içinde izlenir',t=>{
 const prev=globalThis.document;t.after(()=>globalThis.document=prev);
 let el;
 globalThis.document={body:{append(v){el=v}},createElement:()=>({style:{},setAttribute(){},addEventListener(){},remove(){}})};
 let offset=0,render;
 const s={time:{now:0},cleaningSystem:{robot:{battery:0,position:{x:140,y:150},art993:{displayHeight:49}}},placement:{items:[]},scale:{width:800,height:600},
 game:{canvas:{getBoundingClientRect:()=>({left:0,top:0,width:800,height:600})}},
 cameras:{main:{zoom:1,getWorldPoint:()=>({x:offset,y:0})}},events:{on(k,f){assert.equal(k,'render');render=f},off(){}}};
 const stop=installAlerts(s,()=>true);render();assert.equal(el.style.left,'140px');
 offset=1.25;s.time.now=8;render();assert.equal(el.style.left,'138.75px');stop();
});
test('Kiosk ve robot için dört yön ve yeni artı dosyası',()=>{
 for(const file of ['plus.png',...[0,1,2,3].flatMap(i=>['robot'+i+'.png','kiosk'+i+'.png'])]){
  const b=readFileSync(new URL('../public/assets/machines993/'+file,import.meta.url));assert.equal(b.readUInt32BE(16),512);
 }
});
test('Kiosk kartında depo, süre, tedarik ve teslim durumu',()=>{
 const body=src('visuals/Online993').split('const fmt=')[1].split('export function open993')[0];
 const card=Function('getProduct','resolveProductImage','FurnitureData','productNameTR','catalogTR','base','const fmt='+body+';return card')(getProduct,resolveProductImage,FurnitureData,productNameTR,catalogTR,'/');
 let stock=1;
 const sys={inventory:{getStock:()=>stock},canAcceptOrder:()=>true,getRemainingTime:()=>69900};
 const o={type:'fruit',id:3,quantity:10,revenue:90,status:'pending'},m={isWorking:()=>false};
 const html=()=>card(sys,m,o);
 assert.match(html(),/Sebze/);assert.doesNotMatch(html(),/19:25:00/);assert.match(html(),/Tedarik Et/);
 stock=20;assert.match(html(),/Teslim Et/);
 o.status='done';assert.match(html(),/Tamamlandı/);
});
test('Kiosk aynı görsel nesnesini dört yönde kullanır ve satışta kaldırır',()=>{
 const body=src('entities/ECommerceMachine').split('export default class ')[1];
 const Machine=Function('ECommerceConfig','toIso','return class '+body)({machine:{width:2,height:1}},()=>({x:10,y:20}));
 const mock=()=>({setOrigin(){return this},setVisible(){},setDisplaySize(){return this},setDepth(){return this},setPosition(){return this},clear(){},destroy(){this.removed=true},setTexture(key){this.texture={key}}});
 const s={time:{now:0},add:{graphics:mock,text:mock,image(x,y,key){return {...mock(),texture:{key}}}}};
 const k=new Machine(s,1,2),icon=k.kiosk993;
 for(let i=0;i<4;i++){k.rotation=i;k.draw();assert.equal(icon.texture.key,'kiosk993-'+i)}
 k.destroy();assert.ok(icon.removed);
});
