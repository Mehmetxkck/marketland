import './ClassicDeliveryDetail.css';

export function installDeliveryDetail(ui) {
    const root = '/assets/classic-panels/';
    const assets = root + 'shipments/';

    let selectedId = null;
    let renewed = false;

    const panel = document.createElement('div');
    panel.id = 'classic-delivery-detail';
    panel.hidden = true;

    document.body.appendChild(panel);

    function close() {
        renewed = false;
        selectedId = null;
        panel.hidden = true;
    }

    function formatTime(seconds) {
        const s = Math.max(0, Math.floor(seconds || 0));

        return [
            Math.floor(s / 3600),
            Math.floor(s / 60) % 60,
            s % 60
        ].map(n => String(n).padStart(2, '0')).join(':');
    }

    function render() {
        const order = ui.delivery.findOrder(selectedId);

        if (!order) {
            close();
            ui.render();
            return;
        }

        const row = document.createElement('div');
        row.innerHTML = ui.renderOrder(order);

        const name = row.querySelector(
            '.cs-product-info strong'
        ).textContent;

        const visual = row.querySelector(
            '.cs-product-image'
        ).innerHTML;


        if (renewed || order.status === 'damaged') {
            const { free, fee, balance, allowed } = ui.delivery.renewalInfo(order);

            panel.innerHTML = `
                <section class="cdd-renew-window ${renewed ? 'cdd-success' : 'cdd-damaged'}">
                    <button class="cdd-close"
                        data-action="close">
                        <img src="${root}common/close.png">
                    </button>

                    <h1>${renewed ? 'Harika!' : 'Bozuldu!'}</h1>

                    <div class="cdd-renew-body">

                        ${renewed ? `
                            <div class="cdd-renew-rays">
                                <div class="cdd-renew-product">
                                    ${visual}
                                </div>
                                <span class="cdd-renew-check">✓</span>
                            </div>

                            <p>Ürünlerin yenilendi!
                            Şimdi ürünlerini
                            reyona yerleştirebilirsin.</p>

                            <button class="cdd-renew-button"
                                data-action="close">
                                Tamam
                            </button>
                        ` : `
                            <img class="cdd-damaged-box"
                                src="/assets/delivery/damaged-box.png">

                            

                            <p>${free
                                ? 'Ürünlerin bozuldu. Ücretsiz yenileyebilirsin!'
                                : allowed ? 'Gereken kart sayısı ' + fee + '. Elindeki kart sayısı ' + balance + '.' : 'Yenilemek için ' + (fee - balance) + ' Ürün Kartı daha gerekiyor.'}</p>

                            <div class="cdd-free-renew">
                                <span>${free ? 'ÜCRETSİZ' : fee}</span>

                                <small>${free ? 'Yenile!' : 'Kart'}</small>
                            </div>

                            <button class="cdd-renew-button"
                                data-action="renew"
                                ${allowed ? '' : 'disabled'}>

                                ${free ? '' : '<img class="cdd-renew-card" src="/assets/cards/product-card.png" alt="">'}

                                ${allowed ? 'Yenile' : 'Kart eksik'}
                            </button>
                        `}
                    </div>

                    ${renewed ? '' : `
                        <img class="cdd-renew-lisa"
                            src="/assets/normal-menu/lisa.png">
                    `}
                </section>
            `;

            const nameElement = panel.querySelector(
                '.cdd-renew-name'
            );

            if (nameElement) {
                nameElement.textContent = name;
            }

            return;
        }

        const delivering = order.status === 'delivering';

        panel.innerHTML = `
            <section class="cdd-window">
                <button class="cdd-close" data-action="close">
                    <img src="${root}common/close.png">
                </button>

                <h1>Teslimat</h1>

                <div class="cdd-columns">
                    <div class="cdd-left">
                        <h2 class="cdd-name"></h2>

                        <div class="cdd-product">
                            ${visual}
                        </div>

                        <div class="cdd-quantity">
                            <img src="${assets}insurance-box.png">
                            Adet: ${order.quantity}
                        </div>

                        <h2>Kalan Süre</h2>

                        <div class="cdd-time">
                            ${delivering
                                ? formatTime(order.remaining)
                                : order.status === 'damaged'
                                    ? 'Bozuldu!'
                                    : 'Hazır!'}
                        </div>

                        <button class="cdd-cancel"
                            data-action="${delivering
                                ? 'cancel' : 'collect'}">
                            ${delivering ? 'İptal' : 'Yerleştir'}
                        </button>
                    </div>

                    <div class="cdd-right">
                        <article>
                            <h2>Hızlandır!</h2>

                            <img class="cdd-illustration"
                                src="${assets}fast-truck.png">

                            <button class="cdd-green"
                                data-action="quick"
                                ${ui.cards?.canUseQuickDeliveryCard(order)
                                    ? '' : 'disabled'}>

                                <img src="/assets/icons/quick-delivery-card.png">
                                1 &nbsp; Hızlı Teslimat
                            </button>
                        </article>

                        <article>
                            <h2>Koru!</h2>

                            <img class="cdd-illustration"
                                src="${assets}insurance-box.png">

                            ${order.insured
                                ? '<p>Sigortalı</p>'

                                : ui.scene.economy.level < 15
                                    ? '<p>15. seviyede açılır</p>'

                                : ui.delivery.insuranceQuote(order) === null
                                    ? '<p>Kullanılamıyor</p>'

                                : `<button class="cdd-green"
                                    data-action="insure"
                                    data-price="${ui.delivery.insuranceQuote(order)}">

                                    Sigortala · ${ui.delivery.insuranceQuote(order)} jeton

                                </button>`}
                        </article>
                    </div>
                </div>
            </section>
        `;

        panel.querySelector('.cdd-name').textContent = name;
    }

    function open(id) {
        if (!ui.delivery.findOrder(id)) return;

        renewed = false;
        selectedId = id;
        panel.hidden = false;
        render();
    }

    ui.panel.addEventListener('click', event => {
        if (event.target.closest('button')) return;

        const row = event.target.closest('.cs-order');

        if (!row) return;

        const action = row.querySelector('[data-id]');

        if (action) {
            open(Number(action.dataset.id));
        }
    });

    panel.addEventListener('click', event => {
        if (event.target === panel) {
            close();
            return;
        }

        const button = event.target.closest('button');

        if (!button || button.disabled) return;

        switch (button.dataset.action) {
            case 'close':
                close();
                return;

            case 'renew': {
                const result =
                    ui.delivery.renewOrder(selectedId);

                if (result.success) {
                    renewed = true;
                    ui.render();
                    render();
                } else {
                    ui.message(result.message);
                }

                return;
            }

            case 'insure': {

                const price =
                    Number(button.dataset.price);

                if (!window.confirm(
                    'Siparişin ' +
                    price +
                    ' jetona bozulmaya karşı sigortalansın mı? İptalde sigorta ücreti iade edilmez.'
                )) {
                    return;
                }

                const result =
                    ui.delivery.insureOrder(
                        selectedId,
                        price
                    );

                if (!result.success) {
                    window.alert(result.message);
                }

                break;
            }

            case 'quick':
                ui.cards?.useQuickDeliveryCard(selectedId);
                break;

            case 'cancel':
                ui.cancelOrder(selectedId);
                break;

            case 'collect': {
                const order = ui.delivery.findOrder(selectedId);

                if (!order) break;

                if (order.status === 'damaged') {
                    renewed = false;
                    render();
                    return;
                }

                const result = ui.delivery.placeDelivery(selectedId);

                ui.message(result.message);
                break;
            }
        }

        ui.render();
        if (selectedId !== null) render();
    });

    function onKey(event) {
        if (event.key === 'Escape') close();
    }

    document.addEventListener('keydown', onKey);

    const timer = setInterval(() => {
        if (!panel.hidden) render();
    }, 1000);

    ui.scene.events.once('shutdown', () => {
        clearInterval(timer);
        document.removeEventListener('keydown', onKey);
        panel.remove();
    });

    ui.deliveryDetail = { open, close };
}
