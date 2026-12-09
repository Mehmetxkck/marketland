import { toIso } from '../utils/Isometric.js';
import { OutfitData } from '../data/OutfitData.js';

export default class Cashier {
    constructor(scene, checkout) {
        this.scene = scene;
        this.checkout = checkout;

        this.outfit = 'classic';

        this.busy = false;
        this.transactions = 0;
        this.totalRevenue = 0;

        this.graphics = scene.add.graphics();

        this.label = scene.add.text(
            0,
            0,
            '',
            {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: '#ffffff',
                stroke: '#333333',
                strokeThickness: 3
            }
        ).setOrigin(0.5);

        this.draw();
    }

    setOutfit(type) {
        if (!OutfitData[type]) return false;

        this.outfit = type;

        this.draw();

        return true;
    }

    setBusy(value) {
        this.busy = value;

        this.draw();
    }

    registerSale(amount) {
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
        const g = this.graphics;

        const position = this.getPosition();

        const x = position.x;
        const y = position.y - 20;

        const outfit = OutfitData[this.outfit];

        g.clear();

        // Body
        g.fillStyle(outfit.shirtColor);

        g.fillRoundedRect(
            x - 14,
            y - 48,
            28,
            29,
            6
        );

        // Apron
        g.fillStyle(outfit.apronColor);

        g.fillRoundedRect(
            x - 8,
            y - 39,
            16,
            19,
            3
        );

        // Arms
        const animationOffset = this.busy
            ? Math.sin(Date.now() / 90) * 5
            : 0;

        g.fillStyle(0xf1c49b);

        g.fillRoundedRect(
            x - 18,
            y - 43 + animationOffset,
            8,
            20,
            3
        );

        g.fillRoundedRect(
            x + 10,
            y - 43 - animationOffset,
            8,
            20,
            3
        );

        // Head
        g.fillStyle(0xf1c49b);

        g.fillCircle(
            x,
            y - 60,
            13
        );

        // Hair
        g.fillStyle(outfit.hairColor);

        g.fillEllipse(
            x,
            y - 69,
            26,
            13
        );

        // Eyes
        g.fillStyle(0x292929);

        g.fillCircle(x - 4, y - 60, 1.5);
        g.fillCircle(x + 4, y - 60, 1.5);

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
            x + 5,
            y - 43,
            6,
            4,
            1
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
        this.graphics.destroy();
        this.label.destroy();
    }
}