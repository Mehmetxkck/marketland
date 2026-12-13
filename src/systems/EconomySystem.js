// ML10.7

// ML10.5

import { GameConfig } from '../config/GameConfig.js';

export default class EconomySystem {
    constructor() {
        this.money = GameConfig.startingMoney;
        this.cash = GameConfig.startingCash;
        this.level = GameConfig.startingLevel;
        this.xp = GameConfig.startingXP;
        this.requiredXP = 350;

        this.updateUI();
    }

    isValidAmount(amount) {
        return (
            Number.isSafeInteger(amount) &&
            amount >= 0
        );
    }

    canAfford(amount) {
        return (
            this.isValidAmount(amount) &&
            this.money >= amount
        );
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
        if (!this.isValidAmount(amount)) {
            return false;
        }

        if (
            !Number.isSafeInteger(
                this.money + amount
            )
        ) {
            return false;
        }

        this.money += amount;

        this.updateUI();

        return true;
    }

    canAffordCash(amount) {
        return (
            this.isValidAmount(amount) &&
            this.cash >= amount
        );
    }

    spendCash(amount) {
        if (!this.canAffordCash(amount)) {
            return false;
        }

        this.cash -= amount;

        this.updateUI();

        return true;
    }

    earnCash(amount) {
        if (!this.isValidAmount(amount)) {
            return false;
        }

        if (
            !Number.isSafeInteger(
                this.cash + amount
            )
        ) {
            return false;
        }

        this.cash += amount;

        this.updateUI();

        return true;
    }

    addXP(amount) {
        if (!this.isValidAmount(amount)) {
            return false;
        }

        if (
            !Number.isSafeInteger(
                this.xp + amount
            ) ||
            !Number.isFinite(this.requiredXP) ||
            this.requiredXP <= 0
        ) {
            return false;
        }

        this.xp += amount;

        while (this.xp >= this.requiredXP) {
            this.xp -= this.requiredXP;

            this.level++;
            this.cash+=1;

            this.requiredXP = Math.floor(
                this.level<12 ? this.requiredXP * 1.35 : this.requiredXP * 1.12
            );

            this.money += 500;
        }

        this.updateUI();

        return true;
    }

    getXPProgress() {
        return Math.min(
            100,
            Math.max(
                0,
                this.xp / this.requiredXP * 100
            )
        );
    }

    updateUI() {
        const money =
            document.querySelector('#money');

        const cash =
            document.querySelector('#cash');

        const level =
            document.querySelector('#level');

        const xpLabel =
            document.querySelector('.xp-label');

        const xpFill =
            document.querySelector('.xp-fill');

        if (money) {
            money.textContent =
                `🪙 ${this.money.toLocaleString('en-US')}`;
        }

        if (cash) {
            cash.textContent =
                `💵 ${this.cash.toLocaleString('en-US')}`;
        }

        if (level) {
            level.textContent =
                `⭐ Level ${this.level}`;
        }

        if (xpLabel) {
            xpLabel.textContent =
                `XP ${this.xp} / ${this.requiredXP}`;
        }

        if (xpFill) {
            xpFill.style.width =
                `${this.getXPProgress()}%`;
        }
    }
}
