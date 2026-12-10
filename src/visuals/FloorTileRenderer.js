import { toIso } from '../utils/Isometric.js';

import {
    getFloorTileId,
    getFloorTile
} from '../systems/FloorTileSystem.js';

const ClassicColors = [
    0xeaeae5,
    0xe4e6e1,
    0xe7e8e3,
    0xdfe2dd
];

export default class FloorTileRenderer {
    constructor(floor) {
        this.floor = floor;
        this.graphics = floor.graphics;
    }

    line(x1, y1, x2, y2, color, alpha = 1, width = 1) {
        const a = toIso(x1, y1);
        const b = toIso(x2, y2);

        this.graphics.lineStyle(width, color, alpha);

        this.graphics.lineBetween(
            a.x, a.y, b.x, b.y
        );
    }

    draw(x, y, w, h) {
        const column = x / 2;
        const row = y / 2;

        const id = getFloorTileId(column, row);
        const data = getFloorTile(column, row);

        if (!data) return;

        const points = [
            toIso(x, y),
            toIso(x + w, y),
            toIso(x + w, y + h),
            toIso(x, y + h)
        ];

        const color = id === 'classic'
            ? ClassicColors[
                (column * 7 + row * 13) %
                ClassicColors.length
            ]
            : data.color;

        this.floor.polygon(points, color);

        switch (id) {
            case 'classic':
                this.drawClassic(x, y, w, h);
                break;

            case 'cream':
                this.drawCream(x, y, w, h);
                break;

            case 'wood':
                this.drawWood(x, y, w, h);
                break;

            case 'gray':
                this.drawGray(x, y, w, h);
                break;

            case 'marble':
                this.drawMarble(x, y, w, h, false);
                break;

            case 'luxury':
                this.drawMarble(x, y, w, h, true);
                break;
        }

        this.graphics.lineStyle(
            1,
            id === 'wood' ? 0x795535 : 0xadb4af,
            0.85
        );

        this.graphics.strokePoints(points, true);
    }

    drawClassic(x, y, w, h) {
        this.floor.rectangle(
            x + .08,
            y + .08,
            w - .16,
            h - .16,
            0xffffff,
            .12
        );

        this.floor.rectangle(
            x + w / 2 - .07,
            y + h / 2 - .07,
            .14,
            .14,
            0xb9c6c5,
            .55
        );
    }

    drawCream(x, y, w, h) {
        this.floor.rectangle(
            x + .06,
            y + .06,
            w - .12,
            h - .12,
            0xfff5df,
            .20
        );

        this.line(
            x + .08, y + .08,
            x + w - .08, y + .08,
            0xffffff, .45
        );
    }

    drawWood(x, y, w, h) {
        const colors = [
            0xc39766,
            0xb88a59,
            0xd0a477,
            0xac7d4d
        ];

        const plankWidth = w / 4;

        for (let i = 0; i < 4; i++) {
            const px = x + i * plankWidth;

            this.floor.rectangle(
                px,
                y,
                plankWidth,
                h,
                colors[i]
            );

            this.line(
                px, y,
                px, y + h,
                0x785333, .65
            );

            for (let j = 1; j <= 2; j++) {
                const gx =
                    px + plankWidth * j / 3;

                this.line(
                    gx, y + h * .08,
                    gx, y + h * .92,
                    0x815b39, .18
                );
            }

            const joint =
                y + h * (i % 2 === 0 ? .35 : .70);

            this.line(
                px, joint,
                px + plankWidth, joint,
                0x795535, .6
            );
        }
    }

    drawGray(x, y, w, h) {
        this.floor.rectangle(
            x + .05,
            y + .05,
            w - .10,
            h - .10,
            0xffffff,
            .08
        );

        this.line(
            x + .08, y + .08,
            x + w - .08, y + .08,
            0xe0e4e6, .5
        );
    }

    drawMarble(x, y, w, h, luxury) {
        const color = luxury
            ? 0x94743d
            : 0x9da5a8;

        const veins = [
            [
                [.08, .15],
                [.30, .32],
                [.45, .30],
                [.64, .55],
                [.92, .72]
            ],
            [
                [.30, .04],
                [.48, .18],
                [.70, .22],
                [.90, .40]
            ],
            [
                [.12, .64],
                [.35, .70],
                [.52, .95]
            ]
        ];

        for (const vein of veins) {
            for (let i = 1; i < vein.length; i++) {
                const a = vein[i - 1];
                const b = vein[i];

                this.line(
                    x + a[0] * w,
                    y + a[1] * h,
                    x + b[0] * w,
                    y + b[1] * h,
                    color,
                    .30
                );
            }
        }

        this.floor.rectangle(
            x + .05,
            y + .05,
            w - .10,
            h - .10,
            0xffffff,
            .08
        );
    }
}
