/* ML10.1 */

import Phaser from "phaser";
import {
    ECommerceConfig
} from '../config/ECommerceConfig.js';

import {
    toIso
} from '../utils/Isometric.js';



export default class ECommerceMachine {
    constructor(scene, x, y, rotation = 0) {
        this.scene = scene;

        this.type = 'ecommerce';

        this.data = ECommerceConfig.machine;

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

        this.active = true;

        this.orders = [];

        this.totalSales = 0;
        this.completedOrders = 0;

        this.lastOrderTime = scene.time.now;

        this.graphics = scene.add.graphics();

        this.label = scene.add.text(
            0,
            0,
            '',
            {
                fontFamily: 'Arial',
                fontSize: '12px',
                fontStyle: 'bold',
                color: '#ffffff',
                backgroundColor: '#245a78',
                padding: {
                    x: 6,
                    y: 3
                }
            }
        ).setOrigin(0.5);

        this.draw();
    }

    polygon(points, color) {
        this.graphics.fillStyle(color, 1);

        this.graphics.fillPoints(
            points,
            true
        );

        this.graphics.lineStyle(
            1,
            0x34495e,
            0.8
        );

        this.graphics.strokePoints(
            points,
            true
        );
    }

    box(x, y, width, depth, height, color, elevation = 0) {
        const a = toIso(x, y);

        const b = toIso(
            x + width,
            y
        );

        const c = toIso(
            x + width,
            y + depth
        );

        const d = toIso(
            x,
            y + depth
        );

        const shift = (point, amount) => ({
            x: point.x,
            y: point.y - amount
        });

        const dark = Phaser.Display.Color
            .IntegerToColor(color)
            .darken(25)
            .color;

        const medium = Phaser.Display.Color
            .IntegerToColor(color)
            .darken(12)
            .color;

        this.polygon([
            shift(d, elevation),
            shift(c, elevation),
            shift(c, elevation + height),
            shift(d, elevation + height)
        ], medium);

        this.polygon([
            shift(b, elevation),
            shift(c, elevation),
            shift(c, elevation + height),
            shift(b, elevation + height)
        ], dark);

        this.polygon([
            shift(a, elevation + height),
            shift(b, elevation + height),
            shift(c, elevation + height),
            shift(d, elevation + height)
        ], color);
    }

    isWorking() {
        return this.orders.some(
            order => order.status === 'preparing'
        );
    }

    draw() {
        if (!this.active) return;

        this.graphics.clear();

        const x = this.gridX;
        const y = this.gridY;

        const pos=toIso(x+this.width/2,y+this.height/2);
        const key='kiosk993-'+(this.rotation%4);
        if(!this.kiosk993)this.kiosk993=this.scene.add.image(0,0,key).setOrigin(.5,.96);
        if(this.kiosk993.texture.key!==key)this.kiosk993.setTexture(key);
        this.kiosk993.setDisplaySize(126,126).setPosition(pos.x,pos.y+9).setDepth((x+y+this.width+this.height)*100);
        this.label.setVisible(false);
    }

    updateLabel(){this.label.setVisible(false)}

    destroy() {
        this.active = false;

        this.kiosk993?.destroy();
        this.graphics.destroy();

        this.label.destroy();
    }
}

