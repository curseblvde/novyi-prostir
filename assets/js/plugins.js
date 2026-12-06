document.addEventListener('DOMContentLoaded', () => {
    const compareRange = document.getElementById('compareRange');
    const compareBefore = document.getElementById('compareBefore');
    const compareDivider = document.getElementById('compareDivider');

    if (compareRange && compareBefore && compareDivider) {
        compareRange.addEventListener('input', (event) => {
            const value = event.target.value;
            compareBefore.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
            compareDivider.style.left = `${value}%`;
        });
    }

    if (typeof Swiper !== 'undefined' && document.querySelector('.reviews-swiper')) {
        new Swiper('.reviews-swiper', {
            loop: true,
            spaceBetween: 24,
            autoplay: {
                delay: 3500,
                disableOnInteraction: false,
                pauseOnMouseEnter: true
            },
            pagination: {
                el: '#reviews .swiper-pagination',
                clickable: true
            },
            navigation: {
                nextEl: '#reviews .swiper-button-next',
                prevEl: '#reviews .swiper-button-prev'
            },
            a11y: {
                prevSlideMessage: 'Попередній відгук',
                nextSlideMessage: 'Наступний відгук',
                firstSlideMessage: 'Це перший відгук',
                lastSlideMessage: 'Це останній відгук',
                paginationBulletMessage: 'Перейти до відгуку {{index}}'
            },
            breakpoints: {
                320: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 }
            }
        });
    }

    if (typeof Fancybox !== 'undefined') {
        Fancybox.bind('[data-fancybox]', {
            Carousel: { Transition: 'fade' },
            Images: { Panzoom: { maxScale: 3 } }
        });
    }

    if (typeof Typed !== 'undefined' && document.getElementById('typed-text')) {
        new Typed('#typed-text', {
            strings: [
                'сучасні квартири у новобудовах.',
                'приватні будинки з авторським наглядом.',
                'комерційні простори та офіси.'
            ],
            typeSpeed: 50,
            backSpeed: 30,
            backDelay: 1800,
            loop: true
        });
    }
});