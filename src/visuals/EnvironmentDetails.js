import { GameConfig } from '../config/GameConfig.js';
import Furniture from '../entities/Furniture.js';
import { toIso } from '../utils/Isometric.js';
import VisualUpgrade from './VisualUpgrade.js';

function ellipse(g, x, y, w, h, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillEllipse(x, y, w, h);
}

function circle(g, x, y, radius, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillCircle(x, y, radius);
}

function rect(g, x, y, w, h, color, radius = 2) {
    g.fillStyle(color);
    g.fillRoundedRect(x, y, w, h, radius);
}

function line(g, x1, y1, x2, y2, color, width = 1) {
    g.lineStyle(width, color);
    g.lineBetween(x1, y1, x2, y2);
}

function polygon(g, points, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillPoints(points, true);
}

function random(x, y, seed = 0) {
    const value = Math.sin(
        x * 127.1 + y * 311.7 + seed * 74.7
    ) * 43758.5453;

    return value - Math.floor(value);
}

function tile(g, x, y, color, border = null) {
    const points = [
        toIso(x, y),
        toIso(x + 1, y),
        toIso(x + 1, y + 1),
        toIso(x, y + 1)
    ];

    polygon(g, points, color);

    if (border !== null) {
        g.lineStyle(1, border, 0.7);
        g.strokePoints(points, true);
    }
}

function drawGrass(g, x, y) {
    const colors = [
        0x91bb70,
        0x96bf74,
        0x8db76b,
        0x93bc72
    ];

    tile(
        g,
        x,
        y,
        colors[Math.floor(random(x, y) * colors.length)]
    );

    for (let i = 0; i < 5; i++) {
        const p = toIso(
            x + 0.1 + random(x, y, i + 1) * 0.8,
            y + 0.1 + random(y, x, i + 8) * 0.8
        );

        g.lineStyle(1, 0x628e48, 0.22);

        g.lineBetween(
            p.x,
            p.y,
            p.x - 2,
            p.y - 3
        );

        g.lineBetween(
            p.x,
            p.y,
            p.x + 2,
            p.y - 4
        );
    }
}

function drawPavement(g, x, y) {
    tile(g, x, y, 0xd0cbbd, 0xb1ad9f);

    const a = toIso(x + 0.5, y);
    const b = toIso(x + 0.5, y + 1);
    const c = toIso(x, y + 0.5);
    const d = toIso(x + 1, y + 0.5);

    line(g, a.x, a.y, b.x, b.y, 0xbdb8aa);
    line(g, c.x, c.y, d.x, d.y, 0xbdb8aa);

    const top = toIso(x, y);
    const right = toIso(x + 1, y);

    line(
        g,
        top.x,
        top.y,
        right.x,
        right.y,
        0xece7da
    );
}

function drawTree(g, x, y, size = 1) {
    ellipse(
        g,
        x + 8 * size,
        y + 3,
        48 * size,
        19 * size,
        0x314c26,
        0.18
    );

    rect(
        g,
        x - 5 * size,
        y - 47 * size,
        10 * size,
        47 * size,
        0x805a37
    );

    rect(
        g,
        x - 3 * size,
        y - 43 * size,
        3 * size,
        40 * size,
        0xb68a55
    );

    const leaves = [
        [-16, -43, 19, 0x3c793b],
        [16, -43, 19, 0x397337],
        [0, -62, 24, 0x478a3e],
        [-14, -65, 17, 0x5b9f48],
        [14, -65, 17, 0x4e943f],
        [0, -79, 18, 0x69aa50],
        [-9, -78, 9, 0x83bd60]
    ];

    for (const [dx, dy, radius, color] of leaves) {
        circle(
            g,
            x + dx * size,
            y + dy * size,
            radius * size,
            color
        );
    }
}

function drawBush(g, x, y) {
    ellipse(g, x + 2, y + 2, 34, 12, 0x314c26, 0.15);

    circle(g, x - 10, y - 8, 10, 0x417d37);
    circle(g, x + 10, y - 8, 10, 0x417d37);
    circle(g, x, y - 14, 13, 0x589b45);
    circle(g, x - 5, y - 19, 7, 0x77b557);
}

function drawFlower(g, x, y, color) {
    line(g, x, y, x, y - 14, 0x4e8c3b, 2);

    ellipse(g, x - 3, y - 5, 7, 3, 0x69a84a);
    ellipse(g, x + 3, y - 8, 7, 3, 0x69a84a);

    for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5;

        circle(
            g,
            x + Math.cos(angle) * 3,
            y - 15 + Math.sin(angle) * 3,
            2.7,
            color
        );
    }

    circle(g, x, y - 15, 2, 0xf4d45e);
}

function drawFlowerBed(g, x, y) {
    ellipse(g, x, y, 45, 21, 0x7e6241);
    ellipse(g, x, y - 2, 40, 16, 0x9b7850);

    const colors = [
        0xe77b8c,
        0xf2d35b,
        0xe8e0f0,
        0xb18ad4
    ];

    for (let i = 0; i < 8; i++) {
        drawFlower(
            g,
            x - 15 + (i % 4) * 10,
            y - Math.floor(i / 4) * 7,
            colors[i % colors.length]
        );
    }
}

function drawEnvironment() {
    const g = this.environment;

    const w = GameConfig.mapWidth;
    const h = GameConfig.mapHeight;

    const scenery = [];

    g.clear();

    for (let y = -6; y < h + 6; y++) {
        for (let x = -6; x < w + 6; x++) {
            if (
                x >= 0 && x < w &&
                y >= 0 && y < h
            ) {
                continue;
            }

            const pavement =
                (y === h && x >= 0 && x < w) ||
                (x === w && y >= 0 && y < h) ||
                (x === 6 && y > h);

            if (pavement) {
                drawPavement(g, x, y);
                continue;
            }

            drawGrass(g, x, y);

            const distanceFromMarket =
                x < -1 ||
                y < -1 ||
                x > w + 1 ||
                y > h + 1;

            if (!distanceFromMarket) continue;

            const value = random(x, y, 9);
            const p = toIso(x + 0.5, y + 0.5);

            if (value < 0.035) {
                scenery.push({
                    type: 'tree',
                    x: p.x,
                    y: p.y,
                    size: 0.7 + random(x, y, 4) * 0.35
                });
            } else if (value < 0.085) {
                scenery.push({
                    type: 'bush',
                    x: p.x,
                    y: p.y
                });
            } else if (value < 0.115) {
                scenery.push({
                    type: 'flowers',
                    x: p.x,
                    y: p.y
                });
            }
        }
    }

    scenery.sort((a, b) => a.y - b.y);

    for (const item of scenery) {
        if (item.type === 'tree') {
            drawTree(g, item.x, item.y, item.size);
        } else if (item.type === 'bush') {
            drawBush(g, item.x, item.y);
        } else {
            drawFlowerBed(g, item.x, item.y);
        }
    }

    // Entrance flower beds.
    for (const x of [4.5, 8.5]) {
        const p = toIso(x, h + 1.5);

        drawFlowerBed(g, p.x, p.y);
    }
}

function drawPot(g, x, y, color = 0xc47a48) {
    ellipse(g, x, y + 2, 31, 11, 0x000000, 0.13);

    polygon(g, [
        { x: x - 15, y: y - 22 },
        { x: x + 15, y: y - 22 },
        { x: x + 10, y: y },
        { x: x - 10, y: y }
    ], color);

    ellipse(g, x, y - 22, 31, 12, 0x9a5c38);
    ellipse(g, x, y - 22, 25, 8, 0x5d4934);

    line(
        g,
        x - 10,
        y - 17,
        x - 7,
        y - 4,
        0xe3a477,
        3
    );
}

function drawPlant(g, x, y) {
    drawPot(g, x, y);

    line(g, x, y - 22, x, y - 55, 0x5b7136, 3);

    const leaves = [
        [-10, -32, 11, 0x438a3b],
        [10, -35, 12, 0x4c9940],
        [-12, -45, 10, 0x61ad4c],
        [12, -47, 10, 0x559e42],
        [0, -55, 13, 0x70b753]
    ];

    for (const [dx, dy, radius, color] of leaves) {
        circle(g, x + dx, y + dy, radius, color);
    }
}

function drawPalm(g, x, y) {
    drawPot(g, x, y, 0xb8905d);

    line(g, x, y - 22, x - 3, y - 78, 0x8d6841, 7);
    line(g, x - 2, y - 24, x - 5, y - 77, 0xc5a16b, 2);

    for (let i = 0; i < 6; i++) {
        line(
            g,
            x - 5,
            y - 29 - i * 7,
            x + 2,
            y - 31 - i * 7,
            0x725333
        );
    }

    for (let i = 0; i < 7; i++) {
        const angle = i * Math.PI * 2 / 7;

        const dx = Math.cos(angle) * 27;
        const dy = Math.sin(angle) * 12;

        const start = {
            x: x - 3,
            y: y - 78
        };

        polygon(g, [
            start,
            {
                x: start.x + dx * 0.6,
                y: start.y + dy - 9
            },
            {
                x: start.x + dx,
                y: start.y + dy + 7
            },
            {
                x: start.x + dx * 0.45,
                y: start.y + dy + 4
            }
        ], i % 2 ? 0x438b3d : 0x6aaf4c);

        line(
            g,
            start.x,
            start.y,
            start.x + dx,
            start.y + dy + 7,
            0x367333
        );
    }

    circle(g, x - 3, y - 78, 5, 0x427f38);
}

function drawFlowerPot(g, x, y) {
    drawPot(g, x, y);

    const colors = [
        0xe67b9e,
        0xf4d75a,
        0xb18ad5,
        0xf2eee4
    ];

    for (let i = 0; i < 6; i++) {
        drawFlower(
            g,
            x - 11 + (i % 3) * 11,
            y - 22 - Math.floor(i / 3) * 10,
            colors[i % colors.length]
        );
    }
}

function drawStatue(item, x, y) {
    const g = item.graphics;

    item.box(
        item.gridX + 0.1,
        item.gridY + 0.1,
        0.8, 0.8,
        10, 0xc9c5b9
    );

    rect(g, x - 12, y - 25, 24, 15, 0xaaa79e);
    rect(g, x - 9, y - 23, 5, 11, 0xdcd9d0);

    // Sculpted body.
    ellipse(g, x, y - 39, 24, 30, 0xb8b7b0);
    ellipse(g, x - 4, y - 41, 12, 25, 0xd8d6cf);

    line(g, x - 8, y - 46, x - 14, y - 31, 0xb1b0a9, 6);
    line(g, x + 8, y - 46, x + 13, y - 34, 0xa19f98, 6);

    ellipse(g, x, y - 63, 19, 23, 0xc8c6bd);
    ellipse(g, x - 3, y - 65, 10, 17, 0xe1dfd5);
    ellipse(g, x, y - 72, 20, 10, 0xa7a59c);

    line(g, x - 5, y - 62, x - 1, y - 62, 0x8e8b82);
    line(g, x + 2, y - 62, x + 6, y - 62, 0x8e8b82);

    ellipse(g, x, y - 58, 4, 5, 0xb1aea4);
}

function drawFountain(g, x, y) {
    ellipse(g, x, y + 4, 100, 42, 0x000000, 0.14);

    ellipse(g, x, y - 3, 96, 42, 0x8c9294);
    ellipse(g, x, y - 9, 96, 42, 0xc5c9c7);
    ellipse(g, x, y - 10, 80, 30, 0x4e9fc3);
    ellipse(g, x, y - 12, 70, 24, 0x85c9df);

    g.lineStyle(2, 0xc6eef6, 0.7);

    g.strokeEllipse(x, y - 12, 57, 19);
    g.strokeEllipse(x, y - 12, 35, 12);

    rect(g, x - 8, y - 43, 16, 32, 0xb9bfbe);
    rect(g, x - 6, y - 42, 4, 29, 0xe0e4df);

    ellipse(g, x, y - 43, 38, 14, 0x9ba7aa);
    ellipse(g, x, y - 46, 36, 12, 0xcdd7d8);
    ellipse(g, x, y - 47, 27, 7, 0x79c4df);

    circle(g, x, y - 52, 5, 0xb2c3c5);

    for (const side of [-1, 1]) {
        g.lineStyle(2, 0xc8efff, 0.9);

        g.beginPath();
        g.moveTo(x, y - 54);
        g.lineTo(x + side * 9, y - 63);
        g.lineTo(x + side * 17, y - 54);
        g.lineTo(x + side * 25, y - 14);
        g.strokePath();

        for (let i = 0; i < 4; i++) {
            circle(
                g,
                x + side * (16 + i * 2),
                y - 46 + i * 9,
                1.6,
                0xd8f5ff,
                0.8
            );
        }
    }
}

function drawClock(g, x, y) {
    ellipse(g, x, y + 2, 38, 12, 0x000000, 0.13);

    rect(g, x - 16, y - 80, 32, 80, 0x795132, 4);
    rect(g, x - 12, y - 76, 24, 70, 0xb48752, 3);

    rect(g, x - 19, y - 84, 38, 7, 0x8d633c);
    rect(g, x - 19, y - 6, 38, 7, 0x6e4b30);

    circle(g, x, y - 63, 13, 0x65472c);
    circle(g, x, y - 63, 11, 0xf5e6bd);

    for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;

        circle(
            g,
            x + Math.cos(angle) * 8,
            y - 63 + Math.sin(angle) * 8,
            0.8,
            0x795735
        );
    }

    line(g, x, y - 63, x - 4, y - 68, 0x4f3928, 2);
    line(g, x, y - 63, x + 6, y - 65, 0x4f3928);

    rect(g, x - 8, y - 45, 16, 34, 0x594733);

    line(g, x, y - 43, x, y - 20, 0xd8b358, 2);
    circle(g, x, y - 20, 6, 0xd4a844);
    circle(g, x - 1, y - 21, 3, 0xf1d078);
}

function drawAquarium(item, x, y) {
    const g = item.graphics;

    item.box(
        item.gridX,
        item.gridY,
        item.width,
        item.height,
        22,
        0x795b40
    );

    rect(g, x - 27, y - 72, 54, 51, 0x456575, 3);
    rect(g, x - 24, y - 68, 48, 43, 0x75c4db, 2);

    rect(g, x - 24, y - 34, 48, 9, 0xdac28b);

    for (let i = 0; i < 5; i++) {
        circle(
            g,
            x - 19 + i * 9,
            y - 30,
            2.5,
            i % 2 ? 0xa99577 : 0xe8d5a7
        );
    }

    // Aquatic plants.
    for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
            line(
                g,
                x + side * 17,
                y - 29,
                x + side * (10 + i * 5),
                y - 44 - i * 3,
                0x4c985b,
                3
            );
        }
    }

    // Fish.
    const fish = [
        [-11, -52, 0xf3a143],
        [12, -43, 0xe47b6a],
        [4, -60, 0xf1d15d]
    ];

    for (const [dx, dy, color] of fish) {
        const fx = x + dx;
        const fy = y + dy;

        ellipse(g, fx, fy, 13, 8, color);

        g.fillStyle(color);

        g.fillTriangle(
            fx + 5, fy,
            fx + 10, fy - 5,
            fx + 10, fy + 5
        );

        circle(g, fx - 4, fy - 1, 1, 0x293d46);
    }

    for (let i = 0; i < 4; i++) {
        g.lineStyle(1, 0xe0f7ff, 0.8);

        g.strokeCircle(
            x + 17 - i * 2,
            y - 42 - i * 7,
            2 + i % 2
        );
    }

    // Glass reflections.
    line(g, x - 20, y - 65, x - 20, y - 38, 0xd5f5ff, 2);
    line(g, x - 15, y - 65, x - 15, y - 52, 0xc3eaf4);

    rect(g, x - 29, y - 75, 58, 6, 0x354d57);
    rect(g, x - 29, y - 24, 58, 5, 0x354d57);
}

const decorationTypes = new Set([
    'plant',
    'palm',
    'flowerspot',
    'statue',
    'fountain',
    'clock',
    'aquarium'
]);

export function installEnvironmentDetails() {
    if (VisualUpgrade.prototype.environmentDetailsInstalled) {
        return;
    }

    VisualUpgrade.prototype.environmentDetailsInstalled = true;

    VisualUpgrade.prototype.drawEnvironment = drawEnvironment;

    const originalDraw = Furniture.prototype.draw;

    Furniture.prototype.draw = function (...args) {
        if (!decorationTypes.has(this.type)) {
            return originalDraw.apply(this, args);
        }

        try {
            const g = this.graphics;

            const p = toIso(
                this.gridX + this.width / 2,
                this.gridY + this.height / 2
            );

            g.clear();

            switch (this.type) {
                case 'plant':
                    drawPlant(g, p.x, p.y);
                    break;

                case 'palm':
                    drawPalm(g, p.x, p.y);
                    break;

                case 'flowerspot':
                    drawFlowerPot(g, p.x, p.y);
                    break;

                case 'statue':
                    drawStatue(this, p.x, p.y);
                    break;

                case 'fountain':
                    drawFountain(g, p.x, p.y);
                    break;

                case 'clock':
                    drawClock(g, p.x, p.y);
                    break;

                case 'aquarium':
                    drawAquarium(this, p.x, p.y);
                    break;
            }

            g.setDepth(
                (
                    this.gridX +
                    this.gridY +
                    this.width +
                    this.height
                ) * 100
            );

            this.stockLabel?.setVisible(false);

        } catch (error) {
            console.warn(
                'Decoration rendering failed:',
                error
            );

            return originalDraw.apply(this, args);
        }
    };
}