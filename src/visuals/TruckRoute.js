export const TruckRoute = Object.freeze({
    entry: Object.freeze({ x: 0, y: 190 }),
    parking: Object.freeze({ x: 480, y: 430 }),
    exit: Object.freeze({ x: 733, y: 556 })
});

export function cityToWorld(point, image) {
    return {
        x: image.x + point.x * image.scaleX,
        y: image.y + point.y * image.scaleY
    };
}

export function getTruckDirection(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;

    if (dy >= 0) {
        return dx >= 0
            ? 'frontRight'
            : 'frontLeft';
    }

    return dx >= 0
        ? 'rearRight'
        : 'rearLeft';
}
