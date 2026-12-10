import {
    productMastery
} from '../systems/ProductMasterySystem.js';

import {
    getProductById
} from '../data/ProductCatalog.js';

import './MasteryNotification.css';

const queue = [];

let active = false;

function showNext() {
    if (active || queue.length === 0) return;

    active = true;

    const event = queue.shift();

    const product =
        getProductById(event.productId);

    const notification =
        document.createElement('div');

    notification.className =
        `mastery-notification mastery-${event.rank}`;

    const star = document.createElement('div');
    star.className = 'mastery-notification-star';
    star.textContent = '★';

    const title = document.createElement('div');
    title.className = 'mastery-notification-title';

    title.textContent = event.rank === 'gold'
        ? 'Gold Mastery!'
        : 'Silver Mastery!';

    const name = document.createElement('div');
    name.className = 'mastery-notification-name';

    name.textContent =
        product?.name ?? event.productId;

    const detail = document.createElement('div');

    detail.textContent =
        `${event.progress.sold} products sold`;

    notification.append(
        star,
        title,
        name,
        detail
    );

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('leaving');

        setTimeout(() => {
            notification.remove();
            active = false;
            showNext();
        }, 300);
    }, 3000);
}

productMastery.subscribe(event => {
    if (event.type !== 'mastery-unlocked') {
        return;
    }

    queue.push(event);

    showNext();
});
