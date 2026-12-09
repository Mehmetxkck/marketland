import Customer from '../entities/Customer.js';

const CUSTOMER_TYPES = [
    'daily',
    'student',
    'sporty',
    'fashionista',
    'homelover',
    'tourist',
    'clubber',
    'geek',
    'hobbyist',
    'celebrity',
    'tycoon',
    'royal'
];

const SPRITE_HEIGHT = 62;
const WALK_SPEED = 95;

function getTextureKey(type) {
    return `original-customer-${type}`;
}

function getTextureURL(type) {
    return `${import.meta.env.BASE_URL}assets/customers/${type}.png`;
}

function loadCustomerTextures(scene) {
    if (scene.originalCustomerTexturesRequested) {
        return;
    }

    scene.originalCustomerTexturesRequested = true;

    for (const type of CUSTOMER_TYPES) {
        const key = getTextureKey(type);

        if (!scene.textures.exists(key)) {
            scene.load.image(
                key,
                getTextureURL(type)
            );
        }
    }

    scene.load.once('complete', () => {
        const customers =
            scene.customerSystem?.customers ?? [];

        for (const customer of customers) {
            if (customer.active) {
                customer.draw();
            }
        }
    });

    if (!scene.load.isLoading()) {
        scene.load.start();
    }
}

function createCustomerSprite(customer, key) {
    const sprite = customer.scene.add.image(
        customer.position.x,
        customer.position.y,
        key
    );

    sprite.setOrigin(0.5, 1);

    const scale = Math.min(
        SPRITE_HEIGHT / Math.max(1, sprite.height),
        54 / Math.max(1, sprite.width)
    );

    sprite.setScale(scale);

    customer.originalSprite = sprite;
    customer.originalSpriteScale = scale;

    customer.characterAnimation = {
        previousBasketSize: customer.basket.length,
        pickupUntil: 0,
        phase: (Number(customer.id) || 0) * 0.7
    };

    customer.basketGraphics =
        customer.scene.add.graphics();

    return sprite;
}

function getCustomerSprite(customer) {
    const type = customer.type?.id ?? 'daily';
    const key = getTextureKey(type);

    if (!customer.scene.textures.exists(key)) {
        return null;
    }

    if (!customer.originalSprite) {
        return createCustomerSprite(customer, key);
    }

    return customer.originalSprite;
}

function drawShadow(customer) {
    const g = customer.graphics;

    g.clear();

    g.fillStyle(0x000000, 0.16);

    g.fillEllipse(
        customer.position.x,
        customer.position.y,
        23,
        8
    );
}

function drawBasket(customer, x, y, depth) {
    const g = customer.basketGraphics;

    g.clear();
    g.setDepth(depth + 0.5);

    if (!customer.basket.length) {
        return;
    }

    const facing =
        customer.facing < 0 ? -1 : 1;

    const bx = x + facing * 15;
    const by = y - 17;

    // Basket handle.
    g.lineStyle(1.5, 0x69472f);

    g.strokeRoundedRect(
        bx - 5,
        by - 10,
        10,
        12,
        3
    );

    // Basket body.
    g.fillStyle(0x985337);

    g.fillRoundedRect(
        bx - 9,
        by - 3,
        18,
        12,
        3
    );

    g.fillStyle(0xd58a57);

    g.fillRoundedRect(
        bx - 7,
        by - 2,
        14,
        9,
        2
    );

    g.lineStyle(1, 0xa05a38);

    for (let i = -4; i <= 4; i += 4) {
        g.lineBetween(
            bx + i,
            by,
            bx + i,
            by + 5
        );
    }

    const colors = [
        0xe7c24b,
        0x76b64a,
        0x71aee0,
        0xe97757
    ];

    const count = Math.min(
        customer.basket.length,
        4
    );

    for (let i = 0; i < count; i++) {
        g.fillStyle(colors[i]);

        g.fillRoundedRect(
            bx - 7 + i * 4,
            by - 7,
            4,
            7,
            1
        );
    }
}

function drawVIP(customer, sprite) {
    if (!customer.isVIP) {
        return;
    }

    const g = customer.graphics;

    const x = customer.position.x;
    const y = customer.position.y;

    g.lineStyle(2, 0xffd34d, 0.95);

    g.strokeEllipse(
        x,
        y,
        30,
        11
    );

    const phase =
        customer.scene.time.now / 600;

    for (let i = 0; i < 3; i++) {
        const angle =
            phase + i * Math.PI * 2 / 3;

        const px =
            x + Math.cos(angle) * 19;

        const py =
            y - sprite.displayHeight * 0.5
            + Math.sin(angle) * 20;

        g.fillStyle(0xffdc64, 0.95);

        g.fillCircle(px, py, 1.8);
    }
}

function updateAnimation(customer) {
    const animation = customer.characterAnimation;
    const now = customer.scene.time.now;

    const basketSize = customer.basket.length;

    if (
        basketSize >
        animation.previousBasketSize
    ) {
        animation.pickupUntil = now + 400;
    }

    animation.previousBasketSize = basketSize;

    const phase =
        now / WALK_SPEED + animation.phase;

    let bounce = 0;
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;

    if (customer.walking) {
        bounce =
            Math.abs(Math.sin(phase)) * 1.7;

        tilt =
            Math.sin(phase) * 0.025;

        scaleY =
            1 + Math.sin(phase * 2) * 0.018;
    }

    if (
        !customer.walking &&
        now < animation.pickupUntil
    ) {
        const progress =
            1 - (animation.pickupUntil - now) / 400;

        const movement =
            Math.sin(progress * Math.PI);

        tilt =
            movement * 0.065 *
            (customer.facing < 0 ? -1 : 1);

        scaleY = 1 - movement * 0.045;
        scaleX = 1 + movement * 0.025;
    }

    return {
        bounce,
        tilt,
        scaleX,
        scaleY
    };
}

function drawSpriteCustomer(customer) {
    const sprite = getCustomerSprite(customer);

    if (!sprite) {
        return false;
    }

    const x = customer.position.x;
    const groundY = customer.position.y;

    const animation =
        updateAnimation(customer);

    const scale =
        customer.originalSpriteScale;

    const depth =
        (groundY / 16 + 0.01) * 100;

    drawShadow(customer);

    customer.graphics.setPosition(0, 0);
    customer.graphics.setDepth(depth);

    sprite.setVisible(true);

    sprite.setPosition(
        x,
        groundY - animation.bounce
    );

    sprite.setScale(
        scale * animation.scaleX,
        scale * animation.scaleY
    );

    sprite.setRotation(animation.tilt);

    sprite.setFlipX(
        customer.facing < 0
    );

    sprite.setDepth(depth + 0.2);

    drawVIP(customer, sprite);

    drawBasket(
        customer,
        x,
        groundY - animation.bounce,
        depth
    );

    customer.label
        .setPosition(
            x,
            groundY - sprite.displayHeight - 10
        )
        .setDepth(depth + 1);

    return true;
}

function installAnimationTimer(scene) {
    if (scene.characterAnimationTimer) {
        return;
    }

    scene.characterAnimationTimer =
        scene.time.addEvent({
            delay: 50,
            loop: true,

            callback: () => {
                const customers =
                    scene.customerSystem?.customers ?? [];

                for (const customer of customers) {
                    if (
                        !customer.active ||
                        !customer.originalSprite
                    ) {
                        continue;
                    }

                    const pickingUp =
                        scene.time.now <
                        (
                            customer.characterAnimation
                                ?.pickupUntil ?? 0
                        );

                    if (
                        customer.walking ||
                        customer.isVIP ||
                        pickingUp
                    ) {
                        customer.draw();
                    } else {
                        const sprite =
                            customer.originalSprite;

                        sprite.setRotation(0);

                        sprite.setScale(
                            customer.originalSpriteScale
                        );
                    }
                }
            }
        });

    scene.events.once('shutdown', () => {
        scene.characterAnimationTimer?.remove();

        scene.characterAnimationTimer = null;
    });
}

export function installCustomerSpriteIntegration() {
    const prototype = Customer.prototype;

    if (prototype.originalSpriteIntegrationInstalled) {
        return;
    }

    prototype.originalSpriteIntegrationInstalled = true;

    const originalDraw = prototype.draw;
    const originalDestroy = prototype.destroy;

    prototype.draw = function (...args) {
        if (!this.active || !this.graphics) {
            return;
        }

        try {
            loadCustomerTextures(this.scene);
            installAnimationTimer(this.scene);

            if (drawSpriteCustomer(this)) {
                return;
            }
        } catch (error) {
            if (!this.originalSpriteWarning) {
                this.originalSpriteWarning = true;

                console.warn(
                    'Customer sprite error:',
                    error
                );
            }
        }

        this.originalSprite?.setVisible(false);
        this.basketGraphics?.clear();

        return originalDraw.apply(this, args);
    };

    prototype.destroy = function (...args) {
        this.originalSprite?.destroy();
        this.basketGraphics?.destroy();

        this.originalSprite = null;
        this.basketGraphics = null;
        this.characterAnimation = null;

        return originalDestroy.apply(this, args);
    };
}