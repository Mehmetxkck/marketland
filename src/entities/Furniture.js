// ML10.3
import {draw103} from '../config/Decor103.js';
// ML10.0
import {newState} from '../systems/Gadgets10.js';
import {draw10} from '../visuals/Gadgets10.js';
// ML998

import Phaser from 'phaser';
import { FurnitureData } from '../data/FurnitureData.js';
import { toIso } from '../utils/Isometric.js';

export default class Furniture {
    constructor(scene, type, x, y, rotation = 0) {
        this.scene = scene;
        this.checkoutModel998 = FurnitureData[type]?.checkoutModel998;
        this.type = this.checkoutModel998 ? 'checkout' : type;
        this.gridX = x;
        this.gridY = y;
        this.rotation = rotation;

        this.data = FurnitureData[type];
        if(this.data.boost10)this.power10=newState(type);

        this.width = rotation % 2 === 0
            ? this.data.width
            : this.data.height;

        this.height = rotation % 2 === 0
            ? this.data.height
            : this.data.width;

        this.stock = this.data.startsEmpty
            ? 0
            : this.data.capacity;

        this.graphics = scene.add.graphics();

        this.stockLabel = scene.add.text(0, 0, '', {
            fontFamily: 'Arial',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#ffffff',
            backgroundColor: '#333333',
            padding: {
                x: 4,
                y: 2
            }
        }).setOrigin(0.5);

        this.draw();
    }

    polygon(points, color) {
        const g = this.graphics;

        g.fillStyle(color, 1);
        g.lineStyle(1, 0x594c40, 0.6);

        g.beginPath();
        g.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length; i++) {
            g.lineTo(points[i].x, points[i].y);
        }

        g.closePath();
        g.fillPath();
        g.strokePath();
    }

    box(x, y, w, d, height, color, elevation = 0) {
        const a = toIso(x, y);
        const b = toIso(x + w, y);
        const c = toIso(x + w, y + d);
        const e = toIso(x, y + d);

        const lift = (p, h) => ({
            x: p.x,
            y: p.y - h
        });

        const base = elevation;
        const top = elevation + height;

        const shade = (factor) => {
            const col = Phaser.Display.Color.IntegerToColor(
                color
            );

            return Phaser.Display.Color.GetColor(
                Math.floor(col.red * factor),
                Math.floor(col.green * factor),
                Math.floor(col.blue * factor)
            );
        };

        this.polygon([
            lift(e, base),
            lift(c, base),
            lift(c, top),
            lift(e, top)
        ], shade(0.8));

        this.polygon([
            lift(b, base),
            lift(c, base),
            lift(c, top),
            lift(b, top)
        ], shade(0.65));

        this.polygon([
            lift(a, top),
            lift(b, top),
            lift(c, top),
            lift(e, top)
        ], color);
    }

    draw() {
        if(this.data.decor103)return draw103(this,toIso(this.gridX+this.width/2,this.gridY+this.height/2));
        if(this.data.boost10)return draw10(this);
        this.graphics.clear();

        const x = this.gridX;
        const y = this.gridY;
        const w = this.width;
        const d = this.height;

        this.box(x, y, w, d, 6, 0x8b7355);

        switch (this.type) {
            case 'shelf':
            case 'bakery':
                this.drawShelf();
                break;

            case 'fruit':
                this.drawFruitStand();
                break;

            case 'fridge':
                this.drawFridge();
                break;

            case 'checkout':
                this.drawCheckout();
                break;

            case 'plant':
                this.drawPlant();
                break;
        }

        this.graphics.setDepth(
            (x + y + w + d) * 100
        );
        const center = toIso(
            this.gridX + this.width / 2,
            this.gridY + this.height / 2
        );

        this.stockLabel.setPosition(
            center.x,
            center.y - this.data.visualHeight - 15
        );

        this.stockLabel.setDepth(100001);

        this.stockLabel.setVisible(
            this.data.capacity > 0
        );

        this.stockLabel.setText(
            `${this.stock}/${this.data.capacity}`
        );

        this.stockLabel.setColor(
            this.stock === 0
                ? '#ff6666'
                : '#ffffff'
        );
    }

    drawShelf() {
        const x = this.gridX;
        const y = this.gridY;

        const colors = this.type === 'bakery'
            ? [0xdca44d, 0xeac17c, 0xbb7836]
            : [0xd95a45, 0x62b45c, 0xf4c64e, 0x559bd2];

        const levels = [8, 30, 52];

        for (const elevation of levels) {
            this.box(
                x, y,
                this.width, this.height,
                5, this.data.color,
                elevation
            );

            if (this.stock <= 0) continue;

            for (let i = 0; i < 5; i++) {
                const horizontal = this.width > this.height;

                this.box(
                    x + (horizontal ? i * 0.36 : 0.15),
                    y + (horizontal ? 0.15 : i * 0.36),
                    horizontal ? 0.28 : 0.6,
                    horizontal ? 0.6 : 0.28,
                    15,
                    colors[i % colors.length],
                    elevation + 5
                );
            }
        }

        this.box(
            x, y,
            this.width, this.height,
            5, this.data.color,
            74
        );
    }

    drawFruitStand() {
        this.box(
            this.gridX, this.gridY,
            this.width, this.height,
            28, 0xb7844f
        );

        const colors = [
            0xd93832,
            0xffa12c,
            0x77b842,
            0xf3d34d
        ];

        if (this.stock <= 0) return;

        for (let i = 0; i < 12; i++) {
            const x = this.gridX +
                ((i % 6) + 0.5) * this.width / 6;

            const y = this.gridY +
                (Math.floor(i / 6) + 0.5) * this.height / 2;

            const pos = toIso(x, y);

            this.graphics.fillStyle(
                colors[i % colors.length], 1
            );

            this.graphics.fillCircle(
                pos.x, pos.y - 32, 6
            );

            this.graphics.fillStyle(0xffffff, 0.35);

            this.graphics.fillCircle(
                pos.x - 2, pos.y - 34, 2
            );
        }
    }

    drawFridge() {
        this.box(
            this.gridX, this.gridY,
            this.width, this.height,
            95, 0xb6d8e5
        );

        this.box(
            this.gridX, this.gridY,
            this.width, this.height,
            5, 0xf0f8ff, 95
        );

        const pos = toIso(
            this.gridX + this.width,
            this.gridY + this.height
        );

        this.graphics.lineStyle(3, 0xffffff, 0.8);

        this.graphics.lineBetween(
            pos.x - 12, pos.y - 20,
            pos.x - 12, pos.y - 75
        );
    }

    drawCheckout() {
        this.box(
            this.gridX, this.gridY,
            this.width, this.height,
            30, 0x5799c5
        );

        this.box(
            this.gridX, this.gridY,
            this.width, this.height,
            5, 0xe0e0e0, 30
        );

        this.box(
            this.gridX + 0.15,
            this.gridY + 0.15,
            0.6, 0.6,
            10, 0x333b42, 35
        );

        this.box(
            this.gridX + 0.2,
            this.gridY + 0.2,
            0.35, 0.15,
            15, 0x45515c, 45
        );
    }

    drawPlant() {
        this.box(
            this.gridX + 0.2,
            this.gridY + 0.2,
            0.6, 0.6,
            20, 0xc47a48
        );

        const pos = toIso(
            this.gridX + 0.5,
            this.gridY + 0.5
        );

        this.graphics.fillStyle(0x347c37, 1);
        this.graphics.fillCircle(pos.x, pos.y - 35, 15);

        this.graphics.fillStyle(0x58ac46, 1);
        this.graphics.fillCircle(pos.x - 8, pos.y - 43, 10);
        this.graphics.fillCircle(pos.x + 8, pos.y - 40, 10);
        this.graphics.fillCircle(pos.x, pos.y - 50, 11);
    }

    destroy() {
        this.art10?.destroy();
        this.graphics.destroy();
        this.stockLabel.destroy();
    }
}





