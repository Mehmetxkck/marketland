const SAVE_KEY = 'marketland-save-v1';

export default class DeliveryPersistence {
    constructor(scene) {
        this.scene = scene;
        this.delivery = scene.delivery;
        this.save = scene.saveSystem;

        this.restore();
        this.install();

        if (!this.save.loading && this.delivery.orders.length) {
            this.delivery.update();
        }
    }

    serialize() {
        return {
            ...this.delivery.statistics
        };
    }

    restore() {
        if (this.save.loading) return;

        try {
            const raw = localStorage.getItem(SAVE_KEY);

            if (!raw) return;

            const snapshot = JSON.parse(raw);

            const statistics =
                snapshot.deliveries?.statistics;

            if (!statistics) return;

            for (const key of Object.keys(
                this.delivery.statistics
            )) {
                const value = statistics[key];

                if (
                    typeof value === 'number' &&
                    Number.isFinite(value) &&
                    value >= 0
                ) {
                    this.delivery.statistics[key] =
                        Math.floor(value);
                }
            }

        } catch (error) {
            console.error(
                'Delivery statistics restoration failed:',
                error
            );
        }
    }

    install() {
        const originalSnapshot =
            this.save.createSnapshot.bind(this.save);

        this.save.createSnapshot = (...args) => {
            const snapshot = originalSnapshot(...args);

            snapshot.deliveries ??= {};

            snapshot.deliveries.statistics =
                this.serialize();

            return snapshot;
        };
    }
}