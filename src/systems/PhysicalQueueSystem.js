// ML10.6

import { isInsideMap } from '../utils/Isometric.js';

const QUEUE_DIRECTIONS = [
    { x: 0, y: 2, dx: 0, dy: 1 },
    { x: -1, y: 0, dx: -1, dy: 0 },
    { x: 1, y: -1, dx: 0, dy: -1 },
    { x: 2, y: 1, dx: 1, dy: 0 }
];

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
            !this.scene.placement.isOccupied(tile.x, tile.y)
        );
    }

    sameTile(a, b) {
        return a.x === b.x && a.y === b.y;
    }

    getDirection(checkout) {
        const rotation = ((checkout.rotation % 4) + 4) % 4;
        return QUEUE_DIRECTIONS[rotation];
    }

    createLayouts(checkout) {
        const direction = this.getDirection(checkout);

        const front = {
            x: checkout.gridX + direction.x,
            y: checkout.gridY + direction.y
        };

        if (!this.isValidTile(front)) return [];

        const tiles = [];

        for (let i = 0; i < this.checkout.maxQueueLength; i++) {
            const tile = {
                x: front.x + direction.dx * i,
                y: front.y + direction.dy * i
            };

            if (!this.isValidTile(tile)) break;

            tiles.push(tile);
        }

        return tiles.length ? [tiles] : [];
    }

    conflictsWithOtherQueue(checkout, layout) {
        for (const [other, tiles] of this.layouts) {
            if (other === checkout) continue;
            if (!this.checkout.getQueue(other).length) continue;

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
        const layouts = this.createLayouts(checkout);

        for (const layout of layouts) {
            if (this.conflictsWithOtherQueue(checkout, layout)) {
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

            this.layouts.set(checkout, layout);

            return layout;
        }

        return null;
    }

    async getPath(checkout, customer, index) {
        const layout = await this.findLayout(checkout, customer);

        if (!layout) return null;

        const tile = layout[index];

        if (!tile || !this.isValidTile(tile)) return null;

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

    face106(checkout,customer){
        const {dx,dy}=this.getDirection(checkout);
        customer.direction=dx+dy>0?'back':'front';
        customer.facing=dy-dx>0?1:-1;
        customer.draw?.();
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

        if (!path || !customer.active) return false;

        const queue = this.checkout.getQueue(checkout);

        if (queue.indexOf(customer) !== index) return false;

        const arrived=path.length<=1||await customer.moveAlong(path);
        if(arrived&&customer.active)this.face106(checkout,customer);
        return arrived;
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
