import Phaser from 'phaser';
import { toIso } from '../utils/Isometric.js';

export default class Customer {
    constructor(scene, id, x, y) {
        this.scene = scene;
        this.id = id;

        this.gridX = x;
        this.gridY = y;

        this.state = 'entering';
        this.basket = [];
        this.active = true;

        this.shirtColor = Phaser.Utils.Array.GetRandom([
            0xe35b55,
            0x548bd5,
            0x68b54e,
            0xe4b844,
            0x9b65c8,
            0xf28b42
        ]);

        this.graphics = scene.add.graphics();

        this.label = scene.add.text(0, 0, '', {
            fontFamily: 'Arial',
            fontSize: '15px',
            color: '#ffffff',
            stroke: '#333333',
            strokeThickness: 3
        }).setOrigin(0.5);

        this.position = toIso(x + 0.5, y + 0.5);

        this.draw();
    }

    draw() {
        if (!this.active) return;

        const g = this.graphics;
        const { x, y } = this.position;

        g.clear();

        // Shadow
        g.fillStyle(0x000000, 0.2);
        g.fillEllipse(x, y, 25, 12);

        // Legs
        g.fillStyle(0x39485e, 1);
        g.fillRoundedRect(x - 7, y - 19, 6, 19, 2);
        g.fillRoundedRect(x + 1, y - 19, 6, 19, 2);

        // Shoes
        g.fillStyle(0x303030, 1);
        g.fillEllipse(x - 4, y - 1, 10, 6);
        g.fillEllipse(x + 5, y - 1, 10, 6);

        // Body
        g.fillStyle(this.shirtColor, 1);
        g.fillRoundedRect(x - 11, y - 39, 22, 25, 6);

        // Arms
        g.fillStyle(0xf0c39c, 1);
        g.fillRoundedRect(x - 15, y - 34, 6, 19, 3);
        g.fillRoundedRect(x + 9, y - 34, 6, 19, 3);

        // Head
        g.fillStyle(0xf0c39c, 1);
        g.fillCircle(x, y - 49, 12);

        // Hair
        g.fillStyle(0x60432e, 1);
        g.fillEllipse(x, y - 56, 23, 13);

        // Eyes
        g.fillStyle(0x333333, 1);
        g.fillCircle(x - 4, y - 49, 1.5);
        g.fillCircle(x + 4, y - 49, 1.5);

        // Shopping basket
        if (this.basket.length > 0) {
            g.fillStyle(0xc48a3b, 1);
            g.fillRoundedRect(x + 10, y - 20, 17, 12, 3);

            g.lineStyle(2, 0x674a26, 1);
            g.strokeRect(x + 13, y - 26, 10, 7);
        }

        const depth = (
            this.position.y / 16 + 0.01
        ) * 100;

        g.setDepth(depth);

        this.label.setPosition(x, y - 78);
        this.label.setDepth(depth + 1);
    }

    setState(state, icon = '') {
        this.state = state;
        this.label.setText(icon);
    }

    async moveAlong(path) {
        if (!path || !this.active) return false;

        for (const tile of path.slice(1)) {
            if (!this.active) return false;

            if (
                this.scene.placement.isOccupied(
                    tile.x, tile.y
                )
            ) {
                return false;
            }

            const target = toIso(
                tile.x + 0.5,
                tile.y + 0.5
            );

            await new Promise(resolve => {
                this.scene.tweens.add({
                    targets: this.position,

                    x: target.x,
                    y: target.y,

                    duration: 260,
                    ease: 'Linear',

                    onUpdate: () => this.draw(),

                    onComplete: () => {
                        this.gridX = tile.x;
                        this.gridY = tile.y;

                        resolve();
                    }
                });
            });
        }

        return true;
    }

    wait(duration) {
        return new Promise(resolve => {
            this.scene.time.delayedCall(duration, resolve);
        });
    }

    destroy() {
        this.active = false;

        this.scene.tweens.killTweensOf(this.position);

        this.graphics.destroy();
        this.label.destroy();
    }
}