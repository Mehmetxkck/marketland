import BuildRules from './BuildRules.js';

export default class BuildIntegration {
    constructor(scene) {
        this.scene = scene;

        this.build = scene.buildSystem;

        this.rules = new BuildRules(scene);

        this.install();
    }

    install() {
        if (
            this.build.finalBuildRulesInstalled
        ) {
            return;
        }

        this.build.finalBuildRulesInstalled = true;

        this.installSellProtection();
    }

    installSellProtection() {
        const originalSell =
            this.build.sellSelected.bind(
                this.build
            );

        this.build.sellSelected = (...args) => {
            const item = this.build.selected;

            if (!item) {
                return false;
            }

            if (!this.rules.canSell(item)) {
                this.scene.showMessage(
                    'This item is currently in use.'
                );

                return false;
            }

            const cashier =
                this.scene.checkoutSystem
                    ?.cashiers.get(item);

            if (cashier?.busy) {
                this.scene.showMessage(
                    'This checkout is currently busy.'
                );

                return false;
            }

            return originalSell(...args);
        };
    }
}