export default class FurnitureInventory {
    constructor() {
        this.items = new Map();
    }

    getQuantity(type) {
        return this.items.get(type) || 0;
    }

    add(type, quantity = 1) {
        if (
            typeof type !== 'string' ||
            !type.trim() ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return false;
        }

        const total = this.getQuantity(type) + quantity;
        if(type==='ecommerce'&&total>1)return false;

        if (!Number.isSafeInteger(total)) {
            return false;
        }

        this.items.set(type, total);

        return true;
    }

    remove(type, quantity = 1) {
        if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return false;
        }

        const current = this.getQuantity(type);

        if (current < quantity) {
            return false;
        }

        const remaining = current - quantity;

        if (remaining === 0) {
            this.items.delete(type);
        } else {
            this.items.set(type, remaining);
        }

        return true;
    }

    has(type, quantity = 1) {
        return Number.isSafeInteger(quantity)
            && quantity > 0
            && this.getQuantity(type) >= quantity;
    }

    getEntries() {
        return Array.from(
            this.items,
            ([type, quantity]) => ({
                type,
                quantity
            })
        );
    }

    getTotal() {
        return this.getEntries().reduce(
            (sum, item) => sum + item.quantity,
            0
        );
    }

    serialize() {
        return Object.fromEntries(this.items);
    }

    restore(data = {}) {
        if (
            !data ||
            typeof data !== 'object' ||
            Array.isArray(data)
        ) {
            return false;
        }

        const next = new Map();

        for (const [type, quantity] of Object.entries(data)) {
            if (
                !type.trim() ||
                !Number.isSafeInteger(quantity) ||
                quantity <= 0
            ) {
                return false;
            }

            next.set(type, quantity);
        }

        this.items = next;

        return true;
    }

    reset() {
        this.items.clear();
    }
}
