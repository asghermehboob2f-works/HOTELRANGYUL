// ============================================
// RANGYUL GROUP OF HOTELS - CONTACT PAGE JS
// Enhanced with better UX, validation, and animations
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('📞 Rangyul Contact Page - Enhanced Version Loaded');
    
    // Initialize all components
    initContactForm();
    initContactModal();
    initContactCards();
    initMapInteractions();
    initFormValidation();
    initCharacterCounter();
    prefillFromRedirect();
    
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Generate reference ID for modal
    generateReferenceId();
});

function prefillFromRedirect() {
    try {
        const raw = sessionStorage.getItem('rangyul_prefill_enquiry');
        if (!raw) return;
        const data = JSON.parse(raw);
        sessionStorage.removeItem('rangyul_prefill_enquiry');
        const setVal = (id, val) => { const el = document.getElementById(id); if (el && val) el.value = val; };
        setVal('name', data.name);
        setVal('email', data.email);
        setVal('phone', data.phone);
        setVal('guests', data.guests);
        setVal('subject', data.subject || 'other');
        setVal('message', data.message);
        const countEl = document.getElementById('charCount');
        const msgEl = document.getElementById('message');
        if (countEl && msgEl) countEl.textContent = String(msgEl.value.length);
    } catch { /* ignore */ }
}

// ============================================
// ENHANCED CONTACT FORM HANDLING
// ============================================

const WHATSAPP_PHONE = '918899452417';

function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('📱 Contact Form WhatsApp submission initiated');
        
        // Validate form before submission
        if (!validateForm()) {
            showFormStatus('Please fill all required fields correctly.', 'error');
            return;
        }
        
        // Trigger WhatsApp dispatch
        sendFormToWhatsApp();
    });
    
    // Real-time input validation
    contactForm.addEventListener('input', function(e) {
        const input = e.target;
        if (input.hasAttribute('required')) {
            validateField(input);
        }
    });
}

async function sendFormToWhatsApp() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    
    const guestsSelect = document.getElementById('guests');
    const guests = guestsSelect.value ? guestsSelect.options[guestsSelect.selectedIndex].text : '';
    
    const subjectSelect = document.getElementById('subject');
    const subject = subjectSelect.options[subjectSelect.selectedIndex].text;
    
    const propertySelect = document.getElementById('property');
    const property = propertySelect.value ? propertySelect.options[propertySelect.selectedIndex].text : '';
    const propertySlug = propertySelect.value || null;
    
    const message = document.getElementById('message').value.trim();
    
    // Show loading state
    setLoadingState(true);

    let refId = `RHG-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    try {
        const apiRes = await fetch('/api/v1/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name,
                email,
                phone: phone || null,
                guests: guests || null,
                subject,
                propertySlug,
                message
            })
        });
        const apiJson = await apiRes.json().catch(() => null);
        if (apiRes.ok && apiJson?.success && apiJson.data?.referenceId) {
            refId = apiJson.data.referenceId;
        }
    } catch {
        // Fallback silently to WhatsApp if backend is temporarily unreachable
    }

    const refElement = document.getElementById('referenceId');
    if (refElement) refElement.textContent = refId;
    
    // Build structured luxury WhatsApp message
    let waText = `*New Inquiry - Rangyul Group of Hotels*%0A`;
    waText += `*Reference ID:* ${refId}%0A%0A`;
    waText += `👤 *Name:* ${encodeURIComponent(name)}%0A`;
    waText += `📧 *Email:* ${encodeURIComponent(email)}%0A`;
    if (phone) {
        waText += `📞 *Phone:* ${encodeURIComponent(phone)}%0A`;
    }
    waText += `🏷️ *Subject:* ${encodeURIComponent(subject)}%0A`;
    if (property && propertySelect.value !== '') {
        waText += `🏨 *Preferred Property:* ${encodeURIComponent(property)}%0A`;
    }
    if (guests && guestsSelect.value !== '') {
        waText += `👥 *Number of Guests:* ${encodeURIComponent(guests)}%0A`;
    }
    waText += `%0A💬 *Message:*%0A${encodeURIComponent(message)}%0A%0A`;
    waText += `────────────────%0A`;
    waText += `_Sent via Rangyul Hotels Official Contact Form_`;
    
    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${waText}`;
    
    // Update direct link in modal
    const modalWaBtn = document.getElementById('modalWhatsAppBtn');
    if (modalWaBtn) {
        modalWaBtn.href = whatsappUrl;
    }
    
    // Execute redirect
    setTimeout(() => {
        window.open(whatsappUrl, '_blank');
        
        // Show success state on form
        setLoadingState(false, true);
        
        // Show success modal
        showSuccessModal(whatsappUrl);
        
        // Reset form fields
        document.getElementById('contactForm').reset();
        updateCharCount();
        showFormStatus('Opening WhatsApp with your inquiry! You can also click the button below.', 'success');
    }, 600);
}

// Advanced form validation
function validateForm() {
    let isValid = true;
    const form = document.getElementById('contactForm');
    const requiredFields = form.querySelectorAll('[required]');
    
    // Clear previous errors
    clearFormErrors();
    
    // Validate each required field
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Additional validation for email format
    const emailField = document.getElementById('email');
    if (emailField.value && !isValidEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    const errorElement = document.getElementById(`${field.id}Error`);
    
    // Clear previous error
    if (errorElement) errorElement.textContent = '';
    
    // Check if field is required and empty
    if (field.hasAttribute('required') && !value) {
        const fieldName = field.previousElementSibling?.textContent || 'This field';
        showFieldError(field, `${fieldName} is required`);
        return false;
    }
    
    // Field-specific validations
    switch (field.type) {
        case 'email':
            if (value && !isValidEmail(value)) {
                showFieldError(field, 'Please enter a valid email address');
                return false;
            }
            break;
        case 'tel':
            if (value && !isValidPhone(value)) {
                showFieldError(field, 'Please enter a valid phone number');
                return false;
            }
            break;
    }
    
    // Mark field as valid
    field.classList.remove('error');
    field.classList.add('valid');
    return true;
}

function showFieldError(field, message) {
    field.classList.add('error');
    field.classList.remove('valid');
    
    const errorElement = document.getElementById(`${field.id}Error`);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function clearFormErrors() {
    document.querySelectorAll('.error-message').forEach(error => {
        error.textContent = '';
        error.classList.remove('show');
    });
    
    document.querySelectorAll('.form-control').forEach(field => {
        field.classList.remove('error', 'valid');
    });
}

// Email validation with better regex
function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
}

// Phone validation supporting standard, +91 and international formats
function isValidPhone(phone) {
    if (!phone) return true; // Optional field
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10 && cleaned.length <= 15;
}

// Loading state management
function setLoadingState(isLoading, isSuccess = false) {
    const submitBtn = document.getElementById('submitBtn');
    if (!submitBtn) return;
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('i');
    
    if (isLoading) {
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
        if (btnText) btnText.textContent = 'Opening WhatsApp...';
        if (btnIcon) btnIcon.className = 'fas fa-spinner fa-spin';
        showFormStatus('Preparing your message for WhatsApp...', 'info');
    } else if (isSuccess) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        if (btnText) btnText.textContent = 'Message Opened in WhatsApp!';
        if (btnIcon) btnIcon.className = 'fab fa-whatsapp';
        setTimeout(() => {
            if (btnText) btnText.textContent = 'Send Message';
            if (btnIcon) btnIcon.className = 'fab fa-whatsapp';
        }, 4000);
    } else {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        if (btnText) btnText.textContent = 'Send Message';
        if (btnIcon) btnIcon.className = 'fab fa-whatsapp';
    }
}

// Form status messages
function showFormStatus(message, type = 'info') {
    const formStatus = document.createElement('div');
    formStatus.className = `form-status ${type}`;
    formStatus.textContent = message;
    
    // Remove existing status
    const existingStatus = document.querySelector('.form-status');
    if (existingStatus) existingStatus.remove();
    
    // Insert after submit button
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.parentNode.insertBefore(formStatus, submitBtn.nextSibling);
    
    // Auto-remove after 5 seconds for info/success messages
    if (type !== 'error') {
        setTimeout(() => {
            formStatus.style.opacity = '0';
            formStatus.style.transform = 'translateY(-10px)';
            setTimeout(() => formStatus.remove(), 300);
        }, 5000);
    }
}

// Generate reference ID
function generateReferenceId() {
    const refId = `RHG-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    const refElement = document.getElementById('referenceId');
    if (refElement) refElement.textContent = refId;
}

// ============================================
// CHARACTER COUNTER FOR MESSAGE FIELD
// ============================================

function initCharacterCounter() {
    const messageField = document.getElementById('message');
    const charCount = document.getElementById('charCount');
    
    if (!messageField || !charCount) return;
    
    messageField.addEventListener('input', updateCharCount);
    
    // Initialize count
    updateCharCount();
}

function updateCharCount() {
    const messageField = document.getElementById('message');
    const charCount = document.getElementById('charCount');
    
    if (!messageField || !charCount) return;
    
    const count = messageField.value.length;
    charCount.textContent = count;
    
    // Change color based on count
    if (count > 450) {
        charCount.style.color = '#ff6b6b';
    } else if (count > 400) {
        charCount.style.color = '#ffa726';
    } else {
        charCount.style.color = 'inherit';
    }
}

// ============================================
// ENHANCED CONTACT MODAL
// ============================================

function initContactModal() {
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModal');
    
    if (!successModal || !closeModalBtn) return;
    
    // Close modal button
    closeModalBtn.addEventListener('click', closeSuccessModal);
    
    // Close modal when clicking outside
    successModal.addEventListener('click', function(e) {
        if (e.target === this) {
            closeSuccessModal();
        }
    });
    
    // Close with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && successModal.classList.contains('active')) {
            closeSuccessModal();
        }
    });
}

function showSuccessModal(whatsappUrl) {
    const successModal = document.getElementById('successModal');
    if (!successModal) return;
    
    if (whatsappUrl) {
        const modalWaBtn = document.getElementById('modalWhatsAppBtn');
        if (modalWaBtn) modalWaBtn.href = whatsappUrl;
    }
    
    successModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    console.log('✅ Success modal displayed with WhatsApp link');
}

function closeSuccessModal() {
    const successModal = document.getElementById('successModal');
    if (!successModal) return;
    
    successModal.classList.remove('active');
    document.body.style.overflow = '';
    
    // Smooth scroll to top of form
    setTimeout(() => {
        document.getElementById('contact-form-section')?.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }, 300);
}

// ============================================
// CONTACT CARDS INTERACTIONS
// ============================================

function initContactCards() {
    const contactCards = document.querySelectorAll('.contact-info-card');
    const contactDetailItems = document.querySelectorAll('.contact-detail-item[href]');
    const socialIcons = document.querySelectorAll('.social-contact-icon');
    
    // Enhanced card hover effects
    contactCards.forEach((card, index) => {
        card.style.setProperty('--card-index', index);
        
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
            this.style.zIndex = '10';
            
            const icon = this.querySelector('.contact-card-icon');
            if (icon) {
                icon.style.transform = 'scale(1.15) rotate(5deg)';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.zIndex = '';
            
            const icon = this.querySelector('.contact-card-icon');
            if (icon) {
                icon.style.transform = '';
            }
        });
    });
    
    // Contact detail items interaction
    contactDetailItems.forEach(item => {
        item.addEventListener('click', function(e) {
            // Track link clicks (analytics placeholder)
            console.log(`🔗 Contact link clicked: ${this.href}`);
            
            // Add click animation
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        });
    });
    
    // Social icons interaction
    socialIcons.forEach(icon => {
        icon.addEventListener('click', function(e) {
            // Add ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: scale(0);
                animation: ripple 0.6s linear;
                width: ${size}px;
                height: ${size}px;
                top: ${y}px;
                left: ${x}px;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// Add ripple animation to styles
function addRippleAnimation() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// MAP INTERACTIONS
// ============================================

function initMapInteractions() {
    const directionsBtn = document.getElementById('directionsBtn');
    const propertyPins = document.querySelectorAll('.property-pin');
    
    // Directions button interaction
    if (directionsBtn) {
        directionsBtn.addEventListener('click', function(e) {
            // Analytics tracking placeholder
            console.log('🗺️ Directions requested to Rangyul Hotels');
            
            // Button animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        });
    }
    
    // Property pins interaction
    propertyPins.forEach(pin => {
        pin.addEventListener('click', function() {
            const property = this.getAttribute('data-property');
            showPropertyInfo(property);
        });
        
        // Add tooltip on hover
        pin.addEventListener('mouseenter', function() {
            const label = this.querySelector('.pin-label');
            if (label) {
                label.style.opacity = '1';
                label.style.visibility = 'visible';
                label.style.marginTop = '15px';
            }
        });
        
        pin.addEventListener('mouseleave', function() {
            const label = this.querySelector('.pin-label');
            if (label) {
                label.style.opacity = '0';
                label.style.visibility = 'hidden';
                label.style.marginTop = '10px';
            }
        });
    });
}

function showPropertyInfo(propertyName) {
    const messages = {
        'Hotel Rangyul': 'Hotel Rangyul: Premium accommodation on Srinagar-Ladakh Road with panoramic mountain views.',
        'Rangyul Resort': 'Rangyul Resort: Scenic cottage resort in Khurba Thang, Kargil with mountain views and alpine gardens.',
        'Galaxy Hotel': 'Galaxy Hotel: Business-class hotel in Kargil main market with conference facilities.'
    };
    
    const message = messages[propertyName] || `Information about ${propertyName}`;
    
    // Show temporary notification
    showNotification(message, 'info');
    
    // Log for analytics
    console.log(`📍 Property pin clicked: ${propertyName}`);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-info-circle"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(30, 30, 30, 0.95);
        color: var(--luxury-ivory);
        padding: 15px 20px;
        border-radius: 12px;
        border: 1px solid rgba(212, 175, 55, 0.3);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: 300px;
        transform: translateX(100%);
        opacity: 0;
        transition: all 0.4s var(--transition-gentle);
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';
    }, 10);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 400);
    }, 3000);
}


// ============================================
// FORM VALIDATION INITIALIZATION
// ============================================

function initFormValidation() {
    const formFields = document.querySelectorAll('#contactForm input, #contactForm textarea, #contactForm select');
    
    formFields.forEach(field => {
        // Real-time validation on blur
        field.addEventListener('blur', function() {
            if (this.hasAttribute('required') || this.value.trim()) {
                validateField(this);
            }
        });
        
        // Clear error on focus
        field.addEventListener('focus', function() {
            this.classList.remove('error');
            const errorElement = document.getElementById(`${this.id}Error`);
            if (errorElement) {
                errorElement.textContent = '';
                errorElement.classList.remove('show');
            }
        });
    });
}

// ============================================
// INITIALIZATION HELPER
// ============================================

function initializeAll() {
    addRippleAnimation();
    
    // Add scroll animation for elements
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.contact-info-card, .tip-card').forEach(card => {
        observer.observe(card);
    });
}

// Initialize everything
document.addEventListener('DOMContentLoaded', initializeAll);