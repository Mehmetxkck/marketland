function updateHUD() {
    const bar = document.getElementById('top-bar');

    if (!bar) return;

    const bounds = bar.getBoundingClientRect();

    function positionControl(id, target, side) {
        const control = document.getElementById(id);
        const resource = bar.querySelector(target);

        if (!control || !resource) return;

        const rect = resource.getBoundingClientRect();
        const size = control.getBoundingClientRect().width;

        if (!rect.width || !size) return;

        const x = side === 'right'
            ? rect.right - size - 2
            : rect.left - size * 0.18;

        control.style.setProperty(
            'left',
            `${x - bounds.left - bar.clientLeft}px`,
            'important'
        );

        control.style.setProperty(
            'right',
            'auto',
            'important'
        );
    }

    positionControl(
        'classic-coin-add',
        '#money',
        'right'
    );

    positionControl(
        'classic-cash-add',
        '#cash',
        'right'
    );

    positionControl(
        'level',
        '.xp-container',
        'left'
    );
}

setInterval(updateHUD, 100);

window.addEventListener('resize', updateHUD);
