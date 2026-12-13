// ML10.7
import {stock107} from '../config/Play107.js';
function building(scene) {
    return scene.buildSystem?.active || scene.buildSystem?.pending;
}

export function canStore(scene, item, key) {
    const inv = scene.inventory;
    return Boolean(item && !building(scene) && scene.placement.items.includes(item)
        && inv.isValidProduct(key) && inv.getFurnitureStorageKey(item) === key
        && inv.isValidQuantity(item.stock) && inv.getAvailableSpace(key) > 0);
}

export function sendShelfToWarehouse(scene, item, key) {
    if (!canStore(scene, item, key)) return 0;
    const inv = scene.inventory;
    const count = Math.min(item.stock, inv.getAvailableSpace(key));
    if (!inv.isValidQuantity(count)) return 0;
    item.stock -= count;
    if (!inv.addStock(key, count)) {
        item.stock += count;
        return 0;
    }
    item.draw();
    scene.saveSystem?.save(false);
    return count;
}

export function receiveForShelves(delivery, order) {
    const {scene, inventory:inv} = delivery;
    const {quantity, type} = order;
    if (building(scene) || !inv.isValidProduct(type) ||
        !inv.isValidQuantity(quantity)) return null;
    let remaining = quantity;
    const plan = [];
    const matches = order.targetStandId
        ? scene.placement.items.filter(item => item.deliveryStandId === order.targetStandId)
        : [];
    for (const item of matches.length === 1 ? matches : []) {
        if (!remaining) break;
        if (inv.getFurnitureStorageKey(item) !== type ||
            !inv.isValidQuantity(item.data?.capacity) ||
            !Number.isSafeInteger(item.stock) || item.stock < 0 ||
            item.stock >= item.data.capacity) continue;
        const n = Math.min(remaining, item.data.capacity - item.stock);
        plan.push([item, n]);
        remaining -= n;
    }
    if (!inv.consumeReservation(type, quantity)) return null;
    inv.stock[type] = inv.getStock(type) + remaining;
    for (const [item, n] of plan){item.stock+=n;stock107(scene,item,n)}
    return {placed:quantity-remaining, stored:remaining, plan};
}

export function moveWarehouseStock(scene, key, item) {
    const inv = scene.inventory;
    if (!item || building(scene) || !scene.placement.items.includes(item)
        || !inv.isValidProduct(key) || inv.getFurnitureStorageKey(item) !== key
        || !inv.isValidQuantity(item.data?.capacity)
        || !Number.isSafeInteger(item.stock) || item.stock < 0) return 0;
    const amount = Math.min(inv.getStock(key),item.data.capacity-item.stock);
    if (!inv.isValidQuantity(amount)) return 0;
    item.stock += amount;
    if (!inv.removeStock(key, amount)) {
        item.stock -= amount;
        return 0;
    }
    item.draw();
    stock107(scene,item,amount);
    if (scene.saveSystem.save(false) === false) {
        if(scene.questSystem?.stats107)scene.questSystem.stats107[item.type]-=amount;
        item.stock -= amount;
        inv.stock[key] += amount;
        item.draw();
        inv.notify();
        return -1;
    }
    return amount;
}
