import { GameConfig } from '../config/GameConfig.js';

import { BuildConfig } from '../config/BuildConfig.js';

export default class BuildRules {
    constructor(scene) {
        this.scene = scene;
    }

    getExpansionCost() {
        const count =
            this.scene.buildSystem
                ?.expansionCount ?? 0;

        return Math.floor(
            BuildConfig.expansion.initialPrice *
            Math.pow(
                BuildConfig.expansion.priceMultiplier,
                count
            )
        );
    }

    canExpand() {
        const tiles =
            BuildConfig.expansion.tilesPerExpansion;

        return (
            GameConfig.mapWidth + tiles <=
            BuildConfig.maxMapSize &&

            GameConfig.mapHeight + tiles <=
            BuildConfig.maxMapSize &&

            this.scene.economy.canAfford(
                this.getExpansionCost()
            )
        );
    }

    getResaleValue(item) {
        if (!item?.data) return 0;

        return Math.max(
            0,

            Math.floor(
                item.data.price *
                BuildConfig.furniture.resaleRatio
            )
        );
    }

    containsTile(item, x, y) {
        return (
            x >= item.gridX &&
            y >= item.gridY &&

            x < item.gridX + item.width &&

            y < item.gridY + item.height
        );
    }

    isEntrance(x, y) {
        return (
            x === 6 &&
            y === GameConfig.mapHeight - 1
        );
    }

    isInsideMap(x, y) {
        return (
            Number.isInteger(x) &&
            Number.isInteger(y) &&

            x >= 0 &&
            y >= 0 &&

            x < GameConfig.mapWidth &&
            y < GameConfig.mapHeight
        );
    }

    isOccupied(x, y, ignoredItem = null) {
        return this.scene.placement.items.some(
            item =>
                item !== ignoredItem &&
                this.containsTile(item, x, y)
        );
    }

    hasCustomer(x, y) {
        return (
            this.scene.customerSystem?.customers ?? []
        ).some(
            customer =>
                customer.active &&
                customer.gridX === x &&
                customer.gridY === y
        );
    }

    canPlace(
        x,
        y,
        width,
        height,
        ignoredItem = null
    ) {
        if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width <= 0 ||
            height <= 0
        ) {
            return false;
        }

        for (
            let tileX = x;
            tileX < x + width;
            tileX++
        ) {
            for (
                let tileY = y;
                tileY < y + height;
                tileY++
            ) {
                if (
                    !this.isInsideMap(tileX, tileY) ||

                    this.isEntrance(tileX, tileY) ||

                    this.isOccupied(
                        tileX,
                        tileY,
                        ignoredItem
                    ) ||

                    this.hasCustomer(tileX, tileY)
                ) {
                    return false;
                }
            }
        }

        return true;
    }

    canSell(item) {
        if (
            !item ||
            !this.scene.placement.items.includes(item)
        ) {
            return false;
        }

        if (
            Array.isArray(item.orders) &&
            item.orders.length > 0
        ) {
            return false;
        }

        const queue =
            this.scene.checkoutSystem
                ?.getQueue(item) ?? [];

        if (queue.length > 0) {
            return false;
        }

        if (item.busy) {
            return false;
        }

        return true;
    }
}