// ==============================================================================
// LOCAL DEVELOPMENT COMPATIBILITY HELPER
// In local environments (like VS Code Live Server or file:// protocol) that do
// not execute Apache .htaccess rewrite rules, intercept clean URL link clicks
// and navigate to the matching .html file to prevent "Cannot GET /page" errors.
// In production (rangyulhotels.in), Apache .htaccess handles this on the server.
// ==============================================================================
(function () {
    const isLocal = window.location.hostname === 'localhost' ||
                    window.location.hostname === '127.0.0.1' ||
                    window.location.protocol === 'file:';

    if (isLocal) {
        document.addEventListener('click', function (e) {
            const anchor = e.target.closest('a');
            if (!anchor) return;
            const href = anchor.getAttribute('href');
            if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:')) {
                return;
            }
            if (href === '/') {
                e.preventDefault();
                window.location.href = 'index.html';
                return;
            }
            const parts = href.split('#');
            const path = parts[0];
            const hash = parts[1] ? '#' + parts[1] : '';
            if (path && !path.includes('.')) {
                e.preventDefault();
                const cleanSlug = path.replace(/^\//, '');
                window.location.href = cleanSlug + '.html' + hash;
            }
        }, true);
    }
})();

document.addEventListener('DOMContentLoaded', function() {
    initMobileMenu();
    initScrollProgress();
    initHeaderScroll();
    initHeroSlider();
    initScrollAnimations();
    initPropertyCards();
    initContactCards();
    initSocialIcons();
    initStatsCounter();
    updateCurrentYear();
    initQuickBookingModal();
    initPremiumOffers();
    initLeafletMap();
});

function initMobileMenu() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!menuToggle || !navMenu) return;
    
    menuToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        this.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });
    
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            menuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    document.addEventListener('click', function(event) {
        if (navMenu.classList.contains('active') && 
            !navMenu.contains(event.target) && 
            !menuToggle.contains(event.target)) {
            menuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            menuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

function initScrollProgress() {
    const scrollProgress = document.querySelector('.scroll-progress');
    if (!scrollProgress) return;

    let ticking = false;
    window.addEventListener('scroll', function() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function() {
            const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrolled = windowHeight > 0 ? (window.scrollY / windowHeight) * 100 : 0;
            scrollProgress.style.width = `${scrolled}%`;
            ticking = false;
        });
    }, { passive: true });
}

function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    let ticking = false;
    window.addEventListener('scroll', function() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function() {
            header.classList.toggle('scrolled', window.scrollY > 100);
            ticking = false;
        });
    }, { passive: true });
}

function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length === 0) return;
    
    let currentSlide = 0;
    let slideInterval = null;
    const slideDuration = 7000;
    
    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        
        if (slides[index]) {
            slides[index].classList.add('active');
            currentSlide = index;
        }
    }
    
    function nextSlide() {
        let nextIndex = (currentSlide + 1) % slides.length;
        showSlide(nextIndex);
    }
    
    function startSlider() {
        if (slideInterval) clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, slideDuration);
    }
    
    function stopSlider() {
        if (slideInterval) {
            clearInterval(slideInterval);
            slideInterval = null;
        }
    }
    
    if (slides.length > 0) {
        showSlide(0);
        startSlider();
    }
    
    const heroSlider = document.querySelector('.hero-slider');
    if (heroSlider) {
        heroSlider.addEventListener('mouseenter', stopSlider);
        heroSlider.addEventListener('mouseleave', startSlider);
    }
}

function initQuickBookingModal() {
    const modal = document.getElementById('bookingModal');
    const quickBookBtns = document.querySelectorAll('.quick-book-trigger, .hero-quick-book-btn');
    const offerBookBtns = document.querySelectorAll('.offer-book-trigger');
    const closeBtn = document.querySelector('.modal-close');
    const form = document.getElementById('quickBookingForm');
    const selectedOfferInput = document.getElementById('selected-offer');
    
    if (!modal || !form) return;
    
    quickBookBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            selectedOfferInput.value = '';
            openBookingModal();
        });
    });
    
    offerBookBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const offer = this.getAttribute('data-offer');
            selectedOfferInput.value = offer;
            openBookingModal();
        });
    });
    
    function openBookingModal() {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        document.getElementById('booking-checkin').valueAsDate = today;
        document.getElementById('booking-checkout').valueAsDate = tomorrow;
        
        setTimeout(() => {
            document.getElementById('booking-name').focus();
        }, 300);
    }
    
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    modal.querySelector('.modal-overlay').addEventListener('click', closeModal);
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('booking-name').value.trim(),
            phone: document.getElementById('booking-phone').value.trim(),
            email: document.getElementById('booking-email').value.trim(),
            checkin: document.getElementById('booking-checkin').value,
            checkout: document.getElementById('booking-checkout').value,
            guests: document.getElementById('booking-guests').value,
            property: document.getElementById('booking-property').value,
            message: document.getElementById('booking-message').value.trim(),
            offer: selectedOfferInput.value
        };
        
        if (!formData.name || !formData.phone || !formData.checkin || !formData.checkout || !formData.guests || !formData.property) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        const checkinDate = new Date(formData.checkin);
        const checkoutDate = new Date(formData.checkout);
        const formattedCheckin = checkinDate.toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric' 
        });
        const formattedCheckout = checkoutDate.toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric' 
        });
        
        let whatsappMessage = `*New Booking Request - Rangyul Hotels*%0A%0A` +
                               `*Name:* ${formData.name}%0A` +
                               `*Phone:* ${formData.phone}%0A` +
                               (formData.email ? `*Email:* ${formData.email}%0A` : '') +
                               `*Check-in:* ${formattedCheckin}%0A` +
                               `*Check-out:* ${formattedCheckout}%0A` +
                               `*Guests:* ${formData.guests}%0A` +
                               `*Property:* ${formData.property}%0A`;
        
        if (formData.offer) {
            whatsappMessage += `*Selected Offer:* ${formData.offer}%0A`;
        }
        
        if (formData.message) {
            whatsappMessage += `*Message:* ${formData.message}%0A%0A`;
        } else {
            whatsappMessage += '%0A';
        }
        
        whatsappMessage += `_Sent via Rangyul Website Quick Booking_`;
        
        const whatsappUrl = `https://wa.me/918899452417?text=${whatsappMessage}`;
        
        const submitBtn = form.querySelector('.booking-submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Redirecting...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            window.open(whatsappUrl, '_blank');
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Redirected Successfully!';
            submitBtn.style.background = 'linear-gradient(135deg, #2d4a2d 0%, #3a6b3a 100%)';
            
            setTimeout(() => {
                form.reset();
                selectedOfferInput.value = '';
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
                closeModal();
                showNotification('Redirected to WhatsApp! Please confirm your booking there.', 'success');
            }, 1500);
        }, 1000);
    });
    
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `booking-notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? 'linear-gradient(135deg, var(--luxury-green) 0%, #3a6b3a 100%)' : 'linear-gradient(135deg, #8b1e3f 0%, #a83232 100%)'};
            color: white;
            padding: 15px 20px;
            border-radius: var(--radius-medium);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 10000;
            box-shadow: var(--shadow-large);
            animation: slideInRight 0.3s ease-out;
            max-width: 400px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

function initPremiumOffers() {
    const offerCards = document.querySelectorAll('.premium-offer-card');
    
    offerCards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.premium-book-btn') && !e.target.closest('a')) {
                const offerBtn = this.querySelector('.premium-book-btn');
                if (offerBtn && offerBtn.classList.contains('offer-book-trigger')) {
                    offerBtn.click();
                }
            }
        });
        
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const offerBtn = this.querySelector('.premium-book-btn');
                if (offerBtn && offerBtn.classList.contains('offer-book-trigger')) {
                    offerBtn.click();
                }
            }
        });
    });
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0) rotateX(0)';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    offerCards.forEach(card => {
        observer.observe(card);
    });
}

function initScrollAnimations() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.feature-item, .property-card, .contact-card, .premium-offer-card, .stat-item, .map-property-card').forEach(el => el.style.opacity = '1');
        return;
    }
    
    const animatedElements = document.querySelectorAll('.feature-item, .property-card, .premium-offer-card, .stat-item, .map-property-card, .content-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s var(--transition-smooth), transform 0.6s var(--transition-smooth)';
        observer.observe(el);
    });
}

function initPropertyCards() {
    const propertyCards = document.querySelectorAll('.property-card');
    
    propertyCards.forEach((card, index) => {
        card.addEventListener('mouseenter', function() {
            const glow = this.querySelector('.property-glow');
            if (glow) glow.style.opacity = '0.8';
        });
        
        card.addEventListener('mouseleave', function() {
            const glow = this.querySelector('.property-glow');
            if (glow) glow.style.opacity = '0.3';
        });
        
        initPropertySlider(card, index);
    });
}

function initPropertySlider(propertyCard) {
    if (!propertyCard) return;
    if (typeof propertyCard._sliderCleanup === 'function') {
        propertyCard._sliderCleanup();
    }

    const slider = propertyCard.querySelector('.property-slider');
    const slides = propertyCard.querySelectorAll('.property-slide');

    if (!slider || slides.length === 0) return;

    let currentSlide = 0;
    let slideInterval = null;
    const slideDuration = 5000;

    slides.forEach((slide, index) => {
        slide.style.transition = 'opacity 0.8s ease-in-out';
        if (index === 0) {
            slide.classList.add('active');
            slide.style.opacity = '1';
        } else {
            slide.classList.remove('active');
            slide.style.opacity = '0';
        }
    });

    function showSlide(index) {
        slides.forEach((slide) => {
            slide.classList.remove('active');
            slide.style.opacity = '0';
        });

        if (slides[index]) {
            slides[index].classList.add('active');
            slides[index].style.opacity = '1';
            currentSlide = index;
        }
    }

    function nextSlide() {
        const nextIndex = (currentSlide + 1) % slides.length;
        showSlide(nextIndex);
    }

    function startSlider() {
        if (slides.length > 1) {
            if (slideInterval) clearInterval(slideInterval);
            slideInterval = setInterval(nextSlide, slideDuration);
        }
    }

    function stopSlider() {
        if (slideInterval) {
            clearInterval(slideInterval);
            slideInterval = null;
        }
    }

    if (slides.length > 1) {
        startSlider();
        propertyCard.addEventListener('mouseenter', stopSlider);
        propertyCard.addEventListener('mouseleave', startSlider);
    }

    propertyCard._sliderCleanup = () => {
        stopSlider();
        propertyCard.removeEventListener('mouseenter', stopSlider);
        propertyCard.removeEventListener('mouseleave', startSlider);
    };
}

window.initPropertySlider = initPropertySlider;

function initContactCards() {
    const contactItems = document.querySelectorAll('.contact-item');
    
    contactItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            const icon = this.querySelector('.contact-icon');
            if (icon) icon.style.transform = 'scale(1.1)';
        });
        
        item.addEventListener('mouseleave', function() {
            const icon = this.querySelector('.contact-icon');
            if (icon) icon.style.transform = 'scale(1)';
        });
    });
}

function initSocialIcons() {
    const socialIcons = document.querySelectorAll('.social-icon-footer');
    
    socialIcons.forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        icon.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');
    if (statNumbers.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statNumber = entry.target;
                const target = parseInt(statNumber.getAttribute('data-count'), 10);
                if (Number.isNaN(target)) {
                    observer.unobserve(statNumber);
                    return;
                }
                const duration = 2000;
                const increment = target / (duration / 16);
                let current = 0;
                
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    statNumber.textContent = Math.floor(current);
                }, 16);
                
                observer.unobserve(statNumber);
            }
        });
    }, {
        threshold: 0.5,
        rootMargin: '0px 0px 50px 0px'
    });
    
    statNumbers.forEach(statNumber => {
        statNumber.textContent = '0';
        observer.observe(statNumber);
    });
}

function initLeafletMap() {
    const mapElement = document.getElementById('leaflet-map');
    if (!mapElement || mapElement._leaflet_id) return;
    
    const properties = [
        {
            id: 'hotel-rangyul',
            num: 1,
            name: 'Hotel Rangyul',
            lat: 34.543849694979336,
            lng: 76.14157919476445,
            description: 'Srinagar–Ladakh Road, Baroo, Kargil',
            mapsUrl: 'https://maps.google.com/?cid=16686757320064643956&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF'
        },
        {
            id: 'rangyul-resort',
            num: 2,
            name: 'Rangyul Resort',
            lat: 34.53255446351925,
            lng: 76.16883459375603,
            description: 'Khurba Thang, Kargil',
            mapsUrl: 'https://maps.google.com/?cid=2884667034322721300&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF'
        },
        {
            id: 'galaxy-hotel',
            num: 3,
            name: 'Galaxy Hotel',
            lat: 34.54163671874515,
            lng: 76.13960730483689,
            description: 'Main Market, Kargil Center',
            mapsUrl: 'https://maps.google.com/?cid=14881670350111774285&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF'
        },
        {
            id: 'sky-line-hotel-kargil',
            num: 4,
            name: 'Sky Line Hotel Kargil',
            lat: 34.5510951919197,
            lng: 76.15254567978495,
            description: 'Near TV Station, Tumail Colony',
            mapsUrl: 'https://maps.google.com/?cid=14056698052148828967&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF'
        },
        {
            id: 'zara-guest-house',
            num: 5,
            name: 'Zara Guest House',
            lat: 34.52498774821754,
            lng: 76.13461193353072,
            description: 'Titi Chumik / Khurba Thang, Kargil',
            mapsUrl: 'https://maps.google.com/?cid=18015860388031794451&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF'
        }
    ];
    
    const map = L.map(mapElement, { scrollWheelZoom: false, zoomControl: false });
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);
    
    mapElement.style.background = 'var(--luxury-dark)';
    
    const markers = [];

    function createPinIcon(num, isActive) {
        return L.divIcon({
            className: 'custom-marker',
            html: `<div class="map-pin-badge${isActive ? ' active' : ''}">${num}</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            popupAnchor: [0, -14]
        });
    }

    function buildPopupContent(property) {
        const cardEl = document.querySelector(`.map-property-card[data-location="${property.id}"]`);
        const liveMapsUrl = cardEl?.getAttribute('data-maps-url') || property.mapsUrl;
        return `
            <div class="map-marker-popup">
                <h3>${property.name}</h3>
                <p>${property.description}</p>
                <div class="map-popup-actions">
                    <a href="${property.id}" class="popup-details-btn">View Details <i class="fas fa-arrow-right"></i></a>
                    <a href="${liveMapsUrl}" target="_blank" rel="noopener" class="popup-map-link">Directions <i class="fas fa-map-marked-alt"></i></a>
                </div>
            </div>
        `;
    }

    function setActiveProperty(id) {
        document.querySelectorAll('.map-property-card').forEach((c) => {
            c.classList.toggle('active', c.getAttribute('data-location') === id);
        });
        markers.forEach((m) => {
            m.marker.setIcon(createPinIcon(m.property.num, m.property.id === id));
        });
    }
    
    properties.forEach((property) => {
        const cardEl = document.querySelector(`.map-property-card[data-location="${property.id}"]`);
        const lat = cardEl ? parseFloat(cardEl.getAttribute('data-lat')) || property.lat : property.lat;
        const lng = cardEl ? parseFloat(cardEl.getAttribute('data-lng')) || property.lng : property.lng;
        if (cardEl && cardEl.getAttribute('data-maps-url')) {
            property.mapsUrl = cardEl.getAttribute('data-maps-url');
        }
        property.lat = lat;
        property.lng = lng;

        const marker = L.marker([lat, lng], {
            icon: createPinIcon(property.num, property.num === 1),
            title: property.name
        }).addTo(map);
        
        marker.bindPopup(() => buildPopupContent(property), {
            maxWidth: 280,
            className: 'custom-popup'
        });

        marker.bindTooltip(property.name, {
            direction: 'top',
            offset: [0, -12]
        });
        
        markers.push({ marker, property });
        
        marker.on('click', function() {
            setActiveProperty(property.id);
        });
    });

    const allBounds = L.latLngBounds(properties.map((p) => [p.lat, p.lng]));
    map.fitBounds(allBounds, { padding: [50, 50], maxZoom: 14 });
    
    let openPopupTimer = null;
    const propertyCards = document.querySelectorAll('.map-property-card');
    propertyCards.forEach((card) => {
        card.addEventListener('click', function() {
            const location = this.getAttribute('data-location');
            const lat = parseFloat(this.getAttribute('data-lat'));
            const lng = parseFloat(this.getAttribute('data-lng'));
            
            setActiveProperty(location);
            const markerData = markers.find((m) => m.property.id === location);
            if (markerData) {
                if (openPopupTimer) clearTimeout(openPopupTimer);
                map.closePopup();
                const targetLat = Number.isNaN(lat) ? markerData.property.lat : lat;
                const targetLng = Number.isNaN(lng) ? markerData.property.lng : lng;
                map.flyTo([targetLat, targetLng], 16, { duration: 0.7 });
                openPopupTimer = setTimeout(() => {
                    markerData.marker.openPopup();
                }, 400);
            }
        });
    });

    const resetBtn = document.getElementById('resetMapBoundsBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            map.closePopup();
            map.fitBounds(allBounds, { padding: [50, 50], maxZoom: 14 });
        });
    }
    
    const customAttribution = L.control.attribution({ prefix: false });
    customAttribution.addAttribution('Rangyul Group of Hotels');
    customAttribution.addTo(map);
    
    window.__homeLeafletMap = map;

    setTimeout(() => {
        map.invalidateSize();
    }, 150);
    
    window.addEventListener('resize', function() {
        setTimeout(() => {
            map.invalidateSize();
        }, 120);
    });
}

function updateCurrentYear() {
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        const currentYear = new Date().getFullYear();
        yearElement.textContent = currentYear;
    }
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#' || href === '#!') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

window.addEventListener('load', function() {
    setTimeout(() => {
        const propertyCards = document.querySelectorAll('.property-card');
        propertyCards.forEach((card, index) => {
            initPropertySlider(card, index);
        });
    }, 500);
    
    document.body.classList.add('loaded');
    
    initStatsCounter();
    
    if (typeof L !== 'undefined' && window.__homeLeafletMap) {
        setTimeout(() => {
            window.__homeLeafletMap.invalidateSize();
        }, 300);
    }
});