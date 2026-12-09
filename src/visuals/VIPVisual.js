import Customer from '../entities/Customer.js';

export function installVIPVisual() {
    const prototype = Customer.prototype;

    if (prototype.vipVisualInstalled) return;

    prototype.vipVisualInstalled = true;

    const originalDraw = prototype.draw;
    const originalDestroy = prototype.destroy;

    prototype.draw = function (...args) {
        const result = originalDraw.apply(this, args);

        if (!this.active || !this.isVIP) {
            this.vipGraphics?.clear();
            return result;
        }

        if (!this.vipGraphics) {
            this.vipGraphics = this.scene.add.graphics();
        }

        const g = this.vipGraphics;

        const x = this.position.x;
        const y = this.position.y;

        const pulse =
            0.7 + Math.sin(this.scene.time.now / 250) * 0.3;

        g.clear();

        // Gold ground ring
        g.lineStyle(2, 0xffd34e, pulse);

        g.strokeEllipse(
            x,
            y,
            38,
            14
        );

        // Golden jacket
        g.fillStyle(0xdda62c, 1);

        g.fillRoundedRect(
            x - 13,
            y - 47,
            26,
            26,
            5
        );

        // White shirt
        g.fillStyle(0xfff5df);

        g.fillTriangle(
            x - 6, y - 47,
            x + 6, y - 47,
            x, y - 27
        );

        // Bow tie
        g.fillStyle(0x33281c);

        g.fillTriangle(
            x - 5, y - 44,
            x - 5, y - 38,
            x, y - 41
        );

        g.fillTriangle(
            x + 5, y - 44,
            x + 5, y - 38,
            x, y - 41
        );

        // Gold buttons
        g.fillStyle(0xffe68b);

        g.fillCircle(x, y - 32, 1.8);
        g.fillCircle(x, y - 26, 1.8);

        // Sparkles
        for (let i = 0; i < 3; i++) {
            const angle =
                this.scene.time.now / 500 +
                i * Math.PI * 2 / 3;

            const sx =
                x + Math.cos(angle) * 23;

            const sy =
                y - 35 + Math.sin(angle) * 18;

            g.fillStyle(0xffdf70, pulse);

            g.fillTriangle(
                sx, sy - 4,
                sx - 3, sy,
                sx + 3, sy
            );

            g.fillTriangle(
                sx, sy + 4,
                sx - 3, sy,
                sx + 3, sy
            );
        }

        g.setDepth(
            this.graphics.depth + 1
        );

        return result;
    };

    prototype.destroy = function (...args) {
        this.vipGraphics?.destroy();
        this.vipGraphics = null;

        return originalDestroy.apply(this, args);
    };
}

export default class VIPVisual {
    constructor(scene) {
        this.scene = scene;

        this.timer = scene.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => this.update()
        });
    }

    update() {
        for (
            const customer
            of this.scene.customerSystem.customers
        ) {
            if (
                customer.active &&
                customer.isVIP &&
                !customer.walking
            ) {
                customer.draw();
            }
        }
    }

    destroy() {
        this.timer?.remove();
    }
}