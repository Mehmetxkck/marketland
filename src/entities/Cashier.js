import { toIso } from '../utils/Isometric.js';
import { OutfitData } from '../data/OutfitData.js';

export default class Cashier {
    constructor(scene, checkout) {
        this.scene = scene;
        this.checkout = checkout;

        this.outfit = 'classic';
        this.busy = false;
        this.active = true;

        this.transactions = 0;
        this.totalRevenue = 0;

        this.graphics = scene.add.graphics();

        this.label = scene.add.text(0, 0, '', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#ffffff',
            stroke: '#333333',
            strokeThickness: 3
        }).setOrigin(0.5);

        this.draw();
    }

    setOutfit(type) {
        if (!OutfitData[type] || !this.active) {
            return false;
        }

        this.outfit = type;
        this.draw();

        return true;
    }

    setBusy(value) {
        if (!this.active) return;

        this.busy = Boolean(value);
        this.draw();
    }

    registerSale(amount) {
        if (!Number.isFinite(amount) || amount < 0) {
            return;
        }

        this.transactions++;
        this.totalRevenue += amount;
    }

    getPosition() {
        const item = this.checkout;

        return toIso(
            item.gridX + item.width / 2,
            item.gridY + item.height / 2
        );
    }

    draw() {
        if (!this.active) return;

        const g = this.graphics;
        const position = this.getPosition();

        const x = position.x;
        const y = position.y - 20;

        const outfit =
            OutfitData[this.outfit] ??
            OutfitData.classic;

        g.clear();

        const offset = this.busy
            ? Math.sin(this.scene.time.now / 90) * 5
            : 0;

        // Body
        g.fillStyle(0x000000, 0.12);
        g.fillRoundedRect(
            x - 15, y - 48, 30, 30, 7
        );

        g.fillStyle(outfit.shirtColor);
        g.fillRoundedRect(
            x - 14, y - 49, 28, 29, 6
        );

        // Apron
        g.fillStyle(outfit.apronColor);
        g.fillRoundedRect(
            x - 9, y - 40, 18, 21, 3
        );

        g.fillStyle(0xffffff, 0.2);
        g.fillRoundedRect(
            x - 7, y - 37, 5, 15, 2
        );

        // Arms
        g.fillStyle(0xf1c49b);
        g.fillRoundedRect(
            x - 18, y - 43 + offset, 8, 20, 3
        );

        g.fillRoundedRect(
            x + 10, y - 43 - offset, 8, 20, 3
        );

        // Neck
        g.fillStyle(0xd7a37e);
        g.fillRoundedRect(
            x - 5, y - 53, 10, 10, 3
        );

        // Head
        g.fillStyle(0xd7a37e);
        g.fillEllipse(x, y - 60, 28, 29);

        g.fillStyle(0xf1c49b);
        g.fillEllipse(x, y - 61, 26, 27);

        // Ears
        g.fillCircle(x - 12, y - 59, 4);
        g.fillCircle(x + 12, y - 59, 4);

        // Hair
        g.fillStyle(outfit.hairColor);
        g.fillEllipse(x, y - 70, 27, 14);

        g.fillStyle(0xffffff, 0.15);
        g.fillEllipse(x - 5, y - 73, 12, 4);

        // Eyes
        g.fillStyle(0xffffff);
        g.fillEllipse(x - 5, y - 61, 6, 5);
        g.fillEllipse(x + 5, y - 61, 6, 5);

        g.fillStyle(0x292929);
        g.fillCircle(x - 4, y - 61, 1.8);
        g.fillCircle(x + 6, y - 61, 1.8);

        // Smile
        g.lineStyle(1.5, 0x955c46);
        g.beginPath();
        g.moveTo(x - 4, y - 54);
        g.lineTo(x, y - 52);
        g.lineTo(x + 4, y - 54);
        g.strokePath();

        // Name badge
        g.fillStyle(0xf4d45c);
        g.fillRoundedRect(
            x + 5, y - 43, 6, 4, 1
        );

        const depth = (
            this.checkout.gridX +
            this.checkout.gridY +
            this.checkout.width +
            this.checkout.height
        ) * 100 + 1;

        g.setDepth(depth);

        this.label
            .setPosition(x, y - 90)
            .setDepth(depth + 1)
            .setText(this.busy ? '💳' : '');
    }

    destroy() {
        if (!this.active) return;

        this.active = false;

        this.graphics.destroy();
        this.label.destroy();
    }
}