export function playTruckDeliveryEffect(truck) {
    const scene = truck.scene;

    const scale =
        scene.visualUpgrade
            ?.cityBackground?.scale || 1.6;

    for (let i = 0; i < 3; i++) {
        const box = scene.add.graphics();

        box.fillStyle(0xb47a36);

        box.fillPoints([
            { x: -12, y: -18 },
            { x: 0, y: -12 },
            { x: 0, y: 4 },
            { x: -12, y: -2 }
        ], true);

        box.fillStyle(0xd9a15a);

        box.fillPoints([
            { x: 0, y: -12 },
            { x: 12, y: -18 },
            { x: 12, y: -2 },
            { x: 0, y: 4 }
        ], true);

        box.fillStyle(0xeac58b);

        box.fillPoints([
            { x: -12, y: -18 },
            { x: 0, y: -24 },
            { x: 12, y: -18 },
            { x: 0, y: -12 }
        ], true);

        box.lineStyle(3, 0xf4deb5);

        box.lineBetween(
            -6, -21,
            6, -15
        );

        box.setPosition(
            truck.position.x - 24 * scale,
            truck.position.y
        );

        box.setScale(scale * 0.7);
        box.setDepth(100015);
        box.setAlpha(0);

        scene.tweens.add({
            targets: box,

            x: box.x - 30 * scale - i * 12,
            y: box.y + 20 * scale,

            alpha: 1,

            delay: i * 180,
            duration: 450,

            ease: 'Sine.easeOut',

            onComplete: () => {
                scene.tweens.add({
                    targets: box,
                    alpha: 0,
                    delay: 650,
                    duration: 350,

                    onComplete: () => {
                        box.destroy();
                    }
                });
            }
        });
    }
}
