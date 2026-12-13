import test from 'node:test';
import assert from 'node:assert/strict';
import D from '../src/systems/DeliverySystem.js';
import I from '../src/systems/InventorySystem.js';
import P from '../src/systems/DeliveryPersistence.js';
import { restoreDeliveryClock } from '../src/systems/DeliveryClock.js';
import { WarehouseConfig } from '../src/config/WarehouseConfig.js';

const ttl = WarehouseConfig.spoilage.durationMs;
for (const [status, offset, insured, expected] of [
    ['delivering', 60000, false, 'delivering'],
    ['delivering', -60000, false, 'ready'],
    ['delivering', -ttl-1000, false, 'damaged'],
    ['ready', -ttl-1000, false, 'damaged'],
    ['ready', -ttl-1000, true, 'ready'],
    ['damaged', -ttl-1000, false, 'damaged']
]) {
    test([status, offset, insured, expected].join(' / '), () => {
        const i = new I();
        const scene = {
            time: { addEvent() {} },
            saveSystem: { loading:false, createSnapshot:()=>({}) }
        };
        const d = scene.delivery = new D(scene, {}, i);
        d.showNotification = () => {};
        const now = Date.now();
        const o = {id:1, type:'fruit', quantity:10, duration:300,
            status, insured, readyAt:now+offset};
        restoreDeliveryClock(o, now-ttl-600000, now);
        d.orders = [o];
        i.restoreReservations(d.orders);
        Object.defineProperty(globalThis,'localStorage',{
            configurable:true,
            value:{getItem:()=>JSON.stringify({
                deliveries:{statistics:{damagedOrders:3}}
            })}
        });
        new P(scene);
        assert.equal(o.status, expected);
        d.update();
        assert.equal(i.reserved,10);
        assert.equal(i.getReservedStock('fruit'),10);
        assert.equal(i.getStock('fruit'),0);
        const saved = scene.saveSystem.createSnapshot();
        const newlyDamaged = expected==='damaged' && status!=='damaged';
        assert.equal(saved.deliveries.statistics.damagedOrders,
            newlyDamaged ? 4 : 3);
    });
}
