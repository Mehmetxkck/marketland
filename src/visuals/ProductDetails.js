function ellipse(g, x, y, w, h, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillEllipse(x, y, w, h);
}

function circle(g, x, y, radius, color) {
    g.fillStyle(color);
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

function packageBox(g, x, y, color, w = 10, h = 15) {
    rect(g, x - w / 2, y - h, w, h, color);

    rect(g, x - w / 2 + 2, y - h + 3,
        w - 4, 5, 0xfff3d9, 1);

    line(g, x - w / 2 + 1, y - h + 2,
        x - w / 2 + 1, y - 2, 0xffffff);

    line(g, x - w / 2 + 2, y - 2,
        x + w / 2 - 2, y - 2, 0x514638);
}

function bottle(g, x, y, color) {
    rect(g, x - 4, y - 13, 8, 13, color, 3);
    rect(g, x - 2, y - 17, 4, 5, color, 1);
    rect(g, x - 3, y - 19, 6, 3, 0xe8e8e8, 1);
    rect(g, x - 3, y - 9, 6, 5, 0xfff8e9, 1);
    line(g, x - 2, y - 12, x - 2, y - 2, 0xffffff);
}

function apple(g, x, y, color) {
    circle(g, x - 2, y - 5, 4, color);
    circle(g, x + 2, y - 5, 4, color);
    circle(g, x - 3, y - 7, 1.5, 0xffd5a2);

    line(g, x, y - 9, x + 1, y - 12, 0x69482c, 2);
    ellipse(g, x + 4, y - 11, 6, 3, 0x51933b);
}

function banana(g, x, y) {
    ellipse(g, x, y - 5, 13, 9, 0xe8b52e);
    ellipse(g, x, y - 6, 9, 5, 0xffe36c);
    circle(g, x - 6, y - 6, 1.5, 0x79532e);
    circle(g, x + 6, y - 7, 1.5, 0x79532e);
}

function bread(g, x, y) {
    ellipse(g, x, y - 5, 13, 10, 0xb97836);
    ellipse(g, x, y - 6, 11, 8, 0xe7b76d);

    for (let i = -3; i <= 3; i += 3) {
        line(g, x + i - 1, y - 9,
            x + i + 1, y - 5, 0xffe1a1, 2);
    }
}

function broccoli(g, x, y) {
    rect(g, x - 2, y - 8, 4, 8, 0x7baa42);

    circle(g, x - 4, y - 9, 4, 0x377b38);
    circle(g, x + 4, y - 9, 4, 0x448d3c);
    circle(g, x, y - 12, 5, 0x559b42);
    circle(g, x - 1, y - 14, 2, 0x83bc58);
}

function carrot(g, x, y) {
    g.fillStyle(0xee8a2b);
    g.fillTriangle(x - 4, y - 11,
        x + 4, y - 11, x, y);

    line(g, x, y - 10, x - 3, y - 16, 0x4f9139, 2);
    line(g, x, y - 10, x + 3, y - 16, 0x4f9139, 2);
}

function meat(g, x, y) {
    rect(g, x - 7, y - 10, 14, 10, 0xe7e0d6);

    ellipse(g, x, y - 5, 12, 8, 0xb94343);
    ellipse(g, x - 1, y - 5, 8, 5, 0xd96b66);
    ellipse(g, x + 2, y - 5, 3, 3, 0xffe3cf);

    line(g, x - 5, y - 8, x + 5, y - 8, 0xffffff);
}

function fish(g, x, y) {
    ellipse(g, x, y - 5, 13, 7, 0x7ca9bf);
    ellipse(g, x, y - 4, 11, 3, 0xc7dce3);

    g.fillStyle(0x64899f);
    g.fillTriangle(x + 5, y - 5,
        x + 10, y - 10, x + 10, y);

    circle(g, x - 4, y - 6, 1.7, 0xffffff);
    circle(g, x - 4, y - 6, 0.8, 0x26343d);
}

function milk(g, x, y) {
    rect(g, x - 5, y - 15, 10, 15, 0xf8f7ee);

    g.fillStyle(0x8bb7d8);
    g.fillTriangle(x - 5, y - 15,
        x, y - 19, x + 5, y - 15);

    rect(g, x - 4, y - 11, 8, 6, 0x76a9d4);
    ellipse(g, x, y - 8, 4, 4, 0xffffff);
}

function snack(g, x, y, color) {
    rect(g, x - 6, y - 16, 12, 16, color, 3);

    rect(g, x - 6, y - 16, 12, 2, 0xf2d99a);
    rect(g, x - 6, y - 2, 12, 2, 0xf2d99a);

    ellipse(g, x, y - 8, 8, 7, 0xffe9a7);
    circle(g, x, y - 8, 2, 0xd18b31);
}

function chocolate(g, x, y) {
    rect(g, x - 5, y - 16, 10, 16, 0x67432f);
    rect(g, x - 4, y - 11, 8, 10, 0xa65b3c);

    for (let i = 0; i < 3; i++) {
        line(g, x - 4, y - 14 + i * 3,
            x + 4, y - 14 + i * 3, 0xd1a174);
    }

    rect(g, x - 4, y - 6, 8, 4, 0xf0ce87);
}

function coffee(g, x, y) {
    rect(g, x - 5, y - 15, 10, 15, 0x79523a);
    rect(g, x - 4, y - 14, 8, 3, 0xc6a176);

    ellipse(g, x, y - 7, 7, 6, 0xe8c899);
    ellipse(g, x, y - 7, 4, 5, 0x543521);

    line(g, x, y - 9, x, y - 5, 0xc89b70);
}

function flower(g, x, y, color) {
    rect(g, x - 4, y - 5, 8, 5, 0xad6944);

    line(g, x, y - 5, x, y - 16, 0x498b40, 2);
    ellipse(g, x - 3, y - 9, 6, 3, 0x69a64b);

    for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5;

        circle(g,
            x + Math.cos(angle) * 3,
            y - 17 + Math.sin(angle) * 3,
            2.8,
            color
        );
    }

    circle(g, x, y - 17, 2, 0xffd45e);
}

function teddy(g, x, y, color) {
    circle(g, x - 4, y - 15, 3, color);
    circle(g, x + 4, y - 15, 3, color);

    ellipse(g, x, y - 5, 11, 10, color);
    circle(g, x, y - 12, 5, color);

    circle(g, x - 5, y - 2, 3, color);
    circle(g, x + 5, y - 2, 3, color);

    ellipse(g, x, y - 10, 6, 4, 0xf0d2ad);

    circle(g, x - 2, y - 13, 0.8, 0x342c27);
    circle(g, x + 2, y - 13, 0.8, 0x342c27);
    circle(g, x, y - 11, 1, 0x342c27);
}

function electronics(g, x, y) {
    rect(g, x - 5, y - 17, 10, 17, 0x34434f);

    rect(g, x - 4, y - 15, 8, 12, 0x7db8d6);

    line(g, x - 3, y - 14,
        x + 3, y - 7, 0xc4e8f5);

    circle(g, x, y - 1.5, 0.8, 0xffffff);
}

export function drawProductDetail(
    g, type, x, y, color, index = 0
) {
    ellipse(g, x, y + 1, 13, 4, 0x000000, 0.12);

    switch (type) {
        case 'fruit':
            if (index % 3 === 1) {
                banana(g, x, y);
            } else {
                apple(g, x, y, color);
            }
            break;

        case 'vegetables':
            if (index % 3 === 1) {
                carrot(g, x, y);
            } else {
                broccoli(g, x, y);
            }
            break;

        case 'bakery':
            bread(g, x, y);
            break;

        case 'meat':
            meat(g, x, y);
            break;

        case 'fish':
            fish(g, x, y);
            break;

        case 'dairy':
            milk(g, x, y);
            break;

        case 'fridge':
            bottle(g, x, y, color);
            break;

        case 'snacks':
            snack(g, x, y, color);
            break;

        case 'chocolate':
            chocolate(g, x, y);
            break;

        case 'coffee':
            coffee(g, x, y);
            break;

        case 'flowers':
            flower(g, x, y, color);
            break;

        case 'toys':
            teddy(g, x, y, color);
            break;

        case 'electronics':
            electronics(g, x, y);
            break;

        case 'frozen':
            packageBox(g, x, y, 0x8dc5e4, 13, 10);
            break;

        case 'cereal':
            packageBox(g, x, y, color, 11, 17);
            break;

        default:
            if (index % 4 === 0) {
                bottle(g, x, y, color);
            } else {
                packageBox(g, x, y, color);
            }
    }
}