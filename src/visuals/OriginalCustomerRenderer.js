import {
    getOriginalCustomerDesign
} from './OriginalCustomerDesign.js';

const OUTLINE = 0x30201e;

function shade(color, amount) {
    const r = Math.max(
        0, Math.min(255, (color >> 16) + amount)
    );

    const g = Math.max(
        0, Math.min(255, ((color >> 8) & 255) + amount)
    );

    const b = Math.max(
        0, Math.min(255, (color & 255) + amount)
    );

    return (r << 16) | (g << 8) | b;
}

function ellipse(
    g, x, y, w, h, color,
    outline = false, alpha = 1
) {
    g.fillStyle(color, alpha);
    g.fillEllipse(x, y, w, h);

    if (outline) {
        g.lineStyle(1.3, OUTLINE, alpha);
        g.strokeEllipse(x, y, w, h);
    }
}

function circle(g, x, y, r, color, outline = false) {
    ellipse(g, x, y, r * 2, r * 2, color, outline);
}

function rect(
    g, x, y, w, h, color,
    radius = 3, outline = false
) {
    g.fillStyle(color);
    g.fillRoundedRect(x, y, w, h, radius);

    if (outline) {
        g.lineStyle(1.2, OUTLINE);
        g.strokeRoundedRect(x, y, w, h, radius);
    }
}

function line(g, x1, y1, x2, y2, color, width = 1) {
    g.lineStyle(width, color);
    g.lineBetween(x1, y1, x2, y2);
}

function polygon(g, points, color, outline = true) {
    const vertices = points.map(
        ([x, y]) => ({ x, y })
    );

    g.fillStyle(color);
    g.fillPoints(vertices, true);

    if (outline) {
        g.lineStyle(1.3, OUTLINE);
        g.strokePoints(vertices, true);
    }
}

function curve(g, start, control, end, color, width = 1) {
    const points = [];

    for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const u = 1 - t;

        points.push({
            x:
                u * u * start[0] +
                2 * u * t * control[0] +
                t * t * end[0],

            y:
                u * u * start[1] +
                2 * u * t * control[1] +
                t * t * end[1]
        });
    }

    g.lineStyle(width, color);
    g.strokePoints(points, false);
}

function drawBackHair(g, x, y, d) {
    const h = d.hair;
    const light = d.hairLight;

    switch (d.hairstyle) {
        case 'bob':
            ellipse(
                g, x, y + 1,
                49, 49, h, true
            );

            ellipse(
                g, x - 8, y - 15,
                24, 7, light
            );
            break;

        case 'ponytail':
            ellipse(
                g, x + 17, y - 23,
                22, 32, h, true
            );

            ellipse(
                g, x + 17, y - 29,
                13, 17, light
            );

            ellipse(
                g, x + 9, y - 14,
                10, 5, 0xb42b3d
            );

            ellipse(g, x, y, 45, 43, h, true);
            break;

        case 'bun':
            ellipse(
                g, x + 5, y - 25,
                30, 33, h, true
            );

            ellipse(
                g, x + 1, y - 33,
                17, 8, light
            );

            ellipse(g, x, y, 47, 45, h, true);
            break;

        case 'wavy':
            ellipse(g, x, y, 50, 51, h, true);

            for (const side of [-1, 1]) {
                for (let i = 0; i < 4; i++) {
                    const px =
                        x + side * (20 + (i % 2) * 2);

                    const py = y - 8 + i * 10;

                    ellipse(
                        g, px, py,
                        15, 20, h, true
                    );

                    curve(
                        g,
                        [px - 3, py - 6],
                        [px + side * 5, py],
                        [px - 2, py + 7],
                        light,
                        2
                    );
                }
            }
            break;

        case 'curly':
        case 'blonde': {
            const blonde = d.hairstyle === 'blonde';

            const radius = blonde ? 10 : 8;
            const size = blonde ? 24 : 22;

            ellipse(g, x, y - 4, 48, 47, h, true);

            for (let i = 0; i < 14; i++) {
                const a = i / 14 * Math.PI * 2;

                circle(
                    g,
                    x + Math.cos(a) * size,
                    y - 7 + Math.sin(a) * 19,
                    radius,
                    i % 4 === 0 ? light : h,
                    true
                );
            }
            break;
        }

        default:
            ellipse(g, x, y, 46, 45, h, true);
            break;
    }
}

function drawFrontHair(g, x, y, d) {
    const h = d.hair;
    const light = d.hairLight;

    switch (d.hairstyle) {
        case 'bob':
            polygon(g, [
                [x - 23, y + 5],
                [x - 23, y - 13],
                [x - 16, y - 23],
                [x + 9, y - 25],
                [x + 22, y - 13],
                [x + 22, y + 9],
                [x + 15, y + 6],
                [x + 14, y - 10],
                [x - 16, y - 6],
                [x - 17, y + 7]
            ], h);

            curve(
                g,
                [x - 19, y - 13],
                [x, y - 23],
                [x + 19, y - 16],
                light, 3
            );
            break;

        case 'ponytail':
            ellipse(
                g, x, y - 17,
                45, 23, h, true
            );

            polygon(g, [
                [x - 21, y - 13],
                [x - 12, y - 24],
                [x + 17, y - 19],
                [x + 21, y - 4],
                [x + 8, y - 9],
                [x - 10, y - 13],
                [x - 20, y - 4]
            ], h);

            curve(
                g,
                [x - 16, y - 18],
                [x + 4, y - 29],
                [x + 17, y - 14],
                light, 4
            );
            break;

        case 'messy':
        case 'spiky': {
            const points = [
                [x - 23, y + 1],
                [x - 25, y - 10],
                [x - 19, y - 12],
                [x - 25, y - 20],
                [x - 12, y - 19],
                [x - 15, y - 27],
                [x, y - 24],
                [x + 12, y - 28],
                [x + 11, y - 22],
                [x + 25, y - 15],
                [x + 19, y - 10],
                [x + 23, y + 2],
                [x + 15, y - 8],
                [x + 5, y - 5],
                [x - 1, y - 10],
                [x - 9, y - 5],
                [x - 15, y - 10]
            ];

            polygon(g, points, h);

            curve(
                g,
                [x - 17, y - 17],
                [x, y - 27],
                [x + 18, y - 17],
                light, 3
            );
            break;
        }

        case 'wavy':
            ellipse(
                g, x - 10, y - 16,
                26, 23, h, true
            );

            ellipse(
                g, x + 12, y - 15,
                26, 24, h, true
            );

            curve(
                g,
                [x - 20, y - 5],
                [x - 10, y - 30],
                [x + 3, y - 15],
                light, 3
            );

            curve(
                g,
                [x + 3, y - 18],
                [x + 24, y - 21],
                [x + 19, y + 4],
                light, 3
            );
            break;

        case 'curly':
        case 'blonde':
            for (let i = 0; i < 7; i++) {
                const px = x - 21 + i * 7;

                const py =
                    y - 17 -
                    Math.sin(i / 6 * Math.PI) * 7;

                circle(
                    g, px, py, 9,
                    i % 3 === 0 ? light : h,
                    true
                );
            }
            break;

        case 'bun':
            polygon(g, [
                [x - 22, y + 1],
                [x - 22, y - 15],
                [x - 10, y - 25],
                [x + 13, y - 24],
                [x + 23, y - 9],
                [x + 20, y + 1],
                [x + 11, y - 8],
                [x - 4, y - 12],
                [x - 14, y - 17]
            ], h);

            curve(
                g,
                [x - 15, y - 17],
                [x + 1, y - 6],
                [x + 18, y - 5],
                light, 3
            );
            break;

        default:
            ellipse(
                g, x, y - 18,
                44, 21, h, true
            );

            polygon(g, [
                [x - 21, y - 13],
                [x + 20, y - 17],
                [x + 17, y - 4],
                [x + 6, y - 10],
                [x - 6, y - 5],
                [x - 16, y - 9],
                [x - 21, y + 1]
            ], h);
            break;
    }
}

function drawEye(g, x, y, d, facing, blink, scale = 1) {
    const w = 13 * scale;
    const h = 10 * scale;

    if (blink) {
        curve(
            g,
            [x - w / 2, y],
            [x, y + 4],
            [x + w / 2, y],
            OUTLINE, 1.7
        );

        return;
    }

    ellipse(
        g, x, y, w, h,
        0xfffcf6, true
    );

    ellipse(
        g,
        x + facing * 1.3,
        y + 0.2,
        8 * scale,
        9 * scale,
        d.eyes
    );

    ellipse(
        g,
        x + facing * 1.3,
        y,
        4.8 * scale,
        6.5 * scale,
        0x20191b
    );

    circle(
        g,
        x - 1 + facing,
        y - 2,
        1.7 * scale,
        0xffffff
    );

    circle(
        g,
        x + 2 + facing,
        y + 2,
        0.8 * scale,
        0xffffff
    );

    curve(
        g,
        [x - w / 2, y - 1],
        [x, y - h / 1.4],
        [x + w / 2, y - 1],
        OUTLINE, 1.8
    );
}

function drawFace(g, x, y, d, customer) {
    const back = customer.direction === 'back';
    const facing = customer.facing || 1;

    const blink =
        (
            customer.scene.time.now +
            customer.id * 137
        ) % 4300 < 100;

    if (back) {
        ellipse(
            g, x, y,
            44, 43, d.hair, true
        );

        curve(
            g,
            [x - 15, y - 10],
            [x, y - 24],
            [x + 15, y - 10],
            d.hairLight, 3
        );

        return;
    }

    circle(
        g, x - 20, y + 3,
        4, d.skin, true
    );

    circle(
        g, x + 20, y + 3,
        4, d.skin, true
    );

    ellipse(
        g, x, y,
        43, 43,
        shade(d.skin, -15), true
    );

    ellipse(
        g, x - 1, y - 2,
        39, 38, d.skin
    );

    ellipse(
        g, x - 9, y - 12,
        17, 8,
        0xffffff, false, 0.12
    );

    const faceX = x + facing * 2;

    drawEye(
        g, faceX - 9, y + 1,
        d, facing, blink,
        facing === 1 ? 0.88 : 1
    );

    drawEye(
        g, faceX + 9, y + 1,
        d, facing, blink,
        facing === -1 ? 0.88 : 1
    );

    // Eyebrows
    curve(
        g,
        [faceX - 15, y - 7],
        [faceX - 9, y - 10],
        [faceX - 3, y - 7],
        d.hair, 1.8
    );

    curve(
        g,
        [faceX + 3, y - 7],
        [faceX + 9, y - 10],
        [faceX + 15, y - 7],
        d.hair, 1.8
    );

    // Cheeks
    ellipse(
        g, faceX - 13, y + 9,
        8, 4, 0xe98589, false, 0.4
    );

    ellipse(
        g, faceX + 13, y + 9,
        8, 4, 0xe98589, false, 0.4
    );

    // Nose
    curve(
        g,
        [faceX, y + 4],
        [faceX + facing * 3, y + 8],
        [faceX - 1, y + 9],
        shade(d.skin, -40), 1.2
    );

    // Mouth
    curve(
        g,
        [faceX - 4, y + 13],
        [
            faceX,
            y + (customer.happiness >= 50 ? 17 : 10)
        ],
        [faceX + 4, y + 13],
        0xa24d50, 1.6
    );
}

function drawHat(g, x, y, d) {
    switch (d.hat) {
        case 'cowboy':
            ellipse(
                g, x, y - 19,
                67, 17, 0xa77a30, true
            );

            polygon(g, [
                [x - 19, y - 22],
                [x - 15, y - 43],
                [x - 8, y - 46],
                [x + 1, y - 42],
                [x + 13, y - 45],
                [x + 19, y - 38],
                [x + 21, y - 21]
            ], 0xd0a35a);

            ellipse(
                g, x, y - 21,
                48, 7, 0x9c6c2d
            );
            break;

        case 'beret':
            ellipse(
                g, x + 2, y - 24,
                55, 29, 0x64166f, true
            );

            ellipse(
                g, x - 6, y - 31,
                31, 10, 0x8d3895
            );

            ellipse(
                g, x, y - 13,
                42, 7, 0x421347
            );

            rect(
                g, x - 1, y - 42,
                4, 7, 0x64166f, 2, true
            );
            break;

        case 'fedora':
            ellipse(
                g, x, y - 20,
                64, 15, 0x1b171a, true
            );

            rect(
                g, x - 20, y - 45,
                40, 25, 0x151416, 8, true
            );

            rect(
                g, x - 20, y - 27,
                40, 7, 0x52333a, 2
            );

            ellipse(
                g, x - 4, y - 39,
                24, 6, 0x363034
            );
            break;

        case 'royal':
            ellipse(
                g, x, y - 18,
                65, 16, 0x639de3, true
            );

            polygon(g, [
                [x - 20, y - 21],
                [x - 16, y - 43],
                [x + 19, y - 34],
                [x + 16, y - 14]
            ], 0x80b7f0);

            polygon(g, [
                [x - 19, y - 26],
                [x + 18, y - 17],
                [x + 17, y - 11],
                [x - 20, y - 20]
            ], 0x3b78bd, false);

            polygon(g, [
                [x - 12, y - 29],
                [x - 30, y - 49],
                [x - 19, y - 45],
                [x - 34, y - 58],
                [x - 15, y - 48],
                [x - 9, y - 34]
            ], 0x405f98);

            circle(
                g, x + 14, y - 20,
                4, 0x4fd4e3, true
            );

            circle(
                g, x + 13, y - 21,
                1.5, 0xe9ffff
            );
            break;
    }
}

function drawAccessories(g, x, y, d, customer) {
    const back = customer.direction === 'back';

    if (!back && d.glasses) {
        for (const side of [-1, 1]) {
            g.lineStyle(2.7, 0x282124);

            g.strokeRoundedRect(
                x + side * 10 - 9,
                y - 6,
                18, 15, 4
            );
        }

        line(
            g,
            x - 1, y - 1,
            x + 1, y - 1,
            0x282124, 3
        );
    }

    if (!back && d.beard) {
        curve(
            g,
            [x - 16, y + 8],
            [x - 13, y + 23],
            [x, y + 19],
            d.hair, 4
        );

        curve(
            g,
            [x, y + 19],
            [x + 13, y + 23],
            [x + 16, y + 8],
            d.hair, 4
        );

        ellipse(
            g, x - 4, y + 11,
            8, 4, d.hair
        );

        ellipse(
            g, x + 4, y + 11,
            8, 4, d.hair
        );
    }

    if (d.flower) {
        const fx = x + 20;
        const fy = y - 16;

        for (let i = 0; i < 5; i++) {
            const angle = i * Math.PI * 2 / 5;

            circle(
                g,
                fx + Math.cos(angle) * 5,
                fy + Math.sin(angle) * 5,
                4,
                0xfff4e6
            );
        }

        circle(g, fx, fy, 3, 0xf3c55d);
    }

    if (d.hat) {
        drawHat(g, x, y, d);
    }
}

function drawBody(g, x, y, groundY, d, customer) {
    const phase =
        customer.scene.time.now / 85;

    const stride = customer.walking
        ? Math.sin(phase) * 4
        : 0;

    // Legs and shoes
    for (const side of [-1, 1]) {
        const footX =
            x + side * 5 + side * stride;

        line(
            g,
            x + side * 5, y - 15,
            footX, groundY - 4,
            OUTLINE, 7
        );

        line(
            g,
            x + side * 5, y - 15,
            footX, groundY - 5,
            d.pants, 5
        );

        ellipse(
            g,
            footX,
            groundY - 3,
            10, 6,
            0x38292a, true
        );
    }

    // Arms
    for (const side of [-1, 1]) {
        const swing = stride * side;

        line(
            g,
            x + side * 9, y - 31,
            x + side * 14 + swing, y - 16,
            OUTLINE, 7
        );

        line(
            g,
            x + side * 9, y - 31,
            x + side * 14 + swing, y - 16,
            d.skin, 5
        );

        circle(
            g,
            x + side * 14 + swing,
            y - 16,
            3.5, d.skin, true
        );
    }

    // Torso
    if (d.dress) {
        polygon(g, [
            [x - 9, y - 36],
            [x + 9, y - 36],
            [x + 7, y - 26],
            [x + 13, y - 12],
            [x - 13, y - 12],
            [x - 7, y - 26]
        ], d.shirt);

        polygon(g, [
            [x + 4, y - 35],
            [x + 9, y - 35],
            [x + 7, y - 26],
            [x + 13, y - 12],
            [x + 6, y - 12]
        ], shade(d.shirt, -25), false);

    } else {
        rect(
            g, x - 10, y - 36,
            20, 22, d.shirt, 5, true
        );

        rect(
            g, x + 4, y - 33,
            5, 17, shade(d.shirt, -22), 2
        );
    }

    if (customer.direction !== 'back') {
        if (d.suit) {
            polygon(g, [
                [x - 6, y - 35],
                [x + 6, y - 35],
                [x, y - 21]
            ], 0xffffff, false);

            polygon(g, [
                [x, y - 33],
                [x - 2, y - 30],
                [x, y - 22],
                [x + 2, y - 30]
            ], 0x692b36, false);
        } else {
            curve(
                g,
                [x - 5, y - 35],
                [x, y - 28],
                [x + 5, y - 35],
                shade(d.shirt, -35), 1.5
            );
        }
    }

    rect(
        g, x - 4, y - 41,
        8, 9, d.skin, 3, true
    );
}

export function drawOriginalCustomer(customer) {
    if (!customer.active || !customer.graphics) {
        return;
    }

    const g = customer.graphics;

    const d = getOriginalCustomerDesign(
        customer.type?.id
    );

    const x = customer.position.x;
    const groundY = customer.position.y;

    const bounce = customer.walking
        ? Math.abs(
            Math.sin(customer.scene.time.now / 85)
        ) * 1.5
        : 0;

    const y = groundY - bounce;
    const headY = y - 57;

    g.clear();

    // Ground shadow
    ellipse(
        g, x, groundY,
        32, 10,
        0x000000, false, 0.18
    );

    drawBody(
        g, x, y,
        groundY, d, customer
    );

    drawBackHair(g, x, headY, d);

    drawFace(
        g, x, headY,
        d, customer
    );

    if (customer.direction !== 'back') {
        drawFrontHair(g, x, headY, d);
    }

    drawAccessories(
        g, x, headY,
        d, customer
    );

    // Existing basket system
    customer.drawBasket(g, x, y);

    // Preserve isometric depth
    const depth =
        (groundY / 16 + 0.01) * 100;

    g.setDepth(depth);

    const tallHat =
        d.hat ||
        d.hairstyle === 'bun' ||
        d.hairstyle === 'ponytail';

    customer.label
        .setPosition(
            x,
            y - (tallHat ? 122 : 100)
        )
        .setDepth(depth + 1);
}