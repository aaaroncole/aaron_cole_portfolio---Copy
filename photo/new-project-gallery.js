const fullscreenOverlay = document.getElementById('fullscreenOverlay');
const fullscreenImage = document.getElementById('fullscreenImage');
let openPhotoLink;

document.querySelectorAll('.photo-item a').forEach(link => {
    link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openPhotoLink = link;
        fullscreenImage.src = link.href;
        fullscreenImage.alt = link.querySelector('img').alt;
        fullscreenOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        fullscreenOverlay.focus();
    });
});

function closeFullscreen() {
    if (!fullscreenOverlay.classList.contains('active')) return;
    fullscreenOverlay.classList.remove('active');
    document.body.style.overflow = '';
    openPhotoLink.focus();
}

fullscreenOverlay.addEventListener('click', closeFullscreen);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeFullscreen();
});
