import { toIso } from '../utils/Isometric.js';

export default class TruckMovement {
    constructor(truck) {
        this.truck = truck;
        this.scene = truck.scene;

        this.state = 'waiting';
        this.tween = null;

        this.parking = {
            x: truck.position.x,
            y: truck.position.y
        };

        this.entry = toIso(-2, -15);
        this.exit = toIso(-2, 5);

        this.setPosition(this.entry);
        this.setVisible(false);
    }

    setPosition(point) {
        this.truck.position.x = point.x;
        this.truck.position.y = point.y;

        this.truck.draw();
    }

    setVisible(visible) {
        const truck = this.truck;

        truck.graphics?.setVisible(visible);
        truck.truckSprite?.setVisible(visible);
        truck.status?.setVisible(visible);
        truck.hitArea?.setVisible(visible);

        truck.logo?.setVisible(
            visible && !truck.truckSprite
        );

        if (visible) {
            truck.hitArea?.setInteractive({
                useHandCursor: true
            });
        } else {
            truck.hitArea?.disableInteractive();
        }
    }

    getDirection(from, to) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;

        if (dy >= 0) {
            return dx >= 0
                ? 'frontRight'
                : 'frontLeft';
        }

        return dx >= 0
            ? 'rearRight'
            : 'rearLeft';
    }

    moveTo(target, onComplete) {
        this.tween?.stop();

        const position = this.truck.position;

        const direction = this.getDirection(
            position,
            target
        );

        this.truck.setDirection(direction);

        const distance = Math.hypot(
            target.x - position.x,
            target.y - position.y
        );

        this.tween = this.scene.tweens.add({
            targets: position,

            x: target.x,
            y: target.y,

            duration: Math.max(
                300,
                distance / 100 * 1000
            ),

            ease: 'Linear',

            onUpdate: () => {
                this.truck.draw();
            },

            onComplete: () => {
                this.tween = null;
                onComplete?.();
            }
        });
    }

    arrive() {
        this.state = 'arriving';

        this.setPosition(this.entry);
        this.setVisible(true);

        this.moveTo(this.parking, () => {
            this.state = 'parked';
        });
    }

    depart() {
        this.state = 'departing';

        this.moveTo(this.exit, () => {
            this.state = 'waiting';

            this.setPosition(this.entry);
            this.setVisible(false);
        });
    }

    update(readyCount) {
        if (this.state === 'waiting') {
            if (readyCount > 0) {
                this.arrive();
            } else {
                this.setVisible(false);
            }

            return;
        }

        if (this.state === 'parked') {
            if (readyCount === 0) {
                this.depart();
            }

            return;
        }

        if (
            this.state === 'departing' &&
            readyCount > 0
        ) {
            this.state = 'arriving';

            this.moveTo(this.parking, () => {
                this.state = 'parked';
            });
        }
    }

    destroy() {
        this.tween?.stop();
        this.tween = null;
    }
}
