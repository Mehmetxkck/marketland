export function initializeDeliveryClock(
    order,
    now = Date.now()
) {
    order.createdAt = now;

    order.readyAt =
        now + order.duration * 1000;

    return order;
}

export function restoreDeliveryClock(
    order,
    savedAt,
    now = Date.now()
) {
    if (order.status !== 'delivering') {
        order.remaining = 0;
        return order;
    }

    const reference =
        Number.isFinite(savedAt) && savedAt > 0
            ? savedAt
            : now;

    const remaining =
        Number.isFinite(order.remaining)
            ? Math.max(0, order.remaining)
            : order.duration;

    if (!Number.isFinite(order.readyAt)) {
        order.readyAt =
            reference + remaining * 1000;
    }

    if (!Number.isFinite(order.createdAt)) {
        order.createdAt =
            order.readyAt -
            order.duration * 1000;
    }

    order.remaining =
        getRemainingSeconds(order, now);

    return order;
}

export function getRemainingSeconds(
    order,
    now = Date.now()
) {
    if (order.status !== 'delivering') {
        return 0;
    }

    if (!Number.isFinite(order.readyAt)) {
        return Math.max(
            0,
            order.remaining ?? order.duration
        );
    }

    return Math.max(
        0,
        Math.ceil(
            (order.readyAt - now) / 1000
        )
    );
}

export function finishDeliveryClock(
    order,
    now = Date.now()
) {
    order.readyAt = now;
    order.remaining = 0;

    return order;
}
