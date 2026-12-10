import DeliveryTruck from './DeliveryTruck.js';
import TruckMovement from './TruckMovement.js';

export function installTruckMovement() {
    const proto = DeliveryTruck.prototype;

    if (proto.truckMovementInstalled) {
        return;
    }

    proto.truckMovementInstalled = true;

    const originalUpdate = proto.update;
    const originalDestroy = proto.destroy;

    proto.update = function (...args) {
        const result = originalUpdate.apply(
            this,
            args
        );

        if (!this.truckMovement) {
            this.truckMovement =
                new TruckMovement(this);
        }

        const orders = this.delivery.orders;

        const readyCount = orders.filter(
            order =>
                order.status === 'ready' ||
                order.status === 'damaged'
        ).length;

        this.truckMovement.update(readyCount);

        return result;
    };

    proto.destroy = function (...args) {
        this.truckMovement?.destroy();
        this.truckMovement = null;

        return originalDestroy.apply(
            this,
            args
        );
    };
}
