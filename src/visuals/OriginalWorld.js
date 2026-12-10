import { GameConfig } from '../config/GameConfig.js';
import { toIso } from '../utils/Isometric.js';

import VisualUpgrade from './VisualUpgrade.js';
import CityBackground from './CityBackground.js';
import MarketSurroundings from './MarketSurroundings.js';

function drawFallbackEnvironment(world) {
    const g = world.environment;

    const w = GameConfig.mapWidth;
    const h = GameConfig.mapHeight;

    g.fillStyle(0x80b232, 1);

    g.fillPoints([
        toIso(-30, -30),
        toIso(w + 30, -30),
        toIso(w + 30, h + 30),
        toIso(-30, h + 30)
    ], true);

    world.scene.cameras.main.setBackgroundColor(
        0x80b232
    );
}

function drawOriginalEnvironment() {
    this.environment.clear();

    if (!this.cityBackground) {
        this.cityBackground =
            new CityBackground(this.scene);
    }

    if (!this.marketSurroundings) {
        this.marketSurroundings =
            new MarketSurroundings(this.scene);
    }

    const loaded = this.cityBackground.draw();

    if (!loaded) {
        drawFallbackEnvironment(this);
    }

    this.marketSurroundings.draw();
}

export function installOriginalWorld() {
    if (
        VisualUpgrade.prototype.originalWorldInstalled
    ) {
        return;
    }

    VisualUpgrade.prototype.originalWorldInstalled = true;

    VisualUpgrade.prototype.drawEnvironment =
        drawOriginalEnvironment;
}
