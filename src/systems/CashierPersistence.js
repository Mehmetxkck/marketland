import { OutfitData } from '../data/OutfitData.js';

const SAVE_KEY = 'marketland-save-v1';

export default class CashierPersistence {
    constructor(scene) {
        this.scene = scene;

        this.install();
        this.restore();
    }

    serialize() {
        const checkout =
            this.scene.checkoutSystem;

        checkout.syncCashiers();

        return checkout.getCashiers().map(
            cashier => ({
                x: cashier.checkout.gridX,
                y: cashier.checkout.gridY,

                outfit: cashier.outfit,

                transactions:
                    cashier.transactions,

                totalRevenue:
                    cashier.totalRevenue
            })
        );
    }

    install() {
        const save = this.scene.saveSystem;

        const originalSnapshot =
            save.createSnapshot.bind(save);

        save.createSnapshot = () => {
            const snapshot = originalSnapshot();

            snapshot.cashiers = this.serialize();

            return snapshot;
        };
    }

    restore() {
        if (this.scene.saveSystem.loading) {
            return;
        }

        try {
            const raw =
                localStorage.getItem(SAVE_KEY);

            if (!raw) return;

            const snapshot = JSON.parse(raw);

            if (!Array.isArray(snapshot.cashiers)) {
                return;
            }

            const system =
                this.scene.checkoutSystem;

            system.syncCashiers();

            for (const saved of snapshot.cashiers) {
                const cashier =
                    system.getCashiers().find(
                        item =>
                            item.checkout.gridX === saved.x &&
                            item.checkout.gridY === saved.y
                    );

                if (!cashier) continue;

                if (OutfitData[saved.outfit]) {
                    cashier.setOutfit(saved.outfit);
                }

                cashier.transactions =
                    Number.isFinite(saved.transactions)
                        ? Math.max(
                            0,
                            Math.floor(saved.transactions)
                        )
                        : 0;

                cashier.totalRevenue =
                    Number.isFinite(saved.totalRevenue)
                        ? Math.max(
                            0,
                            saved.totalRevenue
                        )
                        : 0;
            }

            system.ui.refresh();

        } catch (error) {
            console.warn(
                'Cashier restoration failed:',
                error
            );
        }
    }
}