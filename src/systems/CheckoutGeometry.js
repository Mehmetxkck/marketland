import { toIso } from '../utils/Isometric.js';

// Two-cell main counter plus a perpendicular return; fourth cell reserved for staff.
export const checkoutMissing = rotation => [[1,0],[1,1],[0,1],[0,0]][((rotation%4)+4)%4];
export function checkoutOutline(x,y,rotation) {
    const corners = [
        [[0,0],[1,0],[1,1],[2,1],[2,2],[0,2]],
        [[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]],
        [[0,0],[2,0],[2,2],[1,2],[1,1],[0,1]],
        [[1,0],[2,0],[2,2],[0,2],[0,1],[1,1]]
    ];
    return corners[((rotation%4)+4)%4].map(([dx,dy])=>toIso(x+dx,y+dy));
}
export function drawCheckoutOutline(graphics,x,y,rotation,color,alpha=.25) {
    const points=checkoutOutline(x,y,rotation);
    graphics.fillStyle(color,alpha);
    graphics.lineStyle(3,color,1);
    graphics.fillPoints(points,true);
    graphics.strokePoints(points,true);
}
