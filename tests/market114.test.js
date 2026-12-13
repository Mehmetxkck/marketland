import test from 'node:test';
import assert from 'node:assert/strict';
import * as module from 'node:module';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync('src/'+file+'.js','utf8');
test('Ses yalnızca ayarlardan yönetilir',()=>{
 const s=read('systems/ExperienceSystem');
 assert.doesNotMatch(s+read('visuals/RewardEffects'),/sound-toggle-button|marketland-muted/);
 assert.match(s,/get muted\(\)[^}]*marketland-sound-enabled/);
});
test('75 jetonluk karo sadece yeni markette kullanılır',async()=>{
 const f=await import('../src/systems/FloorTileSystem.js');
 const {FloorTileData}=await import('../src/config/FloorTileData.js');
 const saved=f.serializeFloorTiles();
 assert.equal(FloorTileData.pavement.price,75);
 f.resetFloorTiles('pavement');
 assert.ok(Object.values(f.FloorTileState.tiles).every(x=>x==='pavement'));
 f.restoreFloorTiles(saved);
 assert.deepEqual(f.serializeFloorTiles(),saved);
 assert.match(read('systems/SaveSystem'),/import\s*\{[^}]*resetWallpapers[^}]*\}\s*from ['"].\/WallpaperSystem.js/);
});
test('Kayıtsız açılış, dört eşya, tek kasiyer ve Lisa', {skip:!module.registerHooks},async()=>{
 const hooks=module.registerHooks({
  load(url,c,next){
    const r=next(url,c);
    if(url.startsWith('file:')&&url.endsWith('.js'))return {...r,source:'import.meta.env={DEV:false,BASE_URL:"/"};'+r.source};
    return r
  },
  resolve(s,c,next){
   if(s==='easystarjs'||s==='phaser'||s.endsWith('.css'))return {url:'data:text/javascript,export default {}',shortCircuit:true};
   return next(s,c)
  }
 });
 globalThis.localStorage={getItem:()=>null,removeItem(){}};
 try{
 const src=p=>import('../src/'+p+'.js');
 const {default:Save}=await src('systems/SaveSystem');
 const {default:Checkout}=await src('systems/CheckoutSystem');
 (await src('data/ExpandedCatalog')).registerExpandedCatalog();
 (await src('data/OriginalShelfCatalog')).registerOriginalShelfCatalog();
 (await src('systems/ProductShelfIntegration')).registerIndividualProducts();
 (await src('data/ProductData')).registerOriginalSuppliers();
 (await src('data/ProduceDisplays')).registerProduceDisplays();
 for(const id of ['Furniture','Cashier'])(await src('entities/'+id)).default.prototype.draw=()=>{};
 const scene={add:{graphics:()=>({}),text:()=>({setOrigin(){return this}})},floor:{draw(){}},placement:{items:[]},inventory:{stock:{},notify(){}}};
 const checkout=scene.checkoutSystem=Object.assign(Object.create(Checkout.prototype),{scene,ui:{refresh(){}},physicalQueue:{release(){}},cashiers:new Map(),queues:new Map()});
 const save=scene.saveSystem=Object.assign(Object.create(Save.prototype),{scene,status:{classList:{add(){},contains(){return false}}}});
 save.load();
 assert.equal(save.newMarket111,true);
 assert.equal(checkout.getCashiers().length,1);
 assert.deepEqual(scene.placement.items.map(i=>i.type),['books','product:fresh_fruit','decor103_70','checkout']);
 assert.equal(scene.placement.items[0].productId,'newspaper');
 assert.equal(scene.placement.items[1].productId,'fresh_fruit');
 assert.equal(scene.placement.items[2].data.name,'Saksı Ağacı');
 checkout.syncCashiers();assert.equal(checkout.getCashiers().length,1);
 const {welcome111}=await src('visuals/Welcome111');
 let shown=0;const title={classList:{add(){}}};const d={setAttribute(){},querySelector(){return title},addEventListener(){},showModal(){shown++}};
 globalThis.document={createElement:()=>d,body:{append(){}}};
 welcome111(scene);welcome111(scene);assert.equal(shown,1);
 }finally{hooks.deregister();delete globalThis.localStorage;delete globalThis.document}
});
