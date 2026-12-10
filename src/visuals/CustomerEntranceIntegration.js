import CustomerSystem
    from '../systems/CustomerSystem.js';

import {
    getEntrance,
    getEntranceApproach,
    getTileCenter
} from '../utils/Isometric.js';

export function getEntrancePath() {
    const entrance = getEntrance();
    const approach = getEntranceApproach();

    const path = [];

    const dx = Math.sign(
        entrance.x - approach.x
    );

    const dy = Math.sign(
        entrance.y - approach.y
    );

    const distance =
        Math.abs(entrance.x - approach.x) +
        Math.abs(entrance.y - approach.y);

    for (let i = 0; i <= distance; i++) {
        path.push({
            x: approach.x + dx * i,
            y: approach.y + dy * i
        });
    }

    return path;
}

export function getExitPath() {
    return getEntrancePath().reverse();
}

function isAtEntrance(customer) {
    const entrance = getEntrance();

    return (
        customer.gridX === entrance.x &&
        customer.gridY === entrance.y
    );
}

export function installCustomerEntranceIntegration() {
    const prototype = CustomerSystem.prototype;

    if (prototype.originalEntranceInstalled) {
        return;
    }

    prototype.originalEntranceInstalled = true;

    const originalRunCustomer =
        prototype.runCustomer;

    const originalExitCustomer =
        prototype.exitCustomer;

    const originalSpawnCustomer =
        prototype.spawnCustomer;

    prototype.spawnCustomer = function (...args) {
        this.entrance = getEntrance();

        return originalSpawnCustomer.apply(
            this,
            args
        );
    };

    prototype.runCustomer =
        async function (customer, ...args) {

            this.entrance = getEntrance();

            if (
                customer.active &&
                isAtEntrance(customer) &&
                !customer.enteredMarket
            ) {
                const approach =
                    getEntranceApproach();

                const position = getTileCenter(
                    approach.x,
                    approach.y
                );

                customer.gridX = approach.x;
                customer.gridY = approach.y;

                customer.position.x = position.x;
                customer.position.y = position.y;

                customer.setState(
                    'entering',
                    '🛒'
                );

                customer.draw();

                const entered =
                    await customer.moveAlong(
                        getEntrancePath()
                    );

                if (!customer.active) return;

                if (!entered) {
                    this.removeCustomer(customer);
                    return;
                }

                customer.enteredMarket = true;
            }

            return originalRunCustomer.call(
                this,
                customer,
                ...args
            );
        };

    prototype.exitCustomer =
        async function (customer, ...args) {

            this.entrance = getEntrance();

            await originalExitCustomer.call(
                this,
                customer,
                ...args
            );

            if (
                !customer.active ||
                !isAtEntrance(customer)
            ) {
                return;
            }

            await customer.moveAlong(
                getExitPath()
            );
        };
}
