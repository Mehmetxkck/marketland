import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register103} from '../src/config/Decor103.js';
import {saleWalls104,WallDecorationData} from '../src/config/WallDecorationData.js';
import {FurnitureData as f} from '../src/data/FurnitureData.js';
import {registerExpandedCatalog} from '../src/data/ExpandedCatalog.js';
import {registerOriginalShelfCatalog} from '../src/data/OriginalShelfCatalog.js';
import {applyFurnitureFootprints} from '../src/config/FurnitureFootprints.js';
test('14 seçili ürün yalnız Eğlence kategorisinde',()=>{
 const items={},d={}; register103(items,d);
 const ids=Object.values(items).filter(v=>v.category==='attractions').map(v=>Number(v.key.split('_')[1]));
 assert.deepEqual(ids,[2,6,59,60,61,66,86,87,88,89,90,93,95,97]);
 assert.equal(Object.values(items).filter(v=>v.category==='decoration').length,92);
});
test('Eski duvar süsleri kayıtlı ancak satışta yok',()=>{
 assert.deepEqual(Object.keys(WallDecorationData).filter(k=>!saleWalls104.includes(k)),['clock','wallLamp']);
});
test('Kırtasiye her katalog yüklemesinde 1×2',()=>{
 registerExpandedCatalog();registerOriginalShelfCatalog();
 for(let t=0;t<2;t++){
  applyFurnitureFootprints();
  for(const id of ['books','stationery'])assert.deepEqual([f[id].width,f[id].height],[1,2]);
  assert.deepEqual([f.shelf.width,f.shelf.height],[2,1]);
 }
});
