import { bindDecorationSpending } from '../systems/DecorationSpending.js';
import './ClassicAchievementsUI.css';

const ROOT = '/assets/classic-panels/';
const ART = ROOT + 'achievements/';

const ACHIEVEMENTS = [
    {
        name: 'Earn more coins!',
        key: 'totalSales',
        targets: [100000, 25000000, 100000000]
    },
    {
        name: 'Spend coins on decorations!',
        key: 'decorationSpent',
        targets: [500000, 2500000, 10000000]
    },
    {
        name: 'Serve more customers!',
        key: 'totalServed',
        targets: [1000, 10000, 100000]
    },
    {
        name: 'Send gifts to your friends!',
        key: 'giftsSent',
        targets: [100, 1000, 5000]
    }
];

export class ClassicAchievementsUI {
    constructor(scene) {
        this.scene = scene;

        bindDecorationSpending(scene);
        this.page = 0;

        this.panel = document.createElement('div');
        this.panel.id = 'classic-achievements';
        this.panel.hidden = true;

        document.body.appendChild(this.panel);

        this.panel.addEventListener('click', event => {
            if (event.target.closest('[data-claim-rookie]')) {
                this.claimRookie();
                return;
            }
            if (
                event.target === this.panel ||
                event.target.closest('[data-close]')
            ) {
                this.close();
            }
        });

        this.timer = setInterval(() => {
            if (!this.panel.hidden) this.render();
        }, 1000);

        scene.events.once('shutdown', () => {
            clearInterval(this.timer);
            this.panel.remove();
        });
    }

    getProgress(achievement) {
        const value = Math.max(
            0,
            this.scene.customerSystem[achievement.key] || 0
        );

        const earned = achievement.targets.filter(
            target => value >= target
        ).length;

        const target = achievement.targets[
            Math.min(earned, achievement.targets.length - 1)
        ];

        return {
            value,
            earned,
            target,
            percentage: Math.min(100, value / target * 100)
        };
    }

    getRibbonCount() {
        return ACHIEVEMENTS.reduce(
            (sum, item) =>
                sum + this.getProgress(item).earned,
            0
        );
    }

    claimRookie() {
        const s = this.scene;
        if (this.getRibbonCount() < 10 || s.customerSystem.rookieAwardClaimed) return false;
        if (!s.furnitureInventory.add('ecommerce')) return false;
        if (!s.economy.earnCash(3)) {
            s.furnitureInventory.remove('ecommerce');
            return false;
        }
        s.customerSystem.rookieAwardClaimed = 1;
        if (!s.saveSystem.save(false)) {
            s.customerSystem.rookieAwardClaimed = 0;
            s.economy.spendCash(3);
            s.furnitureInventory.remove('ecommerce');
            return false;
        }
        this.render();
        return true;
    }

    ribbon(earned) {
        return `
            <img class="ca-ribbon"
                src="${ART}ribbon-${earned
                    ? 'earned'
                    : 'locked'}.png">
        `;
    }

    renderAchievement(achievement) {
        const progress = this.getProgress(achievement);

        return `
            <article class="ca-achievement">
                <div class="ca-progress-section">
                    <strong>${achievement.name}</strong>

                    <div class="ca-progress">
                        <div class="ca-progress-fill"
                            style="width:${progress.percentage}%">
                        </div>

                        <span>
                            ${progress.value.toLocaleString('en-US')}
                            /
                            ${progress.target.toLocaleString('en-US')}
                        </span>
                    </div>
                </div>

                <div class="ca-ribbons">
                    ${[0, 1, 2].map(index =>
                        this.ribbon(index < progress.earned)
                    ).join('')}
                </div>
            </article>
        `;
    }

    render() {
        const count = this.getRibbonCount();

        this.panel.innerHTML = `
            <section class="ca-window">

                <button class="ca-close" data-close>
                    <img src="${ROOT}common/close.png">
                </button>

                <h1>Market Achievements!</h1>

                <div class="ca-summary">

                    <div class="ca-award">
                        <h2>Rookie Market Award!</h2>

                        <div class="ca-award-body">
                            <div class="ca-award-ribbon">
                                ${this.ribbon(true)}
                                <b>${Math.min(count, 10)}/10</b>
                            </div>

                            <strong>
                                Collect ribbons to earn
                                these special rewards!
                            </strong>
                        </div>
                    </div>

                    <div class="ca-rewards">
                        <h2>Rewards</h2>

                        <div class="ca-reward-items">
                            <div>
                                <img src="${ART}reward-plaque.png">
                            </div>

                            <span>+</span>

                            <div>
                                <img src="${ROOT}level-up/cash.png">
                                <b>3</b>
                            </div>
                        </div>
                        ${this.scene.customerSystem.rookieAwardClaimed
                            ? '<strong>Reward Claimed!</strong>'
                            : count >= 10 ? '<button class="ca-claim" data-claim-rookie>Claim Reward</button>' : ''}
                    </div>
                </div>

                <div class="ca-list">
                    <div class="ca-rows">
                        ${ACHIEVEMENTS.map(item =>
                            this.renderAchievement(item)
                        ).join('')}
                    </div>

                    <div class="ca-arrows">
                        <button disabled>⇈</button>
                        <button disabled>⌃</button>
                        <button disabled>⌄</button>
                        <button disabled>⇊</button>
                    </div>

                    <footer>
                        Page <b>1 / 1</b>
                    </footer>
                </div>
            </section>
        `;
    }

    open() {
        this.render();
        this.panel.hidden = false;
    }

    close() {
        this.panel.hidden = true;
    }

    toggle() {
        this.panel.hidden ? this.open() : this.close();
    }
}

export function installClassicAchievementsUI(game) {
    const timer = setInterval(() => {
        const scene = game.scene.getScenes(true).find(
            scene => scene.customerSystem && scene.questSystem
        );

        if (!scene) return;

        const button = document.getElementById('quests-button');

        if (!button) return;

        clearInterval(timer);

        const ui = new ClassicAchievementsUI(scene);
        scene.classicAchievementsUI = ui;

        button.title = 'Market Achievements';

        button.addEventListener('click', event => {
            if (!event.isTrusted) return;

            event.preventDefault();
            event.stopImmediatePropagation();

            ui.toggle();
        }, true);

        if (import.meta.env.DEV) {
            window.marketAchievements = ui;
        }
    }, 200);
}
