/**
 * lightbox.js
 * Adds a simple click-to-zoom lightbox to images in the portfolio.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Create the lightbox markup
    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox-overlay';
    lightbox.className = 'lightbox-overlay';
    lightbox.innerHTML = `
        <div class="lightbox-content">
            <img class="lightbox-image" src="" alt="Zoomed image">
        </div>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('.lightbox-image');

    // 0. Ensure only one lightbox exists if DOMContentLoaded fires multiple times
    const existingLightbox = document.getElementById('lightbox-overlay');
    if (existingLightbox && existingLightbox !== lightbox) {
        existingLightbox.remove();
    }

    // 2. Open lightbox on image click
    document.addEventListener('click', (e) => {
        // Target images inside project media containers
        const target = e.target;
        if (target.tagName === 'IMG' && (target.closest('.portfolio-project__image, .student-project__image, .student-project__media') || target.closest('[grid-row] div img'))) {
            // Find the image - either the clicked element or its closest img
            const img = target.tagName === 'IMG' ? target : target.querySelector('img');
            if (img && img.src) {
                e.preventDefault();
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt || 'Zoomed project image';
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden'; // Prevent scrolling
            }
        }
    });

    // 3. Close lightbox on overlay click
    lightbox.addEventListener('click', () => {
        closeLightbox();
    });

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        // Clear src after transition to avoid flicker next time
        setTimeout(() => {
            if (!lightbox.classList.contains('active')) {
                lightboxImg.src = '';
            }
        }, 300);
    }

    // 4. Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
});
