import test from 'node:test';
import assert from 'node:assert/strict';
import {gestures} from '../src/visuals/Touch116.js';
function setup(drag=false){
 const canvas={getBoundingClientRect:()=>({left:0,top:0,width:800,height:400})};
 const cam={width:800,height:400,zoom:1,scrollX:0,scrollY:0,setZoom(v){this.zoom=v}};
 const events=[];
 const g=gestures(canvas,cam,(t,p)=>{events.push(t);return drag});
 function fire(type,id,x,y=100){
 g.handle({target:canvas,isPrimary:id===1,pointerType:'touch',type:'pointer'+type,pointerId:id,clientX:x,clientY:y,preventDefault(){},stopImmediatePropagation(){}});
 }
 return {cam,events,fire,g};
}
test('Dokunma tek işlem üretir',()=>{
 const {fire,events}=setup();fire('down',1,50);fire('up',1,50);
 assert.deepEqual(events,['pointerdown','pointerup','tap']);
});
test('Tek parmak kamerayı kaydırır, tıklama oluşturmaz',()=>{
 const {fire,events,cam}=setup();fire('down',1,10);fire('move',1,60,125);fire('up',1,60,125);
 assert.deepEqual([cam.scrollX,cam.scrollY],[-50,-25]);assert.ok(!events.includes('tap'));
});
test('İki parmak odak noktasını takip eder, sınırları aşmaz',()=>{
 const {fire,events,cam}=setup();fire('down',1,100);fire('down',2,200);fire('move',2,300);
 assert.equal(cam.zoom,2);assert.equal(cam.scrollX+400+(200-400)/cam.zoom,150);
 fire('move',2,500);assert.equal(cam.zoom,2);
 fire('move',2,110);assert.equal(cam.zoom,.5);
 fire('up',2,110);fire('move',1,120);fire('up',1,120);assert.deepEqual(events,[]);
});
test('İkinci parmak gelince sürükleme iptal olur',()=>{
 const {fire,events}=setup(true);fire('down',1,20);fire('move',1,60);fire('down',2,200);fire('up',2,200);fire('up',1,60);
 assert.deepEqual(events,['pointerdown','pointermove','pointercancel']);
});
test('Eşya sürüklenince kamera sabit kalır',()=>{
 const {fire,events,cam}=setup(true);fire('down',1,10);fire('move',1,110);fire('up',1,110);
 assert.deepEqual(events,['pointerdown','pointermove','pointerup']);assert.equal(cam.scrollX,0);
});
test('İptal sonrası yeni dokunuş çalışır',()=>{
 const {fire,events}=setup();fire('down',1,10);fire('cancel',1,10);fire('down',1,20);fire('up',1,20);
 assert.equal(events.filter(x=>x==='tap').length,1);
});
test('Dokunmatik ekran köprüsü tuşa, fareye ve sahne kapanışına uyum sağlar',async()=>{
 const originals=new Map(['window','navigator','document','MouseEvent','PointerEvent'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const listeners={},sent=[];
 let close;
 class E{constructor(type,o){Object.assign(this,o,{type})}}
 const mock={window:{addEventListener(k,fn){listeners[k]=fn},removeEventListener(){}},navigator:{maxTouchPoints:2},PointerEvent:E,MouseEvent:E,document:{createElement:()=>({children:[{},{}],remove(){}}),body:{append(){}}}};
 mock.window.PointerEvent=E;
 try{
 for(const k in mock)Object.defineProperty(globalThis,k,{value:mock[k],configurable:true});
 const {mobile116:install}=await import('../src/visuals/Touch116.js?bridge2');
 const canvas={style:{},getBoundingClientRect:()=>({left:0,top:0,width:800,height:400}),dispatchEvent:e=>{sent.push(e.type);return true}};
 install({game:{canvas},cameras:{main:{width:800,height:400}},events:{once(k,f){close=f},on(){},off(){}}});
 function send(type,target=canvas,pointerType='touch'){listeners[type]({type,target,pointerType,pointerId:1,isPrimary:true,clientX:20,clientY:44,stopImmediatePropagation(){},preventDefault(){}})}
 send('pointerdown',{});send('pointerdown',canvas,'mouse');assert.equal(sent.length,0);
 send('pointerdown');send('pointerup');
 assert.deepEqual(sent,['pointerdown','pointerup','mousemove','mousedown','mouseup']);
 close();send('pointerdown');send('pointerup');assert.equal(sent.length,5);
 }finally{for(const [k,v] of originals){if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}}
});
