import OriginalHUD from './OriginalHUD.js';

let installed = false;

export function installQuestHUDIntegration() {
    if (installed) return;

    installed = true;

    const originalRefresh =
        OriginalHUD.prototype.refreshQuests;

    OriginalHUD.prototype.refreshQuests = function () {
        const result = originalRefresh.apply(
            this,
            arguments
        );

        const count =
            this.scene.questSystem
                ?.getClaimableCount?.() ?? 0;

        const button =
            this.questRail?.querySelector(
                '[data-action="quests"]'
            );

        if (!button) return result;

        const symbol =
            button.querySelector('.quest-symbol');

        const ready = count > 0;

        button.classList.toggle(
            'quest-ready',
            ready
        );

        if (symbol) {
            symbol.textContent = ready ? '✓' : '!';
        }

        button.title = ready
            ? `${count} quest rewards available`
            : 'Quests';

        return result;
    };
}

installQuestHUDIntegration();
