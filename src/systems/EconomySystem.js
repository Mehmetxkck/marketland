import { GameConfig } from '../config/GameConfig.js';

export default class EconomySystem {
    constructor() {
        this.money = GameConfig.startingMoney;
        this.cash = GameConfig.startingCash;
        this.level = GameConfig.startingLevel;
        this.xp = GameConfig.startingXP;
        this.requiredXP = 100;

        this.updateUI();
    }

    canAfford(amount) {
        return this.money >= amount;
    }

    spend(amount) {
        if (!this.canAfford(amount)) {
            return false;
        }

        this.money -= amount;
        this.updateUI();

        return true;
    }

    earn(amount) {
        this.money += amount;
        this.updateUI();
    }

    addXP(amount) {
        this.xp += amount;

        while (this.xp >= this.requiredXP) {
            this.xp -= this.requiredXP;
            this.level++;

            this.requiredXP = Math.floor(
                this.requiredXP * 1.4
            );

            this.money += 500;
        }

        this.updateUI();
    }

    updateUI() {
        const money = document.querySelector('#money');
        const cash = document.querySelector('#cash');
        const level = document.querySelector('#level');
        const xpLabel = document.querySelector('.xp-label');
        const xpFill = document.querySelector('.xp-fill');

        if (money) {
            money.textContent =
                `🪙 ${this.money.toLocaleString('en-US')}`;
        }

        if (cash) {
            cash.textContent = `💵 ${this.cash}`;
        }

        if (level) {
            level.textContent = `⭐ Level ${this.level}`;
        }

        if (xpLabel) {
            xpLabel.textContent =
                `XP ${this.xp} / ${this.requiredXP}`;
        }

        if (xpFill) {
            xpFill.style.width =
                `${this.xp / this.requiredXP * 100}%`;
        }
    }
}