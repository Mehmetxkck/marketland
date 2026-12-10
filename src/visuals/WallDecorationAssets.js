export const WallDecorationImages = Object.freeze({
    painting: 'painting.png',
    luxuryPainting: 'luxuryPainting.png',
    clock: 'clock.png',
    wallLamp: 'wallLamp.png'
});

export function getWallDecorationTexture(type) {
    return `original-wall-decoration-${type}`;
}

export function getWallDecorationImage(type) {
    const file = WallDecorationImages[type];

    if (!file) return null;

    return `${import.meta.env.BASE_URL}assets/wall-decorations/${file}`;
}

export function preloadWallDecorations(scene) {
    for (const type of Object.keys(WallDecorationImages)) {
        scene.load.image(
            getWallDecorationTexture(type),
            getWallDecorationImage(type)
        );
    }
}
