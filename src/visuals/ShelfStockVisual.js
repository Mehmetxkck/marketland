import Furniture from '../entities/Furniture.js';

export function installShelfStockVisual() {
    if (Furniture.prototype.stockVisualInstalled) {
        return;
    }

    Furniture.prototype.stockVisualInstalled = true;

    const originalDraw = Furniture.prototype.draw;

    Furniture.prototype.draw = function (...args) {
        const result = originalDraw.apply(this, args);

        // Hide numerical stock information.
        this.stockLabel?.setVisible(false);

        // Remove stock progress bar.
        if (this.stockMeterGraphics) {
            this.stockMeterGraphics.destroy();
            this.stockMeterGraphics = null;
        }

        return result;
    };
}
