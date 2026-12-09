import Phaser from 'phaser';

const Palettes = {
    shelf: [0xe85b42, 0xf4ce54, 0x79ad50],
    fruit: [0xe94d36, 0xf5a832, 0x82bd49],
    fridge: [0xe8f4ff, 0x74b8dc, 0x9dd9eb],
    bakery: [0xc58b43, 0xe3b567, 0xf2d59a],
    vegetables: [0x4f9c45, 0x86b84e, 0xd87735],
    meat: [0xbc4545, 0xe98080, 0xf4c3b6],
    fish: [0x769ab8, 0x9dc9db, 0x527e9e],
    dairy: [0xffffff, 0x8dbde8, 0xf4df9c],
    snacks: [0xf4bc42, 0xe96b35, 0x77a94c],
    chocolate: [0x74432c, 0xb87a49, 0xeee0bb],
    coffee: [0x593d2b, 0xa57549, 0xd9b582],
    cereal: [0xe6ad3e, 0xe06e43, 0x91b95b],
    frozen: [0x75bde4, 0xe4f5ff, 0x8d9fe0],
    flowers: [0xe875a0, 0xeec84f, 0xa47ed1],
    toys: [0xf26c5c, 0x75b6e6, 0xf1d454],
    electronics: [0x434c58, 0x8796a5, 0xc7d8e4]
};

export default class ProductSprites {
    constructor(scene) {
        this.scene = scene;
    }

    getKey(type, variant = 0) {
        return `market-product-${type}-${variant}`;
    }

    shade(color, amount) {
        const c =
            Phaser.Display.Color.IntegerToColor(color);

        return Phaser.Display.Color.GetColor(
            Phaser.Math.Clamp(c.red + amount, 0, 255),
            Phaser.Math.Clamp(c.green + amount, 0, 255),
            Phaser.Math.Clamp(c.blue + amount, 0, 255)
        );
    }

    createAll() {
        for (const type of Object.keys(Palettes)) {
            for (let variant = 0; variant < 3; variant++) {
                this.create(type, variant);
            }
        }
    }

    create(type, variant = 0) {
        const key = this.getKey(type, variant);

        if (this.scene.textures.exists(key)) {
            return key;
        }

        const palette =
            Palettes[type] ?? Palettes.shelf;

        const color =
            palette[variant % palette.length];

        const g = this.scene.make.graphics({
            x: 0,
            y: 0,
            add: false
        });

        switch (type) {
            case 'fruit':
            case 'vegetables':
                this.drawFruit(g, color);
                break;

            case 'fridge':
            case 'dairy':
                this.drawBottle(g, color);
                break;

            case 'bakery':
                this.drawBread(g, color);
                break;

            case 'meat':
                this.drawMeat(g, color);
                break;

            case 'fish':
                this.drawFish(g, color);
                break;

            case 'flowers':
                this.drawFlower(g, color);
                break;

            case 'electronics':
                this.drawElectronics(g, color);
                break;

            default:
                this.drawPackage(g, color);
        }

        g.generateTexture(key, 40, 48);
        g.destroy();

        return key;
    }

    drawPackage(g, color) {
        g.fillStyle(this.shade(color, -30));

        g.fillPoints([
            { x: 7, y: 12 },
            { x: 25, y: 17 },
            { x: 25, y: 43 },
            { x: 7, y: 38 }
        ], true);

        g.fillStyle(color);

        g.fillPoints([
            { x: 25, y: 17 },
            { x: 34, y: 10 },
            { x: 34, y: 36 },
            { x: 25, y: 43 }
        ], true);

        g.fillStyle(this.shade(color, 45));

        g.fillPoints([
            { x: 7, y: 12 },
            { x: 16, y: 5 },
            { x: 34, y: 10 },
            { x: 25, y: 17 }
        ], true);

        g.fillStyle(0xffffff, 0.85);

        g.fillRoundedRect(10, 20, 12, 10, 2);

        g.fillStyle(color);

        g.fillRect(12, 23, 8, 3);
    }

    drawFruit(g, color) {
        g.fillStyle(0x000000, 0.12);
        g.fillEllipse(20, 40, 28, 7);

        g.fillStyle(this.shade(color, -35));
        g.fillEllipse(20, 27, 28, 28);

        g.fillStyle(color);
        g.fillEllipse(19, 25, 26, 26);

        g.fillStyle(this.shade(color, 45));
        g.fillEllipse(13, 18, 8, 10);

        g.lineStyle(3, 0x65432b);
        g.lineBetween(20, 14, 22, 6);

        g.fillStyle(0x529744);
        g.fillEllipse(27, 9, 13, 6);
    }

    drawBottle(g, color) {
        g.fillStyle(this.shade(color, -30));
        g.fillRoundedRect(10, 15, 20, 29, 5);

        g.fillStyle(color);
        g.fillRoundedRect(11, 14, 18, 27, 5);

        g.fillRoundedRect(15, 7, 10, 12, 3);

        g.fillStyle(0x4d82b8);
        g.fillRoundedRect(14, 3, 12, 6, 2);

        g.fillStyle(0xffffff, 0.9);
        g.fillRoundedRect(12, 23, 16, 12, 2);

        g.fillStyle(0x6b9cc8);
        g.fillRect(15, 27, 10, 3);

        g.fillStyle(0xffffff, 0.35);
        g.fillRoundedRect(13, 16, 3, 23, 2);
    }

    drawBread(g, color) {
        g.fillStyle(this.shade(color, -35));
        g.fillRoundedRect(4, 17, 32, 24, 12);

        g.fillStyle(color);
        g.fillRoundedRect(4, 14, 31, 23, 12);

        g.lineStyle(3, this.shade(color, 55));

        for (let x = 11; x <= 27; x += 8) {
            g.lineBetween(x, 17, x - 3, 26);
        }
    }

    drawMeat(g, color) {
        g.fillStyle(0xe9e9e9);
        g.fillRoundedRect(3, 12, 34, 30, 5);

        g.fillStyle(this.shade(color, -25));
        g.fillEllipse(20, 26, 28, 23);

        g.fillStyle(color);
        g.fillEllipse(19, 25, 25, 20);

        g.fillStyle(0xffd9cb);
        g.fillEllipse(24, 23, 8, 6);

        g.lineStyle(1, 0xffffff, 0.6);
        g.strokeRoundedRect(4, 13, 32, 28, 4);
    }

    drawFish(g, color) {
        g.fillStyle(color);
        g.fillEllipse(17, 25, 27, 16);

        g.fillPoints([
            { x: 28, y: 25 },
            { x: 38, y: 15 },
            { x: 38, y: 35 }
        ], true);

        g.fillStyle(this.shade(color, 45));
        g.fillEllipse(16, 29, 23, 7);

        g.fillStyle(0xffffff);
        g.fillCircle(8, 22, 4);

        g.fillStyle(0x242424);
        g.fillCircle(7, 22, 2);

        g.lineStyle(1, this.shade(color, -30));
        g.lineBetween(13, 19, 13, 31);
    }

    drawFlower(g, color) {
        g.fillStyle(0x9e6343);
        g.fillPoints([
            { x: 9, y: 30 },
            { x: 31, y: 30 },
            { x: 27, y: 45 },
            { x: 13, y: 45 }
        ], true);

        g.lineStyle(3, 0x4e9442);
        g.lineBetween(20, 32, 20, 13);

        g.fillStyle(0x65ad4e);
        g.fillEllipse(13, 25, 13, 7);
        g.fillEllipse(27, 20, 13, 7);

        g.fillStyle(color);

        for (let i = 0; i < 6; i++) {
            const angle = i * Math.PI / 3;

            g.fillCircle(
                20 + Math.cos(angle) * 7,
                11 + Math.sin(angle) * 7,
                5
            );
        }

        g.fillStyle(0xf7ce48);
        g.fillCircle(20, 11, 5);
    }

    drawElectronics(g, color) {
        g.fillStyle(0x30363d);
        g.fillRoundedRect(3, 6, 34, 27, 3);

        g.fillStyle(0x8fc8df);
        g.fillRoundedRect(6, 9, 28, 20, 2);

        g.fillStyle(0xc7e9f4, 0.6);
        g.fillPoints([
            { x: 6, y: 9 },
            { x: 25, y: 9 },
            { x: 6, y: 26 }
        ], true);

        g.fillStyle(color);
        g.fillRect(17, 33, 6, 8);
        g.fillRoundedRect(10, 40, 20, 4, 2);
    }

    createImage(type, x, y, variant = 0) {
        const key = this.create(type, variant);

        return this.scene.add.image(x, y, key)
            .setOrigin(0.5, 1);
    }
}