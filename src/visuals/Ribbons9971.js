import { bindDecorationSpending } from '../systems/DecorationSpending.js';


const ROOT = '/assets/classic-panels/';
const ART = ROOT + 'achievements/';

import {achievements997 as ACHIEVEMENTS, progress997, page997} from '../systems/Ribbons9971.js';

export class Ribbons9971 {
    constructor(scene) {
        this.scene = scene;

        bindDecorationSpending(scene);
        this.page = 0;

        this.panel = document.createElement('div');
        this.panel.id = 'classic-achievements';
        this.panel.hidden = true;

        document.body.appendChild(this.panel);

        this.panel.addEventListener('click', event => {
            const nav=event.target.closest('[data-ca-page]');
            if(nav&&!nav.disabled){
                this.page=page997(Number(nav.dataset.caPage));
                this.render();
                return;
            }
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
        return progress997(this.scene,achievement);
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

        if (!s.economy.earnCash(3)) {

            return false;
        }
        s.customerSystem.rookieAwardClaimed = 1;
        if (!s.saveSystem.save(false)) {
            s.customerSystem.rookieAwardClaimed = 0;
            s.economy.spendCash(3);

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

                        <span>${progress.earned===3?'Tamamlandı ✓':progress.value.toLocaleString('tr-TR')+' / '+progress.target.toLocaleString('tr-TR')}</span>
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

        const max=page997(Infinity);
        const current=this.page=page997(this.page);
        const html = `
            <section class="ca-window">

                <button class="ca-close" data-close>
                    <img src="${ROOT}common/close.png">
                </button>

                <h1>Başarıların!</h1>

                <div class="ca-summary">

                    <div class="ca-award">
                        <h2>Çaylak Ödülü!</h2>

                        <div class="ca-award-body">
                            <div class="ca-award-ribbon">
                                ${this.ribbon(true)}
                                <b>${Math.min(count, 10)}/10</b>
                            </div>

                            <strong>
                                Çaylak Ödülü için 10 rozet topla!
                                <small class="ca-total997">Toplam ${count} / ${ACHIEVEMENTS.length*3} rozet</small>
                            </strong>
                        </div>
                    </div>

                    <div class="ca-rewards">
                        <h2>Ödüller</h2>

                        <div class="ca-reward-items">
                            <div>
                                <img src="${ROOT}level-up/cash.png">
                                <b>3</b>
                            </div>
                        </div>
                        ${this.scene.customerSystem.rookieAwardClaimed
                            ? '<strong>Ödül Alındı!</strong>'
                            : count >= 10 ? '<button class="ca-claim" data-claim-rookie>Ödülü Al</button>' : ''}
                    </div>
                </div>

                <div class="ca-list">
                    <div class="ca-rows">
                        ${ACHIEVEMENTS.slice(current*4,current*4+4).map(item =>
                            this.renderAchievement(item)
                        ).join('')}
                    </div>

                    <div class="ca-arrows">
                        <button data-ca-page="0" aria-label="İlk sayfa" ${current===0?'disabled':''}>⇈</button>
                        <button data-ca-page="${current-1}" aria-label="Önceki sayfa" ${current===0?'disabled':''}>⌃</button>
                        <button data-ca-page="${current+1}" aria-label="Sonraki sayfa" ${current===max?'disabled':''}>⌄</button>
                        <button data-ca-page="${max}" aria-label="Son sayfa" ${current===max?'disabled':''}>⇊</button>
                    </div>

                    <footer>
                        Sayfa <b>${current+1} / ${max+1}</b>
                    </footer>
                </div>
            </section>
        `;
        if(html===this.last997)return;
        const scroll=this.panel.querySelector('.ca-window')?.scrollTop??0;
        this.last997=html;
        this.panel.innerHTML=html;
        this.panel.querySelector('.ca-window').scrollTop=scroll;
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

