import { GameConfig } from '../config/GameConfig.js';

import {
    toIso,
    getEntrance
} from '../utils/Isometric.js';

import VisualUpgrade from './VisualUpgrade.js';

function random(x, y, seed = 0) {
    const value = Math.sin(
        x * 127.1 +
        y * 311.7 +
        seed * 74.7
    ) * 43758.5453;

    return value - Math.floor(value);
}

function polygon(g, points, color, alpha = 1) {
    g.fillStyle(color, alpha);

    g.fillPoints(points, true);
}

function isoRect(
    g,
    x,
    y,
    width,
    height,
    color,
    alpha = 1
) {
    polygon(g, [
        toIso(x, y),
        toIso(x + width, y),
        toIso(x + width, y + height),
        toIso(x, y + height)
    ], color, alpha);
}

function line(g, a, b, color, width = 1, alpha = 1) {
    g.lineStyle(width, color, alpha);

    g.lineBetween(
        a.x,
        a.y,
        b.x,
        b.y
    );
}

function ellipse(g, x, y, w, h, color, alpha = 1) {
    g.fillStyle(color, alpha);

    g.fillEllipse(x, y, w, h);
}

function circle(g, x, y, radius, color, alpha = 1) {
    g.fillStyle(color, alpha);

    g.fillCircle(x, y, radius);
}

function drawGrass(g, x, y) {
    const colors = [
        0x91c744,
        0x8ec442,
        0x95c948,
        0x89bf3e
    ];

    const index = Math.floor(
        random(x, y) * colors.length
    );

    isoRect(
        g,
        x,
        y,
        1,
        1,
        colors[index]
    );

    for (let i = 0; i < 3; i++) {
        const p = toIso(
            x + 0.1 + random(x, y, i + 1) * 0.8,
            y + 0.1 + random(y, x, i + 5) * 0.8
        );

        line(
            g,
            p,
            {
                x: p.x - 2,
                y: p.y - 3
            },
            0x689e32,
            1,
            0.35
        );

        line(
            g,
            p,
            {
                x: p.x + 2,
                y: p.y - 4
            },
            0x689e32,
            1,
            0.35
        );
    }
}

function drawPavement(g, x, y) {
    isoRect(
        g,
        x,
        y,
        1,
        1,
        0xd9dcd6
    );

    const points = [
        toIso(x, y),
        toIso(x + 1, y),
        toIso(x + 1, y + 1),
        toIso(x, y + 1)
    ];

    g.lineStyle(1, 0xb9c1bc);

    g.strokePoints(points, true);

    line(
        g,
        toIso(x + 0.5, y),
        toIso(x + 0.5, y + 1),
        0xc3cac4
    );

    line(
        g,
        toIso(x, y + 0.5),
        toIso(x + 1, y + 0.5),
        0xc3cac4
    );

    line(
        g,
        points[0],
        points[1],
        0xf6f7f4
    );
}

function drawRoad(g, width) {
    const startX = -18;
    const endX = width + 18;

    const roadY = -7;
    const roadWidth = 4;

    // Asphalt surface.
    isoRect(
        g,
        startX,
        roadY,
        endX - startX,
        roadWidth,
        0x777e82
    );

    // Asphalt texture.
    for (let x = startX; x < endX; x++) {
        for (let i = 0; i < 5; i++) {
            const p = toIso(
                x + random(x, i, 1),
                roadY + random(x, i, 2) * roadWidth
            );

            circle(
                g,
                p.x,
                p.y,
                0.8,
                0x555d61,
                0.25
            );
        }
    }

    // Road edge lines.
    for (const offset of [0.18, 3.82]) {
        line(
            g,
            toIso(startX, roadY + offset),
            toIso(endX, roadY + offset),
            0xe5e7e3,
            2
        );
    }

    // Dashed center line.
    for (let x = startX; x < endX; x += 2) {
        isoRect(
            g,
            x + 0.25,
            roadY + 1.94,
            1.05,
            0.12,
            0xf1f2ed
        );
    }

    // Zebra crossing.
    const crossingX = 6;

    isoRect(
        g,
        crossingX - 0.25,
        roadY + 0.1,
        2.5,
        roadWidth - 0.2,
        0x6c7377
    );

    for (let i = 0; i < 8; i++) {
        isoRect(
            g,
            crossingX,
            roadY + 0.2 + i * 0.45,
            2,
            0.25,
            0xf2f3ee
        );
    }

    // Raised curbs.
    for (const y of [roadY, roadY + roadWidth]) {
        isoRect(
            g,
            startX,
            y - 0.08,
            endX - startX,
            0.16,
            0xc5ccc7
        );

        line(
            g,
            toIso(startX, y),
            toIso(endX, y),
            0xf2f4ef,
            2
        );
    }
}

function drawTree(g, x, y, size = 1) {
    ellipse(
        g,
        x + 7,
        y + 3,
        48 * size,
        19 * size,
        0x41672a,
        0.22
    );

    g.fillStyle(0x84603c);

    g.fillRect(
        x - 4 * size,
        y - 42 * size,
        8 * size,
        42 * size
    );

    const leaves = [
        [-15, -42, 18, 0x367b35],
        [15, -42, 18, 0x3b8237],
        [0, -58, 23, 0x478e3c],
        [-12, -62, 16, 0x5ca446],
        [12, -64, 16, 0x64ac48],
        [0, -76, 15, 0x79b94d]
    ];

    for (const [dx, dy, r, color] of leaves) {
        circle(
            g,
            x + dx * size,
            y + dy * size,
            r * size,
            color
        );
    }
}

function drawPlanter(g, gridX, gridY) {
    const p = toIso(
        gridX + 0.5,
        gridY + 0.5
    );

    ellipse(
        g,
        p.x,
        p.y + 4,
        38,
        14,
        0x43652c,
        0.2
    );

    g.fillStyle(0x936b49);

    g.fillRoundedRect(
        p.x - 18,
        p.y - 10,
        36,
        14,
        3
    );

    g.fillStyle(0xc89c70);

    g.fillRoundedRect(
        p.x - 20,
        p.y - 13,
        40,
        7,
        2
    );

    ellipse(
        g,
        p.x,
        p.y - 12,
        33,
        9,
        0x71583a
    );

    for (let i = 0; i < 5; i++) {
        const x = p.x - 13 + i * 6;

        circle(
            g,
            x,
            p.y - 19,
            8,
            0x438f39
        );

        circle(
            g,
            x,
            p.y - 24,
            5,
            0x72b64c
        );
    }

    for (let i = 0; i < 4; i++) {
        circle(
            g,
            p.x - 10 + i * 7,
            p.y - 26,
            2.8,
            i % 2 === 0
                ? 0xffdf69
                : 0xf39aaf
        );
    }
}

function drawStreetLamp(g, gridX, gridY) {
    const p = toIso(
        gridX + 0.5,
        gridY + 0.5
    );

    ellipse(
        g,
        p.x + 4,
        p.y + 2,
        22,
        8,
        0x354b3b,
        0.18
    );

    g.fillStyle(0x64757b);

    g.fillRect(
        p.x - 2,
        p.y - 58,
        4,
        58
    );

    g.fillStyle(0x95a4a7);

    g.fillRect(
        p.x - 1,
        p.y - 57,
        1,
        54
    );

    g.fillStyle(0x52656c);

    g.fillRoundedRect(
        p.x - 7,
        p.y - 4,
        14,
        6,
        2
    );

    g.lineStyle(4, 0x64757b);

    g.lineBetween(
        p.x,
        p.y - 57,
        p.x + 13,
        p.y - 64
    );

    ellipse(
        g,
        p.x + 14,
        p.y - 63,
        19,
        8,
        0x697c83
    );

    ellipse(
        g,
        p.x + 14,
        p.y - 60,
        14,
        5,
        0xfff2c4
    );
}

function drawOriginalEnvironment() {
    const g = this.environment;

    const w = GameConfig.mapWidth;
    const h = GameConfig.mapHeight;

    const entrance = getEntrance();

    g.clear();

    this.scene.cameras.main.setBackgroundColor(
        GameConfig.colors.background
    );

    // Continuous grass area.
    isoRect(
        g,
        -18,
        -18,
        w + 36,
        h + 36,
        GameConfig.colors.background
    );

    // Detailed grass and surrounding pavement.
    for (let y = -10; y < h + 10; y++) {
        for (let x = -10; x < w + 10; x++) {
            const insideMarket =
                x >= 0 && x < w &&
                y >= 0 && y < h;

            if (insideMarket) {
                continue;
            }

            const rearPavement =
                y >= -3 && y < 0;

            const oppositePavement =
                y >= -9 && y < -7;

            const frontPavement =
                y === h && x >= 0 && x < w;

            const sidePavement =
                x === w && y >= 0 && y < h;

            const entrancePath =
                x === entrance.x &&
                y > h &&
                y < h + 4;

            if (
                rearPavement ||
                oppositePavement ||
                frontPavement ||
                sidePavement ||
                entrancePath
            ) {
                drawPavement(g, x, y);
            } else {
                drawGrass(g, x, y);
            }
        }
    }

    // Rear road.
    drawRoad(g, w);

    // Planters outside the rear wall.
    for (let x = 1; x < w; x += 3) {
        if (x >= 5 && x <= 8) {
            continue;
        }

        drawPlanter(g, x, -1.5);
    }

    // Street lamps.
    for (let x = -4; x < w + 5; x += 7) {
        drawStreetLamp(g, x, -2.5);
    }

    // Trees remain outside the expandable shop.
    const trees = [
        [-5, -10],
        [3, -10],
        [w + 5, -10],
        [-6, h + 5],
        [w + 5, h + 5]
    ];

    for (const [x, y] of trees) {
        const p = toIso(x, y);

        drawTree(
            g,
            p.x,
            p.y,
            0.9 + random(x, y) * 0.25
        );
    }

    // Entrance decorations.
    drawPlanter(
        g,
        entrance.x - 2,
        h + 1
    );

    drawPlanter(
        g,
        entrance.x + 2,
        h + 1
    );
}

export function installOriginalWorld() {
    if (
        VisualUpgrade.prototype
            .originalWorldInstalled
    ) {
        return;
    }

    VisualUpgrade.prototype
        .originalWorldInstalled = true;

    VisualUpgrade.prototype.drawEnvironment =
        drawOriginalEnvironment;
}