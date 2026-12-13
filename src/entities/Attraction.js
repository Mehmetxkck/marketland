// ML10.5

/* ML10.1 */

// ML10.0
import {draw10} from '../visuals/Gadgets10.js';
import Phaser from 'phaser';

import { toIso } from '../utils/Isometric.js';
import { AttractionData } from '../data/AttractionData.js';

export default class Attraction {
    constructor(scene, type, x, y, rotation = 0) {
        this.scene = scene;
        this.type = type;
        this.data = AttractionData[type];

        this.gridX = x;
        this.gridY = y;
        this.rotation = rotation;

        this.width = rotation % 2
            ? this.data.height
            : this.data.width;

        this.height = rotation % 2
            ? this.data.width
            : this.data.height;

        this.stock = 0;
        this.busy = false;
        this.active = true;
        this.totalUses = 0;
        this.totalRevenue = 0;

        this.loads = this.data.maxLoads ?? 0;

        this.chargedUntil =
            scene.time.now +
            (this.data.chargeDuration ?? 0);

        this.graphics = scene.add.graphics();

        this.label = scene.add.text(0, 0, '', {
            fontFamily: 'Arial',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#333333',
            strokeThickness: 3
        }).setOrigin(0.5);

        this.draw();
    }

    isReady() {
        if (!this.active || this.busy) {
            return false;
        }

        if (this.data.category === 'attraction') {
            return this.scene.time.now < this.chargedUntil;
        }

        return this.loads > 0;
    }

    getRemainingCharge() {
        return Math.max(
            0,
            Math.ceil(
                (this.chargedUntil - this.scene.time.now) / 1000
            )
        );
    }

    polygon(points, color) {
        this.graphics.fillStyle(color);
        this.graphics.fillPoints(points, true);

        this.graphics.lineStyle(1, 0x594d42, 0.65);
        this.graphics.strokePoints(points, true);
    }

    shade(color, factor) {
        const c = Phaser.Display.Color.IntegerToColor(color);

        return Phaser.Display.Color.GetColor(
            Math.min(255, Math.round(c.red * factor)),
            Math.min(255, Math.round(c.green * factor)),
            Math.min(255, Math.round(c.blue * factor))
        );
    }

    box(x, y, width, height, visualHeight, color, elevation = 0) {
        const a = toIso(x, y);
        const b = toIso(x + width, y);
        const c = toIso(x + width, y + height);
        const d = toIso(x, y + height);

        const bottom = p => ({
            x: p.x,
            y: p.y - elevation
        });

        const top = p => ({
            x: p.x,
            y: p.y - elevation - visualHeight
        });

        this.polygon(
            [top(d), top(c), bottom(c), bottom(d)],
            this.shade(color, 0.80)
        );

        this.polygon(
            [top(b), top(c), bottom(c), bottom(b)],
            this.shade(color, 0.65)
        );

        this.polygon(
            [top(a), top(b), top(c), top(d)],
            this.shade(color, 1.12)
        );
    }

    draw() {
        if((this.data.machine10||this.data.fun105)&&this.active)return draw10(this);
        if (!this.active) return;

        this.graphics.clear();

        const center = toIso(
            this.gridX + this.width / 2,
            this.gridY + this.height / 2
        );

        switch (this.type) {
            case 'arcade':
                this.drawArcade(center);
                break;

            case 'kiddieRide':
                this.drawRide(center);
                break;

            case 'vendingMachine':
                this.drawVending(center);
                break;

            case 'capsuleMachine':
                this.drawCapsule(center);
                break;
        }

        const depth = (
            this.gridX +
            this.gridY +
            this.width +
            this.height
        ) * 100;

        this.graphics.setDepth(depth);

        this.label
            .setPosition(
                center.x,
                center.y - this.data.visualHeight - 22
            )
            .setDepth(100002);

        this.updateLabel();
    }

    drawArcade(center) {
        const g = this.graphics;

        this.box(
            this.gridX,
            this.gridY,
            this.width,
            this.height,
            80,
            this.data.color
        );

        g.fillStyle(0x252d42);
        g.fillRoundedRect(
            center.x - 19,
            center.y - 73,
            38,
            28,
            4
        );

        g.fillStyle(this.busy ? 0x8cff7b : 0x5685b2);
        g.fillRoundedRect(
            center.x - 15,
            center.y - 69,
            30,
            20,
            3
        );

        g.fillStyle(0xe9d75b);
        g.fillCircle(center.x - 8, center.y - 58, 4);

        g.fillStyle(0xf16b6b);
        g.fillCircle(center.x + 8, center.y - 55, 3);

        g.fillStyle(0x333333);
        g.fillRect(center.x - 10, center.y - 39, 3, 9);

        g.fillStyle(0xff5555);
        g.fillCircle(center.x - 8, center.y - 40, 4);

        g.fillStyle(0xffdf45);
        g.fillCircle(center.x + 9, center.y - 34, 4);
    }

    drawRide(center) {
        const g = this.graphics;

        this.box(
            this.gridX,
            this.gridY,
            this.width,
            this.height,
            12,
            0xc6a16b
        );

        const offset = this.busy
            ? Math.sin(Date.now() / 120) * 4
            : 0;

        const x = center.x;
        const y = center.y + offset;

        g.fillStyle(0xe87889);
        g.fillEllipse(x, y - 32, 65, 30);

        g.fillRoundedRect(
            x + 12, y - 62, 15, 30, 6
        );

        g.fillEllipse(x + 22, y - 60, 27, 17);

        g.fillStyle(0x734833);
        g.fillCircle(x + 27, y - 63, 2);

        g.fillStyle(0xf3d65b);
        g.fillRoundedRect(
            x - 13, y - 48, 24, 10, 4
        );

        g.fillStyle(0x694a39);
        g.fillRect(x - 20, y - 22, 7, 17);
        g.fillRect(x + 16, y - 22, 7, 17);
    }

    drawVending(center) {
        const g = this.graphics;

        this.box(
            this.gridX,
            this.gridY,
            this.width,
            this.height,
            85,
            this.data.color
        );

        g.fillStyle(0x29485b);
        g.fillRoundedRect(
            center.x - 21,
            center.y - 78,
            32,
            49,
            3
        );

        const colors = [
            0xe95858,
            0x7ec64e,
            0xf3d35d
        ];

        if (this.loads > 0) {
            for (let row = 0; row < 3; row++) {
                for (let col = 0; col < 3; col++) {
                    g.fillStyle(colors[(row + col) % 3]);

                    g.fillRoundedRect(
                        center.x - 18 + col * 9,
                        center.y - 74 + row * 14,
                        6,
                        11,
                        2
                    );
                }
            }
        }

        g.fillStyle(0xeeeeee);
        g.fillRect(center.x + 15, center.y - 60, 8, 20);

        g.fillStyle(0x333333);
        g.fillRect(center.x - 15, center.y - 22, 27, 9);
    }

    drawCapsule(center) {
        const g = this.graphics;

        this.box(
            this.gridX,
            this.gridY,
            this.width,
            this.height,
            28,
            this.data.color
        );

        g.fillStyle(0xc8e6f1, 0.85);
        g.fillCircle(center.x, center.y - 48, 22);

        const colors = [
            0xf26c6c,
            0xf5d657,
            0x78bd65,
            0x649bdf
        ];

        const count = Math.min(this.loads, 8);

        for (let i = 0; i < count; i++) {
            g.fillStyle(colors[i % colors.length]);

            g.fillCircle(
                center.x + Math.cos(i * 2.4) * 12,
                center.y - 45 + Math.sin(i * 2.4) * 11,
                5
            );
        }

        g.lineStyle(2, 0x7fa6b8);
        g.strokeCircle(center.x, center.y - 48, 22);

        g.fillStyle(0xe05a5a);
        g.fillEllipse(center.x, center.y - 68, 35, 9);

        g.fillStyle(0xdddddd);
        g.fillRoundedRect(
            center.x - 8,
            center.y - 23,
            16,
            13,
            3
        );

        g.fillStyle(0x333333);
        g.fillRect(center.x - 4, center.y - 18, 8, 3);
    }

    updateLabel() {
        if(this.data.machine10){
            const empty=this.loads===0;
            this.label.setText(this.busy?'Kullanılıyor':empty?'Doldur · '+this.data.reloadCost+' jeton':this.loads+'/'+this.data.maxLoads);
            this.label.setColor(empty?'#ffdc59':'#ffffff');
            return;
        }
        if (this.busy) {
            this.label.setText('✨');
            return;
        }

        if (this.data.category === 'attraction') {
            const seconds = this.getRemainingCharge();

            this.label.setText(
                seconds > 0 ? '' : 'Şarj et'
            );

            this.label.setColor(
                seconds > 0 ? '#ffffff' : '#ff7777'
            );
        } else {
            this.label.setText(
                `${this.loads}/${this.data.maxLoads}`
            );

            this.label.setColor(
                this.loads > 0 ? '#ffffff' : '#ff7777'
            );
        }
    }

    destroy() {
        this.art10?.destroy();
        this.active = false;

        this.graphics.destroy();
        this.label.destroy();
    }
}





