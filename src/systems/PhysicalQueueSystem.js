import { isInsideMap } from '../utils/Isometric.js';

export default class PhysicalQueueSystem {
    constructor(scene) {
        this.scene = scene;
        this.checkout = scene.checkoutSystem;
        this.customers = scene.customerSystem;
        this.pathfinding = this.customers.pathfinding;

        this.layouts = new Map();
    }

    isValidTile(tile) {
        return (
            isInsideMap(tile.x, tile.y) &&
            !this.scene.placement.isOccupied(
                tile.x,
                tile.y
            )
        );
    }

    sameTile(a, b) {
        return a.x === b.x && a.y === b.y;
    }

    createLayouts(checkout) {
        const layouts = [];

        const adjacent =
            this.pathfinding.getAdjacentTiles(checkout);

        for (const front of adjacent) {
            let dx = 0;
            let dy = 0;

            if (front.x < checkout.gridX) {
                dx = -1;
            } else if (
                front.x >= checkout.gridX + checkout.width
            ) {
                dx = 1;
            } else if (front.y < checkout.gridY) {
                dy = -1;
            } else if (
                front.y >= checkout.gridY + checkout.height
            ) {
                dy = 1;
            }

            if (dx === 0 && dy === 0) continue;

            const tiles = [front];

            for (
                let i = 1;
                i < this.checkout.maxQueueLength;
                i++
            ) {
                const tile = {
                    x: front.x + dx * i,
                    y: front.y + dy * i
                };

                if (!this.isValidTile(tile)) break;

                tiles.push(tile);
            }

            layouts.push(tiles);
        }

        return layouts;
    }

    conflictsWithOtherQueue(checkout, layout) {
        for (const [other, tiles] of this.layouts) {
            if (other === checkout) continue;

            if (!this.checkout.getQueue(other).length) {
                continue;
            }

            if (
                layout.some(tile =>
                    tiles.some(reserved =>
                        this.sameTile(tile, reserved)
                    )
                )
            ) {
                return true;
            }
        }

        return false;
    }

    async findLayout(checkout, customer) {
        const existing = this.layouts.get(checkout);

        if (
            existing &&
            existing.every(tile => this.isValidTile(tile))
        ) {
            return existing;
        }

        this.layouts.delete(checkout);

        const layouts = this.createLayouts(checkout);

        let best = null;
        let bestScore = Infinity;

        for (const layout of layouts) {
            if (
                this.conflictsWithOtherQueue(
                    checkout,
                    layout
                )
            ) {
                continue;
            }

            const path = await this.pathfinding.findPath(
                {
                    x: customer.gridX,
                    y: customer.gridY
                },
                layout[0]
            );

            if (!path) continue;

            const score =
                path.length +
                (this.checkout.maxQueueLength -
                    layout.length) * 20;

            if (score < bestScore) {
                best = layout;
                bestScore = score;
            }
        }

        if (best) {
            this.layouts.set(checkout, best);
        }

        return best;
    }

    async getPath(checkout, customer, index) {
        const layout = await this.findLayout(
            checkout,
            customer
        );

        if (!layout) return null;

        const tile = layout[index];

        if (!tile || !this.isValidTile(tile)) {
            return null;
        }

        const occupied = this.customers.customers.some(
            other =>
                other !== customer &&
                other.active &&
                other.gridX === tile.x &&
                other.gridY === tile.y
        );

        if (occupied) return null;

        return this.pathfinding.findPath(
            {
                x: customer.gridX,
                y: customer.gridY
            },
            tile
        );
    }

    async moveCustomer(checkout, customer, index) {
        if (!customer.active || customer.walking) {
            return false;
        }

        const path = await this.getPath(
            checkout,
            customer,
            index
        );

        if (!path || !customer.active) {
            return false;
        }

        const queue = this.checkout.getQueue(checkout);

        if (queue.indexOf(customer) !== index) {
            return false;
        }

        if (path.length <= 1) {
            return true;
        }

        return customer.moveAlong(path);
    }

    release(checkout) {
        if (!this.checkout.getQueue(checkout).length) {
            this.layouts.delete(checkout);
        }
    }

    destroy() {
        this.layouts.clear();
    }
}