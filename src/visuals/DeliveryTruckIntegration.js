import VisualUpgrade from './VisualUpgrade.js';

import DeliveryTruck from './DeliveryTruck.js';

export function installDeliveryTruckIntegration() {
    if (
        VisualUpgrade.prototype
            .deliveryTruckInstalled
    ) {
        return;
    }

    VisualUpgrade.prototype
        .deliveryTruckInstalled = true;

    const originalDrawEnvironment =
        VisualUpgrade.prototype.drawEnvironment;

    VisualUpgrade.prototype.drawEnvironment =
        function (...args) {

            const result =
                originalDrawEnvironment.apply(
                    this,
                    args
                );

            const scene = this.scene;

            if (
                scene.delivery &&
                !scene.deliveryTruck
            ) {
                scene.deliveryTruck =
                    new DeliveryTruck(scene);

                scene.events.once(
                    'shutdown',
                    () => {
                        scene.deliveryTruck = null;
                    }
                );
            }

            return result;
        };
}