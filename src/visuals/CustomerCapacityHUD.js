const BASE = import.meta.env.BASE_URL;

function updateCustomerHUD() {
    const bar = document.getElementById('top-bar');
    const el = document.getElementById('customer-count');

    if (!bar || !el) return;

    const styles = {
        'display': 'flex',
        'visibility': 'visible',
        'opacity': '1',
        'position': 'relative',
        'order': '5',
        'flex': '1 1 0',
        'min-width': '5.5vw',
        'height': '2.1vw',
        'min-height': '2.1vw',
        'align-items': 'center',
        'justify-content': 'center',
        'padding': '0 0.3vw 0 2.5vw',
        'box-sizing': 'border-box',
        'border-radius': '4px',
        'overflow': 'visible',
        'color': '#ffffff',
        'font-size': '1.3vw',
        'font-weight': '900',
        '-webkit-text-stroke': '2px #a65c21',
        'paint-order': 'stroke fill',
        'background': `linear-gradient(
            to right,
            #ffbd45 0%,
            #f49a22 var(--customer-fill, 0%),
            #c7cfda var(--customer-fill, 0%),
            #c7cfda 100%
        )`
    };

    for (const [key, value] of Object.entries(styles)) {
        if (
            el.style.getPropertyValue(key) !== value ||
            el.style.getPropertyPriority(key) !== 'important'
        ) {
            el.style.setProperty(key, value, 'important');
        }
    }

    if (!document.getElementById('customer-hud-icon-style')) {
        const style = document.createElement('style');

        style.id = 'customer-hud-icon-style';

        style.textContent = `
            html body #top-bar #customer-count::before {
                content: '' !important;
                display: block !important;
                position: absolute !important;
                left: -0.35vw !important;
                top: 50% !important;
                width: 3.3vw !important;
                height: 3.3vw !important;
                transform: translateY(-50%) !important;
                background: url('${BASE}assets/hud-reference/customers.png')
                    center / contain no-repeat !important;
                visibility: visible !important;
                opacity: 1 !important;
                z-index: 5 !important;
            }
        `;

        document.head.appendChild(style);
    }
}

updateCustomerHUD();

setInterval(updateCustomerHUD, 250);
