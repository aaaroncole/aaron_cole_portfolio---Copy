const mainImage = document.getElementById('mainImage');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const fullscreenOverlay = document.getElementById('fullscreenOverlay');
const fullscreenImage = document.getElementById('fullscreenImage');
const thumbnails = Array.from(document.querySelectorAll('.thumbnail'));
let currentSlideIndex = 0;

function updateFullscreen() {
    fullscreenImage.src = mainImage.dataset.full;
    fullscreenImage.alt = mainImage.alt;
}

function updateSlide(index) {
    const previous = thumbnails[currentSlideIndex];
    previous.classList.remove('active');
    previous.setAttribute('aria-pressed', 'false');

    currentSlideIndex = (index + thumbnails.length) % thumbnails.length;
    const current = thumbnails[currentSlideIndex];
    const image = current.dataset;
    current.classList.add('active');
    current.setAttribute('aria-pressed', 'true');

    mainImage.width = Number(image.width);
    mainImage.height = Number(image.height);
    mainImage.srcset = image.srcset;
    mainImage.src = image.src;
    mainImage.alt = current.querySelector('img').alt;
    mainImage.dataset.full = image.full;

    if (fullscreenOverlay.classList.contains('active')) updateFullscreen();
}

fullscreenBtn.addEventListener('click', () => {
    updateFullscreen();
    fullscreenOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    fullscreenOverlay.focus();
});

function closeFullscreen() {
    if (!fullscreenOverlay.classList.contains('active')) return;
    fullscreenOverlay.classList.remove('active');
    document.body.style.overflow = '';
    fullscreenBtn.focus();
}

fullscreenOverlay.addEventListener('click', event => {
    if (event.target === fullscreenOverlay || event.target === fullscreenImage) closeFullscreen();
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeFullscreen();
    if (thumbnails.length < 2) return;
    if (event.key === 'ArrowLeft') updateSlide(currentSlideIndex - 1);
    if (event.key === 'ArrowRight') updateSlide(currentSlideIndex + 1);
});

if (thumbnails.length > 1) {
    thumbnails.forEach((thumbnail, index) => {
        thumbnail.addEventListener('click', () => updateSlide(index));
    });
    document.querySelectorAll('#prevArrow, #fullscreenPrevArrow').forEach(button => {
        button.addEventListener('click', () => updateSlide(currentSlideIndex - 1));
    });
    document.querySelectorAll('#nextArrow, #fullscreenNextArrow').forEach(button => {
        button.addEventListener('click', () => updateSlide(currentSlideIndex + 1));
    });
}
