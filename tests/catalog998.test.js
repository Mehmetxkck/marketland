// ML999

import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {walls998,files998,sizes998,counters998,counterPath998} from '../src/config/Catalog998.js';
import {FurnitureData} from '../src/data/FurnitureData.js';
import {wallLayout,serializeWallLayout,restoreWallLayout} from '../src/systems/WallLayout.js';
import {purchaseDecoration,moveDecoration,sellDecoration} from '../src/systems/WallDecorationSystem.js';
import Renderer from '../src/visuals/WallDecorationRenderer.js';
const exists=p=>assert.ok(existsSync(new URL('../public/'+p,import.meta.url)),p);
test('67 aksesuar, iki yön, taşıma ve kayıt',()=>{
    const eco={level:20,spend:()=>true,earn(){},spendCash:()=>true,earnCash(){}};
    assert.equal(Object.keys(walls998).length,67);
    for(const type of Object.keys(walls998)){
        exists('assets/'+files998[type]);
        assert.ok(sizes998[type]);
        assert.ok(purchaseDecoration(eco,type,'right',0));
        const item=wallLayout.decorations.at(-1);
        const fake={width:100,height:120,setFlipX(x){this.flipX=x},setOrigin(){},setPosition(){},setScale(){}};
        Renderer.prototype.fit998(fake,item);
        assert.equal(fake.flipX,false);
        assert.ok(moveDecoration(item.id,'left',0));
        restoreWallLayout(serializeWallLayout());
        const saved=wallLayout.decorations.at(-1);
        assert.equal(saved.type,type);
        Renderer.prototype.fit998(fake,saved);
        assert.equal(fake.flipX,true);
        assert.ok(sellDecoration(eco,item.id));
    }
});
test('6 kasa modeli ve 24 farklı yön görseli',()=>{
    const urls=new Set();
    for(const id of Object.keys(counters998)){
        assert.equal(FurnitureData[id].checkoutModel998,id);
        for(let r=0;r<4;r++){
            const path=counterPath998(id,r);
            exists(path);urls.add(path);
        }
    }
    assert.equal(urls.size,24);
});


