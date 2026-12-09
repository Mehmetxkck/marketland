export default class OnlineOrderClock {
    constructor(scene) {
        this.scene = scene;
    }

    getRemainingMilliseconds(order) {
        return Math.max(
            0,
            order.expiresAt - this.scene.time.now
        );
    }

    getRemainingSeconds(order) {
        return Math.ceil(
            this.getRemainingMilliseconds(order) / 1000
        );
    }

    formatDuration(seconds) {
        const total = Math.max(
            0,
            Math.ceil(seconds)
        );

        const hours = Math.floor(total / 3600);

        const minutes = Math.floor(
            (total % 3600) / 60
        );

        const remainingSeconds = total % 60;

        return [
            hours,
            minutes,
            remainingSeconds
        ].map(value =>
            String(value).padStart(2, '0')
        ).join(':');
    }

    getExpirationText(order) {
        return this.formatDuration(
            this.getRemainingSeconds(order)
        );
    }

    getPreparationText(order) {
        if (order.readyAt === null) {
            return '00:00:00';
        }

        const seconds = Math.max(
            0,
            (order.readyAt - this.scene.time.now) / 1000
        );

        return this.formatDuration(seconds);
    }

    getOfflineDuration(savedAt) {
        const timestamp =
            typeof savedAt === 'number'
                ? savedAt
                : Date.parse(savedAt);

        if (!Number.isFinite(timestamp)) {
            return 0;
        }

        return Math.max(
            0,
            Date.now() - timestamp
        );
    }

    restoreOrder(order, savedAt) {
        const elapsed =
            this.getOfflineDuration(savedAt);

        const now = this.scene.time.now;

        const expiration = Math.max(
            0,
            Number(order.remainingExpiration) || 0
        );

        const preparation =
            order.remainingPreparation === null
                ? null
                : Math.max(
                    0,
                    Number(order.remainingPreparation) || 0
                );

        return {
            ...order,

            expiresAt:
                now + Math.max(
                    0,
                    expiration - elapsed
                ),

            readyAt:
                preparation === null
                    ? null
                    : now + Math.max(
                        0,
                        preparation - elapsed
                    )
        };
    }
}