import { getProductIdFromStorageKey } from '../data/ProductIdentity.js';
import ProductUI from '../ui/ProductUI.js';

import {
    productMastery
} from '../systems/ProductMasterySystem.js';

import './product-mastery.css';

function updateMasteryUI(ui) {
    const container = document.querySelector(
        '#selected-product .original-product-stars'
    );

    // The supplier panel owns its order-mastery stars and tooltip.
    // Never overwrite that markup with the legacy sales-mastery UI.
    if (container?.querySelector('.order-mastery-tooltip')) {
        return;
    }

    if (!container || !ui.selectedType) {
        return;
    }

    const progress =
        productMastery.getProgress(
            getProductIdFromStorageKey(ui.selectedType)
            ?? ui.selectedType
        );

    const signature = [
        ui.selectedType,
        progress.sold,
        progress.stars
    ].join(':');

    if (
        container.dataset.masterySignature ===
        signature
    ) {
        return;
    }

    container.dataset.masterySignature = signature;

    container.title =
        `Product Mastery: ${progress.sold} sold`;

    const stars = Array.from(
        { length: 3 },
        (_, index) => {
            const active =
                index < progress.stars;

            return `
                <span class="product-star ${
                    active ? 'star-gold' : 'star-gray'
                }">★</span>
            `;
        }
    ).join('');

    container.innerHTML = `
        <div class="mastery-stars">
            ${stars}
        </div>

        <div class="mastery-progress-track">
            <div
                class="mastery-progress-fill"
                style="width:${progress.percentage}%"
            ></div>
        </div>

        <div class="mastery-progress-label">
            ${
                progress.completed
                    ? 'Mastered!'
                    : `${progress.sold}/${progress.target}`
            }
        </div>
    `;
}

export function installProductMasteryUI() {
    const prototype = ProductUI.prototype;

    if (prototype.productMasteryUIInstalled) {
        return;
    }

    prototype.productMasteryUIInstalled = true;

    const originalRefresh =
        prototype.refresh;

    prototype.refresh = function (...args) {
        const result =
            originalRefresh.apply(this, args);

        updateMasteryUI(this);

        return result;
    };
}

installProductMasteryUI();
