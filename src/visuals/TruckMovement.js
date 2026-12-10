import {
    TruckRoute,
    cityToWorld,
    getTruckDirection
} from './TruckRoute.js';

export default class TruckMovement {
    constructor(truck) {
        this.truck = truck;
        this.scene = truck.scene;

        this.state = 'waiting';
        this.tween = null;
        this.readyCount = 0;

        this.point = { ...TruckRoute.entry };

        this.scene.events.on(
            'update',
            this.syncPosition,
            this
        );

        this.setVisible(false);
    }

    getCityImage() {
        return this.scene.visualUpgrade
            ?.cityBackground?.image;
    }

    syncPosition() {
        const image = this.getCityImage();

        if (!image) return;

        if (this.state === 'waiting') {
            this.setVisible(false);
            return;
        }

        const world = cityToWorld(
            this.point,
            image
        );

        this.truck.position.x = world.x;
        this.truck.position.y = world.y;

        this.truck.draw();

        this.setVisible(true);
    }

    setVisible(visible) {
        const t = this.truck;

        t.graphics?.setVisible(visible);
        t.truckSprite?.setVisible(visible);
        t.status?.setVisible(visible);
        t.hitArea?.setVisible(visible);

        t.logo?.setVisible(
            visible && !t.truckSprite
        );

        const interactive =
            visible && this.state === 'parked';

        if (interactive) {
            if (!t.hitArea.input?.enabled) {
                t.hitArea.setInteractive({
                    useHandCursor: true
                });
            }
        } else {
            t.hitArea?.disableInteractive();
        }
    }

    moveTo(target, complete) {
        this.tween?.stop();

        this.truck.setDirection(
            getTruckDirection(this.point, target)
        );

        const distance = Math.hypot(
            target.x - this.point.x,
            target.y - this.point.y
        );

        this.tween = this.scene.tweens.add({
            targets: this.point,

            x: target.x,
            y: target.y,

            duration: Math.max(
                250,
                distance / 125 * 1000
            ),

            ease: 'Linear',

            onComplete: () => {
                this.tween = null;
                complete?.();
            }
        });
    }

    arrive() {
        this.state = 'arriving';

        Object.assign(
            this.point,
            TruckRoute.entry
        );

        this.syncPosition();

        this.moveTo(TruckRoute.parking, () => {
            this.state = 'parked';

            this.syncPosition();

            if (this.readyCount === 0) {
                this.depart();
                return;
            }

            this.truck.playArrivalEffect();
        });
    }

    depart() {
        this.state = 'departing';

        this.setVisible(true);

        this.moveTo(TruckRoute.exit, () => {
            this.state = 'waiting';

            this.setVisible(false);

            if (this.readyCount > 0) {
                this.arrive();
            }
        });
    }

    update(readyCount) {
        this.readyCount = readyCount;

        if (!this.getCityImage()) return;

        if (
            this.state === 'waiting' &&
            readyCount > 0
        ) {
            this.arrive();
            return;
        }

        if (
            this.state === 'parked' &&
            readyCount === 0
        ) {
            this.depart();
        }
    }

    destroy() {
        this.scene.events.off(
            'update',
            this.syncPosition,
            this
        );

        this.tween?.stop();
        this.tween = null;
    }
}
