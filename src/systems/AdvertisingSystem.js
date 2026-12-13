// ML10.6

import {
    AdvertisingConfig
} from '../config/AdvertisingConfig.js';

import AdvertisingUI from '../ui/AdvertisingUI.js';

export default class AdvertisingSystem {
    constructor(scene) {
        this.scene = scene;

        this.economy = scene.economy;
        this.customers = scene.customerSystem;

        this.activeCampaign = null;

        this.statistics = {
            campaignsStarted: 0,
            campaignsCompleted: 0,
            campaignsCancelled: 0,
            totalSpent: 0,
            additionalCustomers: 0
        };

        this.nextExtraSpawnAt = null;

        this.ui = new AdvertisingUI(this);

        this.scene.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => this.update()
        });
    }

    getCampaigns() {
        return AdvertisingConfig.campaigns;
    }

    getCampaign(type) {
        return this.getCampaigns()[type] ?? null;
    }

    canStartCampaign(type) {
        const campaign = this.getCampaign(type);

        if (!campaign) return false;

        if (this.activeCampaign) return false;

        if (
            this.economy.level <
            campaign.requiredLevel
        ) {
            return false;
        }

        return this.scene.shopperCardSystem.getAmount() >= campaign.price;
    }

    startCampaign(type) {
        const campaign = this.getCampaign(type);

        if (!this.canStartCampaign(type)) {
            this.scene.showMessage(
                'Kampanya şu anda kullanılamıyor.'
            );

            return false;
        }

        this.scene.shopperCardSystem.amount -= campaign.price;
        this.scene.shopperCardSystem.ui.refresh();

        const now = Date.now();

        this.activeCampaign = {
            type,
            ...campaign,
            startedAt: now,
            endsAt: now + campaign.duration * 1000
        };

        this.nextExtraSpawnAt =
            now + this.getExtraSpawnInterval();

        this.statistics.campaignsStarted++;

        this.statistics.totalSpent +=
            campaign.price;

        this.scene.showMessage(
            `${campaign.icon} ${campaign.name} kampanyası başladı!`
        );

        this.ui.refresh();

        return true;
    }

    getMultiplier() {
        return this.activeCampaign?.multiplier ?? 1;
    }

    getExtraSpawnInterval() {
        if (this.activeCampaign?.customersPerHour > 0) {
            return 3600000 / this.activeCampaign.customersPerHour;
        }
        const multiplier = this.getMultiplier();

        if (multiplier <= 1) {
            return Infinity;
        }

        return AdvertisingConfig.baseSpawnInterval /
            (multiplier - 1);
    }

    getRemainingTime() {
        if (!this.activeCampaign) return 0;

        return Math.max(
            0,
            Math.ceil(
                (
                    this.activeCampaign.endsAt -
                    Date.now()
                ) / 1000
            )
        );
    }

    getProgress() {
        if (!this.activeCampaign) return 0;

        const remaining = this.getRemainingTime();

        return Math.min(
            100,
            Math.max(
                0,
                (
                    1 -
                    remaining /
                    this.activeCampaign.duration
                ) * 100
            )
        );
    }

    isMarketAvailable() {
        if (
            this.scene.buildSystem.active ||
            this.scene.buildSystem.pending
        ) {
            return false;
        }

        if (
            this.scene.checkoutSystem.marketOpen === false
        ) {
            return false;
        }

        return true;
    }

    spawnAdditionalCustomer() {
        if (!this.isMarketAvailable()) {
            return false;
        }

        const before =
            this.customers.totalCustomers;

        // Existing customer rules remain active.
        this.customers.spawnCustomer();

        const after =
            this.customers.totalCustomers;

        const added = Math.max(
            0,
            after - before
        );

        this.statistics.additionalCustomers +=
            added;

        return added > 0;
    }

    finishCampaign() {
        if (!this.activeCampaign) return;

        const completedCampaign = this.activeCampaign;
        const name = completedCampaign.name;

        this.activeCampaign = null;

        this.nextExtraSpawnAt = null;

        this.statistics.campaignsCompleted++;

        this.scene.showMessage(
            `${name} campaign completed.`
        );

        this.ui.refresh();
        this.ui.showCampaignCompleted(completedCampaign);
    }

    cancelCampaign() {
        if (!this.activeCampaign) return false;

        const confirmed = window.confirm(
            'Kampanya iptal edilsin mi? Kullanılan kartlar iade edilmez.'
        );

        if (!confirmed) return false;

        this.activeCampaign = null;

        this.nextExtraSpawnAt = null;

        this.statistics.campaignsCancelled++;

        this.scene.showMessage(
            'Reklam kampanyası iptal edildi.'
        );

        this.ui.refresh();

        return true;
    }

    getStatistics() {
        return {
            ...this.statistics
        };
    }

    update() {
        if (!this.activeCampaign) {
            this.ui.refresh();

            return;
        }

        const now = Date.now();

        if (now >= this.activeCampaign.endsAt) {
            this.finishCampaign();

            return;
        }

        if (now >= this.nextExtraSpawnAt) {
            this.nextExtraSpawnAt =
                now + this.getExtraSpawnInterval();

            this.spawnAdditionalCustomer();
        }

        this.ui.refresh();
    }

    close() {
        this.ui.close();
    }
}
