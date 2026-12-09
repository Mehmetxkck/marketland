import { toIso } from '../utils/Isometric.js';

export default class Dirt {
    constructor(scene, id, x, y, type) {
        this.scene = scene;

        this.id = id;

        this.gridX = x;
        this.gridY = y;

        this.type = type;

        this.active = true;

        this.position = toIso(
            x + 0.5,
            y + 0.5
        );

        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-0.5);

        this.draw();
    }

    draw() {
        const g = this.graphics;

        const x = this.position.x;
        const y = this.position.y;

        g.clear();

        g.fillStyle(0x000000, 0.12);

        g.fillEllipse(
            x,
            y + 2,
            24,
            10
        );

        switch (this.type.id) {
            case 'paper':
                this.drawPaper(x, y);
                break;

            case 'spill':
                this.drawSpill(x, y);
                break;

            case 'wrapper':
                this.drawWrapper(x, y);
                break;

            case 'dust':
                this.drawDust(x, y);
                break;
        }
    }

    drawPaper(x, y) {
        const g = this.graphics;

        g.fillStyle(0xffffff);

        g.lineStyle(1, 0xb7b7b7);

        g.fillPoints([
            { x: x - 10, y: y - 4 },
            { x: x + 1, y: y - 8 },
            { x: x + 12, y: y - 2 },
            { x: x + 2, y: y + 5 },
            { x: x - 8, y: y + 2 }
        ], true);

        g.strokePoints([
            { x: x - 10, y: y - 4 },
            { x: x + 1, y: y - 8 },
            { x: x + 12, y: y - 2 },
            { x: x + 2, y: y + 5 },
            { x: x - 8, y: y + 2 }
        ], true);

        g.lineStyle(1, 0xcccccc);

        g.lineBetween(
            x - 4,
            y - 3,
            x + 5,
            y
        );
    }

    drawSpill(x, y) {
        const g = this.graphics;

        g.fillStyle(0x94613e, 0.85);

        g.fillEllipse(
            x,
            y,
            26,
            12
        );

        g.fillEllipse(
            x + 10,
            y + 3,
            12,
            6
        );

        g.fillStyle(0xc18a60, 0.8);

        g.fillEllipse(
            x - 4,
            y - 2,
            13,
            4
        );

        g.fillCircle(
            x - 15,
            y + 3,
            2
        );
    }

    drawWrapper(x, y) {
        const g = this.graphics;

        g.fillStyle(0xe8b74a);

        g.fillPoints([
            { x: x - 12, y: y - 3 },
            { x: x + 5, y: y - 7 },
            { x: x + 12, y: y + 1 },
            { x: x - 4, y: y + 5 }
        ], true);

        g.fillStyle(0xe65b48);

        g.fillPoints([
            { x: x - 6, y: y - 4 },
            { x: x + 3, y: y - 6 },
            { x: x + 7, y: y + 2 },
            { x: x - 2, y: y + 4 }
        ], true);
    }

    drawDust(x, y) {
        const g = this.graphics;

        g.fillStyle(0x918579, 0.65);

        g.fillEllipse(
            x,
            y,
            20,
            8
        );

        g.fillCircle(x - 9, y - 2, 3);
        g.fillCircle(x + 7, y + 2, 3);
        g.fillCircle(x + 12, y - 1, 2);
    }

    destroy() {
        this.active = false;

        this.graphics.destroy();
    }
}