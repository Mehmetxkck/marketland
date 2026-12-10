import DeliveryTruck from './DeliveryTruck.js';
import TruckMovement from './TruckMovement.js';

import {
    playTruckDeliveryEffect
} from './TruckDeliveryEffects.js';

export function installTruckMovement() {
    const proto = DeliveryTruck.prototype;

    if (proto.truckMovementInstalled) return;

    proto.truckMovementInstalled = true;

    const originalUpdate = proto.update;
    const originalDestroy = proto.destroy;
    const originalArrival = proto.playArrivalEffect;

    proto.playArrivalEffect = function (...args) {
        if (
            this.truckMovement?.state !== 'parked'
        ) {
            return;
        }

        originalArrival.apply(this, args);

        playTruckDeliveryEffect(this);
    };

    proto.update = function (...args) {
        const result = originalUpdate.apply(
            this,
            args
        );

        if (!this.truckMovement) {
            this.truckMovement =
                new TruckMovement(this);
        }

        const readyCount =
            this.delivery.getReadyOrders().length;

        this.truckMovement.update(readyCount);

        return result;
    };

    proto.destroy = function (...args) {
        this.truckMovement?.destroy();
        this.truckMovement = null;

        return originalDestroy.apply(this, args);
    };
}
