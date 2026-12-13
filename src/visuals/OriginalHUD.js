import { showGoals } from './ClassicGoalWindow.js';
import VisualUpgrade from './VisualUpgrade.js';

import './original-hud.css';

export default class OriginalHUD {
    constructor(scene) {
        this.scene = scene;

        
        this.lastQuestCount = -1;

        this.createQuestRail();
        

        this.refresh();

        this.timer = scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.refresh()
        });

        scene.events.once(
            'shutdown',
            () => this.destroy()
        );
    }

    createQuestRail() {
        document.querySelector(
            '#original-quest-rail'
        )?.remove();

        this.questRail =
            document.createElement('aside');

        this.questRail.id =
            'original-quest-rail';

        this.questRail.innerHTML = `
            <button
                class="original-quest-button"
                data-action="quests"
                title="Görevler"
            >
                <span class="quest-portrait">
                    👨🏻‍💼
                </span>

                <span class="quest-symbol">
                    !
                </span>

                <span
                    id="original-quest-count"
                    class="quest-count hidden"
                >
                    0
                </span>
            </button>

            <button
                class="original-quest-button"
                data-action="shopper"
                title="Müşteri Kartları"
            >
                <span class="quest-portrait">
                    👩🏻
                </span>

                <span class="quest-symbol">
                    ★
                </span>
            </button>

            <button
                class="original-quest-button"
                data-action="luxury"
                title="Lüks Puanı"
            >
                <span class="quest-portrait">
                    🤵🏻
                </span>

                <span class="quest-symbol">
                    ◆
                </span>
            </button>
        `;

        this.questRail.addEventListener(
            'click',
            event => {
                const button = event.target.closest(
                    '[data-action]'
                );

                if (!button) return;


                if (button.dataset.action === 'quests') {
                    showGoals(this.scene.questSystem);
                    return;
                }

                const actions = {
                    quests: '#quests-button',
                    shopper: '#shopper-card-button',
                    luxury: '#luxury-points'
                };

                document.querySelector(
                    actions[button.dataset.action]
                )?.click();
            }
        );

        document.body.appendChild(
            this.questRail
        );
    }






    refreshQuests() {
        const count =
            this.scene.questSystem
                ?.getClaimableCount?.() ?? 0;

        if (count === this.lastQuestCount) {
            return;
        }

        this.lastQuestCount = count;

        const badge =
            this.questRail.querySelector(
                '#original-quest-count'
            );

        badge.textContent = String(count);

        badge.classList.toggle(
            'hidden',
            count === 0
        );
    }

    refresh() {
        
        this.refreshQuests();
    }

    destroy() {
        this.timer?.remove();

        this.questRail?.remove();

        
    }
}

export function installOriginalHUD() {
    const prototype =
        VisualUpgrade.prototype;

    if (prototype.originalHUDInstalled) {
        return;
    }

    prototype.originalHUDInstalled = true;

    const originalDraw =
        prototype.drawEnvironment;

    prototype.drawEnvironment =
        function (...args) {
            const result =
                originalDraw.apply(
                    this,
                    args
                );

            const scene = this.scene;

            if (
                !scene.originalHUD &&
                
                scene.questSystem
            ) {
                scene.originalHUD =
                    new OriginalHUD(scene);

                scene.events.once(
                    'shutdown',
                    () => {
                        scene.originalHUD = null;
                    }
                );
            }

            return result;
        };
}