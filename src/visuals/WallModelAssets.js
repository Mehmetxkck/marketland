export const WallTextures = Object.freeze({
    doorClosed: 'original-door-closed',
    doorOpen: 'original-door-open',
    window: 'original-wall-window'
});

export function preloadWallModels(scene) {
    const base =
        `${import.meta.env.BASE_URL}assets/walls/`;

    scene.load.image(
        WallTextures.doorClosed,
        `${base}door-closed.png`
    );

    scene.load.image(
        WallTextures.doorOpen,
        `${base}door-open.png`
    );

    scene.load.image(
        WallTextures.window,
        `${base}window.png`
    );
}
