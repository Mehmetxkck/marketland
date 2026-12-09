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
            this.gridX + 0.5,
            this.gridY + 0.5
        );

        this.graphics = scene.add.graphics();

        this.draw();
    }

    draw() {
        if (!this.active) return;

        const g = this.graphics;

        this.position = toIso(
            this.gridX + 0.5,
            this.gridY + 0.5
        );

        const x = this.position.x;
        const y = this.position.y;

        g.clear();

        g.fillStyle(0x000000, 0.1);

        g.fillEllipse(
            x,
            y + 2,
            28,
            12
        );

        switch (this.type.id) {
            case 'paper':
                this.drawPaper(g, x, y);
                break;

            case 'spill':
                this.drawSpill(g, x, y);
                break;

            case 'wrapper':
                this.drawWrapper(g, x, y);
                break;

            case 'dust':
                this.drawDust(g, x, y);
                break;

            default:
                g.fillStyle(this.type.color);
                g.fillEllipse(x, y, 24, 12);
        }

        g.setDepth(
            (this.gridX + this.gridY + 1) * 100 - 5
        );
    }

    drawPaper(g, x, y) {
        const points = [
            { x: x - 13, y: y - 3 },
            { x: x + 3, y: y - 10 },
            { x: x + 14, y: y - 3 },
            { x: x - 2, y: y + 5 }
        ];

        g.fillStyle(0xf3efe5);
        g.fillPoints(points, true);

        g.lineStyle(1, 0xb7b0a2);
        g.strokePoints(points, true);

        g.lineStyle(1, 0xa5a5a5);

        g.lineBetween(
            x - 6, y - 3,
            x + 4, y - 7
        );

        g.lineBetween(
            x - 3, y,
            x + 7, y - 4
        );
    }

    drawSpill(g, x, y) {
        g.fillStyle(this.type.color, 0.7);

        g.fillEllipse(x, y, 30, 13);

        g.fillEllipse(
            x - 11,
            y + 3,
            12,
            7
        );

        g.fillEllipse(
            x + 12,
            y - 3,
            10,
            5
        );

        g.fillStyle(0xffffff, 0.3);

        g.fillEllipse(
            x - 4,
            y - 2,
            12,
            3
        );
    }

    drawWrapper(g, x, y) {
        g.fillStyle(0xd87543);

        g.fillPoints([
            { x: x - 14, y: y - 4 },
            { x: x - 7, y: y - 2 },
            { x: x + 7, y: y - 7 },
            { x: x + 14, y: y - 9 },
            { x: x + 11, y: y - 1 },
            { x: x - 5, y: y + 5 },
            { x: x - 14, y: y + 3 }
        ], true);

        g.fillStyle(0xf4cc65);

        g.fillEllipse(
            x,
            y - 2,
            12,
            6
        );

        g.lineStyle(1, 0xffffff, 0.6);

        g.lineBetween(
            x - 6, y - 4,
            x + 7, y - 7
        );
    }

    drawDust(g, x, y) {
        g.fillStyle(0x999080, 0.6);

        const particles = [
            [-9, 0, 4],
            [-4, -4, 5],
            [3, -2, 4],
            [9, 2, 3],
            [0, 4, 4],
            [-12, 4, 2],
            [12, -3, 2]
        ];

        for (const [dx, dy, radius] of particles) {
            g.fillCircle(
                x + dx,
                y + dy,
                radius
            );
        }
    }

    destroy() {
        if (!this.active) return;

        this.active = false;

        this.graphics.destroy();
    }
}