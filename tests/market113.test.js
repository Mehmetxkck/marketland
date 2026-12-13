import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('Depo genişletme duruyor, kart satış düğmesi yok',()=>{
 const s=read('src/visuals/ClassicWarehouseUI.js');
 assert.doesNotMatch(s,/buy-cards|buyCards|Kart Al/);
 assert.match(s,/case\s*['"]upgrade['"]/);
 assert.match(s,/data-action\s*=\s*['"]upgrade['"]/);
});
test('Lüks puan yalnızca bilgi gösteriyor',()=>{
 for(const p of ['src/main.js','src/systems/DeliveryCardSystem.js','src/scenes/MarketScene.js'])assert.doesNotMatch(read(p),/#luxury-points/);
 assert.doesNotMatch(read('src/systems/CustomerSystem.js'),/new CustomerUI/);
 assert.match(read('src/systems/LuxurySystem.js'),/luxury-points-value/);
});
test('Bağımsız market başlangıcı ve uygulama dosyaları',()=>{
 assert.match(read('index.html'),/Start113.js/);
 assert.match(read('src/Start113.js'),/marketland-save-v1/);
 assert.equal(JSON.parse(read('public/manifest113.webmanifest')).display,'standalone');
 assert.ok(existsSync('public/assets/normal-menu/warehouse.png'));
 assert.match(read('family/main.cjs'),/nodeIntegration:false/);
});
