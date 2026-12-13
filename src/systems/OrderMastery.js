// ML10.10

// Ordered quantities are independent of historical sales mastery.
let totals = Object.create(null);
export const ORDER_MASTERY_SECOND = 6250;
export const ORDER_MASTERY_THIRD = 62500;
export function orderProgress(key) {
    const total = totals[key] ?? 0;
    const second=key==='stand109_11'?2100:key==='stand109_99'?1000:ORDER_MASTERY_SECOND;
    const stars = total >= ORDER_MASTERY_THIRD ? 3 : total >= second ? 2 : 1;
    return { total, stars, target: stars === 1 ? second : ORDER_MASTERY_THIRD };
}
export function recordOrder(key, quantity) {
    const next = (totals[key] ?? 0) + quantity;
    if (Number.isSafeInteger(next) && next >= 0) totals[key] = next;
}
export function serializeOrderMastery() { return {...totals}; }
export function restoreOrderMastery(data = {}) {
    totals = Object.create(null);
    for (const [key, value] of Object.entries(data ?? {})) {
        if (Number.isSafeInteger(value) && value >= 0) totals[key] = value;
    }
}
export function applyOrderMastery(key, offer, sellPrice) {
    const {stars} = orderProgress(key);
    const fruit = offer.productId === 'fresh_fruit';

    const cost = fruit
        ? offer.cost
        : Math.ceil(offer.cost * 0.9);

    const bonus = n => fruit
        ? Math.ceil(n * 11 / 10)
        : Math.ceil(n * 1.1);
    const quantity = stars >= 2 ? bonus(offer.quantity) : offer.quantity;
    const baseXP = Number.isSafeInteger(offer.xp) ? offer.xp : Math.max(1, Math.floor(offer.quantity / 10));
    const xp = stars >= 3 ? bonus(baseXP) : baseXP;
    const revenue = sellPrice * quantity;
    return {...offer, cost, quantity, xp, revenue, profit: revenue - cost};
}
