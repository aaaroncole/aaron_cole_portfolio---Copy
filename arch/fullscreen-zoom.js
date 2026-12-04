(() => {
    const overlay = document.getElementById('fullscreenOverlay');
    const image = document.getElementById('fullscreenImage');
    const opener = document.getElementById('fullscreenBtn');
    if (!overlay || !image || !opener) return;

    overlay.classList.add('fullscreen-zoom-enabled');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Fullscreen slide');
    overlay.tabIndex = -1;
    image.draggable = false;

    const controls = document.createElement('div');
    controls.className = 'fullscreen-zoom-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Image zoom');
    overlay.append(controls);

    const maxScale = 4;
    const zoomStep = 1.25;
    const nativeZoom = window.matchMedia('(hover: none) and (pointer: coarse)');
    let scale = 1;
    let panX = 0;
    let panY = 0;
    let drag = null;
    let wasOpen = false;
    let source = image.getAttribute('src');

    const zoomOut = addButton(controls, '−', 'Zoom out', () => zoomAt(scale / zoomStep));
    const fit = addButton(controls, '100%', 'Fit image to screen', reset);
    const zoomIn = addButton(controls, '+', 'Zoom in', () => zoomAt(scale * zoomStep));
    const close = addButton(overlay, '×', 'Close fullscreen', () => overlay.click());
    close.className = 'fullscreen-zoom-close';

    overlay.querySelectorAll('.fullscreen-nav-arrow').forEach(button => {
        if (!button.hasAttribute('aria-label')) {
            const label = button.id === 'fullscreenPrevArrow' ? 'Previous slide' : 'Next slide';
            button.setAttribute('aria-label', label);
        }
    });

    function addButton(parent, text, label, action) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.setAttribute('aria-label', label);
        button.title = label;
        button.addEventListener('click', action);
        parent.append(button);
        return button;
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function render() {
        const limitX = Math.max(0, (image.offsetWidth * scale - overlay.clientWidth) / 2);
        const imageBottomGap = (overlay.clientHeight - image.offsetHeight * scale) / 2;
        const limitY = Math.max(0, -imageBottomGap);
        panX = clamp(panX, -limitX, limitX);
        panY = clamp(panY, -limitY, limitY);
        image.style.transform = scale === 1 ? '' : `translate(${panX}px, ${panY}px) scale(${scale})`;
        controls.style.setProperty('--image-bottom-gap', `${Math.max(0, imageBottomGap)}px`);
        image.classList.toggle('is-zoomed', scale > 1);
        zoomOut.setAttribute('aria-disabled', String(scale === 1));
        zoomIn.setAttribute('aria-disabled', String(scale === maxScale));
        const percent = `${Math.round(scale * 100)}%`;
        if (fit.textContent !== percent || !fit.getAttribute('aria-label').includes(percent)) {
            fit.textContent = percent;
            fit.setAttribute('aria-label', `Fit image to screen (${percent})`);
        }
    }

    function reset() {
        endDrag();
        scale = 1;
        panX = 0;
        panY = 0;
        render();
    }

    // Keep the same image point under the cursor as the scale changes.
    function zoomAt(requestedScale, clientX, clientY) {
        const bounds = overlay.getBoundingClientRect();
        const centerX = bounds.left + bounds.width / 2;
        const centerY = bounds.top + bounds.height / 2;
        const anchorX = (clientX ?? centerX) - centerX;
        const anchorY = (clientY ?? centerY) - centerY;
        const nextScale = clamp(requestedScale, 1, maxScale);
        const ratio = nextScale / scale;
        panX = anchorX - (anchorX - panX) * ratio;
        panY = anchorY - (anchorY - panY) * ratio;
        scale = nextScale;
        render();
    }

    image.addEventListener('pointerdown', event => {
        if (nativeZoom.matches || event.pointerType === 'touch' || event.button !== 0 || scale === 1 || drag) return;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
        image.setPointerCapture(drag.id);
        image.classList.add('is-dragging');
    });

    image.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        panX += event.clientX - drag.x;
        panY += event.clientY - drag.y;
        drag.x = event.clientX;
        drag.y = event.clientY;
        render();
    });

    function endDrag() {
        if (!drag) return;
        const pointerId = drag.id;
        drag = null;
        image.classList.remove('is-dragging');
        if (image.hasPointerCapture(pointerId)) image.releasePointerCapture(pointerId);
    }

    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        image.addEventListener(event, pointer => {
            if (drag?.id === pointer.pointerId) endDrag();
        });
    }

    image.addEventListener('click', event => {
        if (scale > 1) event.stopPropagation();
    });

    overlay.addEventListener('wheel', event => {
        if (nativeZoom.matches) return;
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? overlay.clientHeight : 1;
        zoomAt(scale * Math.exp(-event.deltaY * unit / 300), event.clientX, event.clientY);
    }, { passive: false });

    overlay.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            overlay.click();
        }
        if (event.key === 'Tab') {
            const buttons = [...overlay.querySelectorAll('button:not([disabled])')]
                .filter(button => button.getClientRects().length);
            const first = buttons[0];
            const last = buttons[buttons.length - 1];
            const edge = event.shiftKey ? first : last;
            if (document.activeElement === overlay || document.activeElement === edge) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        }
        if (nativeZoom.matches || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === '+' || event.key === '=') zoomIn.click();
        if (event.key === '-') zoomOut.click();
        if (event.key === '0') fit.click();
    });

    const observer = new MutationObserver(() => {
        const open = overlay.classList.contains('active');
        const currentSource = image.getAttribute('src');
        if (open !== wasOpen || currentSource !== source) reset();
        if (open !== wasOpen) (open ? overlay : opener).focus({ preventScroll: true });
        wasOpen = open;
        source = currentSource;
    });
    observer.observe(overlay, { attributes: true, attributeFilter: ['class'] });
    observer.observe(image, { attributes: true, attributeFilter: ['src'] });
    image.addEventListener('load', render);
    window.addEventListener('resize', () => {
        if (wasOpen) render();
    });
    function updateZoomMode() {
        controls.hidden = nativeZoom.matches;
        reset();
    }

    nativeZoom.addEventListener('change', updateZoomMode);
    updateZoomMode();
})();
