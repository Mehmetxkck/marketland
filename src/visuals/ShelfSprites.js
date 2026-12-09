import Phaser from 'phaser';
import ProductSprites from './ProductSprites.js';

const ShelfStyles = {
    shelf: { color: 0xb78d57, rows: 3 },
    fruit: { color: 0x91b55a, rows: 2 },
    fridge: { color: 0x83b9d4, rows: 3 },
    bakery: { color: 0xc49b63, rows: 3 },
    vegetables: { color: 0x86a653, rows: 2 },
    meat: { color: 0xd6d6d6, rows: 2 },
    fish: { color: 0x9dc7d6, rows: 2 },
    dairy: { color: 0xc5d9e8, rows: 3 },
    snacks: { color: 0xe4b25b, rows: 3 },
    chocolate: { color: 0x976b49, rows: 3 },
    coffee: { color: 0x99704e, rows: 3 },
    cereal: { color: 0xd9b76a, rows: 3 },
    frozen: { color: 0x9cc8e2, rows: 2 },
    flowers: { color: 0x91b16b, rows: 2 },
    toys: { color: 0xc8a6d8, rows: 3 },
    electronics: { color: 0x9ba5b3, rows: 2 }
};

export default class ShelfSprites {
    constructor(scene) {
        this.scene = scene;

        this.products = new ProductSprites(scene);

        this.products.createAll();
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

    getStockState(stock, capacity) {
        if (!capacity || stock <= 0) return 0;

        return Math.min(
            4,
            Math.ceil(stock / capacity * 4)
        );
    }

    getKey(type, rotation, stockState) {
        return [
            'market-shelf-v1',
            type,
            rotation,
            stockState
        ].join('-');
    }

    drawBox(g, x, y, width, depth, height, color) {
        const half = depth / 2;

        const a = { x, y };
        const b = {
            x: x + width,
            y: y + width / 2
        };
        const c = {
            x: b.x - depth,
            y: b.y + half
        };
        const d = {
            x: x - depth,
            y: y + half
        };

        g.fillStyle(this.shade(color, -30));

        g.fillPoints([
            d,
            c,
            { x: c.x, y: c.y - height },
            { x: d.x, y: d.y - height }
        ], true);

        g.fillStyle(this.shade(color, -45));

        g.fillPoints([
            c,
            b,
            { x: b.x, y: b.y - height },
            { x: c.x, y: c.y - height }
        ], true);

        g.fillStyle(this.shade(color, 35));

        g.fillPoints([
            { x: a.x, y: a.y - height },
            { x: b.x, y: b.y - height },
            { x: c.x, y: c.y - height },
            { x: d.x, y: d.y - height }
        ], true);
    }

    create(type, rotation, stock, capacity) {
        const state =
            this.getStockState(stock, capacity);

        const key =
            this.getKey(type, rotation, state);

        if (this.scene.textures.exists(key)) {
            return key;
        }

        const style =
            ShelfStyles[type] ?? ShelfStyles.shelf;

        const textureWidth = 192;
        const textureHeight = 192;

        const rt = this.scene.add.renderTexture(
            0,
            0,
            textureWidth,
            textureHeight
        );

        rt.setVisible(false);

        const g = this.scene.make.graphics({
            x: 0,
            y: 0,
            add: false
        });

        // Ground shadow
        g.fillStyle(0x000000, 0.12);
        g.fillEllipse(96, 160, 120, 25);

        // Base
        this.drawBox(
            g,
            65,
            126,
            95,
            35,
            12,
            style.color
        );

        // Backboard
        this.drawBox(
            g,
            65,
            126,
            95,
            8,
            95,
            style.color
        );

        // Shelf boards
        for (let row = 0; row < style.rows; row++) {
            this.drawBox(
                g,
                65,
                117 - row * 27,
                95,
                35,
                5,
                style.color
            );
        }

        rt.draw(g, 0, 0);

        g.destroy();

        const columns = 5;
        const totalSlots = columns * style.rows;

        const visibleProducts =
            Math.ceil(totalSlots * state / 4);

        const productImages = [];

        for (let index = 0; index < visibleProducts; index++) {
            const row = Math.floor(index / columns);
            const column = index % columns;

            const x = 42 + column * 19;

            const y =
                124 +
                column * 9.5 -
                row * 27;

            const image = this.scene.add.image(
                x,
                y,
                this.products.create(type, index % 3)
            );

            image.setOrigin(0.5, 1);
            image.setScale(0.52);

            productImages.push(image);

            rt.draw(image);
        }

        for (const image of productImages) {
            image.destroy();
        }

        rt.saveTexture(key);
        rt.destroy();

        return key;
    }

    createImage(
        type,
        x,
        y,
        rotation,
        stock,
        capacity
    ) {
        const key = this.create(
            type,
            rotation,
            stock,
            capacity
        );

        return this.scene.add.image(x, y, key)
            .setOrigin(0.5, 0.85)
            .setFlipX(rotation % 2 !== 0);
    }

    updateImage(image, item) {
        image.setTexture(
            this.create(
                item.type,
                item.rotation,
                item.stock,
                item.data.capacity
            )
        );

        image.setFlipX(
            item.rotation % 2 !== 0
        );
    }
}