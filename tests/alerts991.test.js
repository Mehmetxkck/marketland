import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {actionFor,activate,currentOrder,chargePercent,installAlerts} from '../src/visuals/Alerts991.js';
import {CleaningConfig} from '../src/config/CleaningConfig.js';
function fixture(){
    const a={deliveryStandId:'a'},b={deliveryStandId:'b',stock:9};
    const o={targetStandId:'b',id:42,status:'ready',type:'fruit'};
    const log=[];
    const s={placement:{items:[a,b]},inventory:{getFurnitureStorageKey:()=> 'fruit'},
        delivery:{orders:[o],placeDelivery(id){log.push(id);this.orders=[];return {success:true}}},
        classicShipmentUI:{deliveryDetail:{open(id){log.push('open'+id)}}}};
    return {a,b,o,s,log};
}
test('Yeşil ok yalnızca doğru standa ve tek teslimata bağlı',()=>{
    const {a,b,s,log}=fixture();
    assert.equal(actionFor(s,a),null);
    const k=actionFor(s,b);assert.equal(k,'ready:42');
    assert.ok(activate(s,b,k));assert.equal(activate(s,b,k),false);
    assert.deepEqual(log,[42]);
});
test('Bozulmuş sipariş öncelikli, kurtarma ekranı kendiliğinden ücret almaz',()=>{
    const {s,b,o,log}=fixture();
    s.delivery.orders.push({...o,status:'damaged',id:8});
    assert.equal(currentOrder(s,b).id,8);
    assert.equal(activate(s,b,'ready:42'),false);
    activate(s,b,actionFor(s,b));assert.deepEqual(log,['open8']);
});
test('Yolda, silinmiş, çakışan ve ürünü değişen hedefler',()=>{
    const {s,b,o}=fixture();
    o.status='delivering';assert.equal(actionFor(s,b),null);
    o.status='ready';s.placement.items.push({...b});assert.equal(actionFor(s,b),null);
    s.placement.items=[];assert.equal(actionFor(s,b),null);
    s.placement.items=[b];o.type='bread';assert.equal(actionFor(s,b),null);
});
const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
test('Reyon görünümü yalnızca boş veya dolu',()=>{
    const code=read('visuals/ShelfSprites').split('    getStockState(')[1].split('    getKey(')[0];
    const state=Function('return ({getStockState('+code+'}).getStockState')();
    assert.deepEqual([0,1,25,50,100].map(n=>state(n,100)),[0,4,4,4,4]);
});
test('Sıfır jetonla ücretsiz şarj, tekrar tıklama ve %100',()=>{
    const code=read('systems/CleaningSystem').split('    rechargeRobot() {')[1].split('    createUI()')[0].split('    createPanel()')[0].split('    createButton()')[0];
    const methods=code.slice(0,code.indexOf('this.runRobot();'))+'this.runRobot();\n}';
    const sys=Function('CleaningConfig','return new class {rechargeRobot(){'+methods+'}')(CleaningConfig);
    const robot={battery:0,busy:false,charging:false};
    const s={cleaningSystem:sys,time:{now:150},showMessage(){}};
    Object.assign(sys,{robot,scene:s,drawRobot(){},refresh(){},runRobot(){},placement:{isOccupied:()=>false}});
    assert.equal(CleaningConfig.robot.rechargeCost,0);
    assert.equal(actionFor(s,robot),'battery');
    assert.ok(activate(s,robot,'battery'));assert.equal(activate(s,robot,'battery'),false);
    assert.equal(chargePercent(robot,150),0);assert.equal(chargePercent(robot,8850),29);
    s.time.now=30149;sys.updateRobot();assert.equal(robot.charging,true);
    s.time.now++;sys.updateRobot();assert.equal(robot.battery,CleaningConfig.robot.batteryCapacity);
    assert.equal(robot.charging,false);assert.equal(actionFor(s,robot),null);
});
test('Şarj çubuğu robotu izler ve %100 gösterdikten sonra kalkar',t=>{
    const prev=globalThis.document;
    t.after(()=>globalThis.document=prev);
    let el;
    globalThis.document={body:{append(v){el=v}},createElement:()=>({firstChild:{},lastChild:{},style:{setProperty(){}},setAttribute(){},remove(){this.gone=true}})};
    const robot={position:{x:200,y:200},battery:0,charging:true,rechargeUntil:30000};
    const s={cleaningSystem:{robot},placement:{items:[]},time:{now:8700},scale:{width:800,height:600},
        game:{canvas:{getBoundingClientRect:()=>({left:0,top:0,width:800,height:600})}},
        cameras:{main:{zoom:1,getWorldPoint:()=>({x:0,y:0})}},events:{on(k,f){this.update=f},off(){}}};
    const stop=installAlerts(s,()=>true);
    s.events.update(8700);assert.equal(el.lastChild.textContent,'%29');assert.equal(el.style.left,'200px');
    robot.position.x=300;robot.charging=false;robot.battery=20;
    s.events.update(30000);assert.equal(el.lastChild.textContent,'%100');assert.equal(el.style.left,'300px');
    s.events.update(31200);assert.ok(el.gone);stop();
});
test('Ekrandaki ünlem, ok ve batarya tıklaması ile sahne temizliği',t=>{
    const prev=globalThis.document;
    t.after(()=>globalThis.document=prev);
    const buttons=[];
    globalThis.document={body:{append(el){buttons.push(el)}},createElement:()=>({style:{},setAttribute(){},addEventListener(k,f){this[k]=f},remove(){this.gone=true}})};
    const {s,b,o,log}=fixture();
    const bot={position:{x:400,y:400},battery:0};
    Object.assign(s,{time:{now:100},scale:{width:800,height:600},
        game:{canvas:{getBoundingClientRect:()=>({left:0,top:0,width:800,height:600})}},
        cameras:{main:{zoom:2,getWorldPoint:()=>({x:10,y:20})}},events:{on(k,f){this.update=f},off(){}}});
    const stop=installAlerts(s,()=>true,()=>true,()=>({x:110,y:120}));
    const click=el=>el.click({preventDefault(){},stopPropagation(){},detail:1});
    o.status='damaged';s.events.update(100);
    assert.match(buttons[0].style.backgroundImage,/4_kirmizi_unlem/);
    assert.equal(buttons[0].style.left,'200px');
    click(buttons[0]);o.status='ready';s.events.update(200);
    assert.ok(buttons[0].gone);assert.match(buttons[1].style.backgroundImage,/2_yesil_asagi_ok/);
    click(buttons[1]);click(buttons[1]);assert.deepEqual(log,['open42',42]);
    s.cleaningSystem={robot:bot,rechargeRobot(){log.push('charge');return true}};
    s.events.update(300);assert.match(buttons[2].style.backgroundImage,/battery994/);
    click(buttons[2]);assert.equal(log.at(-1),'charge');
    stop();assert.ok(buttons.every(el=>el.gone));
});
