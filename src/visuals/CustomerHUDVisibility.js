function fixCustomerVisibility() {
    const el = document.getElementById('customer-count');

    if (!el) return;

    const styles = {
        'display': 'flex',
        'visibility': 'visible',
        'opacity': '1',
        'min-width': '65px',
        'flex': '1 1 0',
        'order': '5'
    };

    for (const [property, value] of Object.entries(styles)) {
        if (
            el.style.getPropertyValue(property) !== value ||
            el.style.getPropertyPriority(property) !== 'important'
        ) {
            el.style.setProperty(property, value, 'important');
        }
    }
}

fixCustomerVisibility();

setInterval(fixCustomerVisibility, 250);
