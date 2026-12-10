export const TruckTextures = Object.freeze({
    frontLeft: 'truck-front-left',
    frontRight: 'truck-front-right',
    rearLeft: 'truck-rear-left',
    rearRight: 'truck-rear-right'
});

export function preloadTruckAssets(scene) {
    const base =
        `${import.meta.env.BASE_URL}assets/vehicles/`;

    for (const key of Object.values(TruckTextures)) {
        scene.load.image(
            key,
            `${base}${key}.png`
        );
    }
}
