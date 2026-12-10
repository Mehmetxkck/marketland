const customersByEconomy = new WeakMap();

export function bindDecorationSpending(scene) {
    customersByEconomy.set(
        scene.economy,
        scene.customerSystem
    );
}

export function recordDecorationSpending(economy, amount) {
    const customers = customersByEconomy.get(economy);

    if (!customers) return false;

    if (!Number.isSafeInteger(amount) || amount <= 0) {
        return false;
    }

    const current = customers.decorationSpent || 0;
    const next = current + amount;

    if (!Number.isSafeInteger(next)) {
        return false;
    }

    customers.decorationSpent = next;

    console.info(
        '[Achievements] Decoration spending:',
        '+' + amount,
        '| Total:', next
    );

    return true;
}

export function isDecoration(type, data = {}) {
    const category = String(
        data.category || ''
    ).toLowerCase();

    const itemType = String(
        type || ''
    ).toLowerCase();

    const name = String(
        data.name || ''
    ).toLowerCase();

    if (itemType.startsWith('product:')) {
        return false;
    }

    if ([
        'decoration',
        'decorations',
        'decor'
    ].includes(category)) {
        return true;
    }

    const decorationPattern =
        /plant|flower|fountain|decoration|lamp|statue|bench/;

    return decorationPattern.test(itemType)
        || decorationPattern.test(name);
}
