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

const SPRITE_HEIGHT = 82;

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

    const scale =
        SPRITE_HEIGHT / Math.max(1, sprite.height);

    sprite.setScale(scale);

    customer.originalSprite = sprite;

    customer.originalSpriteScale = scale;

    return sprite;
}

function getCustomerSprite(customer) {
    const type = customer.type?.id ?? 'daily';

    const key = getTextureKey(type);

    if (!customer.scene.textures.exists(key)) {
        return null;
    }

    if (!customer.originalSprite) {
        return createCustomerSprite(
            customer,
            key
        );
    }

    return customer.originalSprite;
}

function drawShadow(customer) {
    const g = customer.graphics;

    const x = customer.position.x;
    const y = customer.position.y;

    g.clear();

    g.fillStyle(0x000000, 0.18);

    g.fillEllipse(
        x,
        y,
        30,
        10
    );
}

function drawVIP(customer, sprite) {
    if (!customer.isVIP) return;

    const g = customer.graphics;

    const x = customer.position.x;
    const y = customer.position.y;

    g.lineStyle(2, 0xffd34d, 0.9);

    g.strokeEllipse(
        x,
        y,
        38,
        14
    );

    const phase =
        customer.scene.time.now / 600;

    for (let i = 0; i < 3; i++) {
        const angle =
            phase + i * Math.PI * 2 / 3;

        const px =
            x + Math.cos(angle) * 24;

        const py =
            y - sprite.displayHeight * 0.5
            + Math.sin(angle) * 27;

        g.fillStyle(0xffdc64, 0.9);

        g.fillCircle(
            px,
            py,
            2
        );
    }
}

function drawSpriteCustomer(customer) {
    const sprite = getCustomerSprite(customer);

    if (!sprite) {
        return false;
    }

    const x = customer.position.x;
    const groundY = customer.position.y;

    const phase =
        customer.scene.time.now / 85;

    const bounce = customer.walking
        ? Math.abs(Math.sin(phase)) * 2
        : 0;

    const tilt = customer.walking
        ? Math.sin(phase) * 0.025
        : 0;

    const depth =
        (groundY / 16 + 0.01) * 100;

    drawShadow(customer);

    sprite.setVisible(true);

    sprite.setPosition(
        x,
        groundY - bounce
    );

    sprite.setRotation(tilt);

    sprite.setFlipX(
        customer.facing < 0
    );

    sprite.setDepth(depth + 0.2);

    customer.graphics.setDepth(depth);

    drawVIP(customer, sprite);

    // Keep the existing shopping basket.
    customer.drawBasket(
        customer.graphics,
        x,
        groundY - bounce
    );

    customer.label
        .setPosition(
            x,
            groundY - SPRITE_HEIGHT - 13
        )
        .setDepth(depth + 1);

    return true;
}

export function installCustomerSpriteIntegration() {
    if (
        Customer.prototype
            .originalSpriteIntegrationInstalled
    ) {
        return;
    }

    Customer.prototype
        .originalSpriteIntegrationInstalled = true;

    const originalDraw =
        Customer.prototype.draw;

    const originalDestroy =
        Customer.prototype.destroy;

    Customer.prototype.draw = function (...args) {
        if (!this.active || !this.graphics) {
            return;
        }

        try {
            loadCustomerTextures(this.scene);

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

        // Keep the game working if a PNG is missing.
        this.originalSprite?.setVisible(false);

        return originalDraw.apply(this, args);
    };

    Customer.prototype.destroy = function (...args) {
        if (this.originalSprite) {
            this.originalSprite.destroy();

            this.originalSprite = null;
        }

        return originalDestroy.apply(this, args);
    };
}