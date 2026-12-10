import MarketWalls from '../world/MarketWalls.js';

import WallDecorationRenderer
    from './WallDecorationRenderer.js';

export function installWallDecorationIntegration() {
    const prototype = MarketWalls.prototype;

    if (prototype.wallDecorationInstalled) return;

    prototype.wallDecorationInstalled = true;

    const originalDraw = prototype.draw;

    prototype.draw = function (...args) {
        const result = originalDraw.apply(this, args);

        if (!this.wallDecorationRenderer) {
            this.wallDecorationRenderer =
                new WallDecorationRenderer(this.scene);
        }

        this.wallDecorationRenderer.graphics.setDepth(
            this.graphics.depth + 0.1
        );

        this.wallDecorationRenderer.draw();

        return result;
    };
}
