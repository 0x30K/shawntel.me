/* ==========================================================================
   ITSME SHAWNTEL! - CLIENT INTERACTIVES SCRIPT
   ========================================================================== */

// --- Global Accent Color Customizer Hook ---
// Runs instantly on load to override default theme colors with saved values from LocalStorage.
const applyAccentTheme = () => {
    const savedAccent = localStorage.getItem('shawntel_accent_color');
    if (savedAccent) {
        document.documentElement.style.setProperty('--color-accent', savedAccent);
        
        // Convert HEX values to RGB values to update custom translucent background glows
        const hex = savedAccent.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
            document.documentElement.style.setProperty('--color-glow', `rgba(${r}, ${g}, ${b}, 0.45)`);
        }
    }
};
applyAccentTheme();

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Header Scroll Glassmorphic Transition ---
    const header = document.getElementById('site-header');
    
    const handleScroll = () => {
        if (window.scrollY > 20) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initially in case page loaded scrolled down

    // --- 2. Mobile Menu Navigation Drawer ---
    const navToggle = document.getElementById('nav-toggle');
    const navbar = document.getElementById('navbar');
    
    if (navToggle && navbar) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('open');
            navbar.classList.toggle('mobile-active');
        });
        
        // Close menu when clicking any nav links
        const navLinks = document.querySelectorAll('.nav-link, .nav-btn');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('open');
                navbar.classList.remove('mobile-active');
            });
        });
    }

    // --- 3. Scroll Reveal Animation (Intersection Observer) ---
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    if ('IntersectionObserver' in window && revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-active');
                    observer.unobserve(entry.target); // Trigger only once
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        // Fallback for older browsers
        revealElements.forEach(element => {
            element.classList.add('reveal-active');
        });
    }

    // --- 4. Dynamic Typewriter Loop Animation ---
    const typedTextEl = document.getElementById('typed-text');
    
    if (typedTextEl) {
        const phrases = [
            { base: "I love to ", word: "sing!" },
            { base: "I love to ", word: "dance!" },
            { base: "I love to ", word: "act!" },
            { base: "I love to ", word: "create!" }
        ];
        
        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 80;
        
        const typeLoop = () => {
            const current = phrases[phraseIndex];
            const fullBase = current.base;
            const fullWord = current.word;
            
            if (!isDeleting) {
                // Typing Phase
                if (charIndex <= fullBase.length) {
                    // Type base text normal
                    typedTextEl.innerHTML = fullBase.substring(0, charIndex);
                    charIndex++;
                    typingSpeed = 80;
                } else {
                    // Type bolded suffix word
                    const wordCharIndex = charIndex - fullBase.length;
                    typedTextEl.innerHTML = `${fullBase}<strong>${fullWord.substring(0, wordCharIndex)}</strong>`;
                    charIndex++;
                    typingSpeed = 100;
                }
                
                // Finished Typing this phrase
                if (charIndex > fullBase.length + fullWord.length) {
                    isDeleting = true;
                    typingSpeed = 2000; // Hold full phrase before deleting
                }
            } else {
                // Deleting Phase
                const totalLength = fullBase.length + fullWord.length;
                if (charIndex > fullBase.length) {
                    // Delete dynamic bolded word first
                    const wordCharIndex = charIndex - 1 - fullBase.length;
                    typedTextEl.innerHTML = `${fullBase}<strong>${fullWord.substring(0, wordCharIndex)}</strong>`;
                    charIndex--;
                    typingSpeed = 30;
                } else if (charIndex > 0) {
                    // Delete base text
                    typedTextEl.innerHTML = fullBase.substring(0, charIndex - 1);
                    charIndex--;
                    typingSpeed = 20;
                } else {
                    // Fully deleted, move to next phrase
                    isDeleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    typingSpeed = 500; // Delay before starting next word
                }
            }
            
            setTimeout(typeLoop, typingSpeed);
        };
        
        // Kick off typing loop
        setTimeout(typeLoop, 500);
    }

    // --- 5. Interactive Portfolio Grid Filters ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    
    if (filterButtons.length > 0 && portfolioItems.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Toggle active button style
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filterValue = btn.getAttribute('data-filter');
                
                portfolioItems.forEach(item => {
                    if (filterValue === 'all') {
                        item.style.display = 'flex';
                        // Trigger small animation
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    } else {
                        const categories = item.getAttribute('data-categories').split(' ');
                        if (categories.includes(filterValue)) {
                            item.style.display = 'flex';
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        } else {
                            item.style.display = 'none';
                        }
                    }
                });
            });
        });
    }

    // --- 6. Contact Form Dispatch & Success Triggers ---
    const contactForm = document.getElementById('contact-booking-form');
    const formCard = document.getElementById('contact-card');
    const successBox = document.getElementById('success-booking-box');
    
    if (contactForm && formCard && successBox) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Collect Form Data
            const formData = new FormData(contactForm);
            
            // Submit to FormSubmit via AJAX fetch
            fetch(contactForm.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    // Clear inputs and show custom interactive success card in place of form
                    contactForm.reset();
                    formCard.style.display = 'none';
                    successBox.style.display = 'block';
                    
                    // Auto-scroll slightly to focus successfully submitted node
                    successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    alert('Submission failed. Please check connection and try again.');
                }
            })
            .catch(() => {
                alert('Submission failed due to a network connection error.');
            });
        });
        
        // Success Box Reset trigger (allows booker to send another message)
        const successResetBtn = document.getElementById('success-reset-btn');
        if (successResetBtn) {
            successResetBtn.addEventListener('click', () => {
                successBox.style.display = 'none';
                formCard.style.display = 'block';
            });
        }
    }

    // --- 7. Promotional Event Popup Modal & Floating Side Tab (Index Page Only) ---
    const promoPopup = document.getElementById('promo-popup');
    const popupClose = document.getElementById('popup-close');
    const popupExploreBtn = document.getElementById('popup-explore-btn');
    const promoSideTab = document.getElementById('promo-side-tab');

    if (promoPopup && popupClose && popupExploreBtn && promoSideTab) {
        const isPopupEnabled = localStorage.getItem('shawntel_popup_enabled') === 'true';

        if (!isPopupEnabled) {
            promoPopup.style.display = 'none';
            promoSideTab.style.display = 'none';
        } else {
            // Establish custom vs default routing dynamically
            const savedPopupUrl = localStorage.getItem('shawntel_popup_url');
        if (savedPopupUrl) {
            popupExploreBtn.href = savedPopupUrl;
        } else {
            // Default environment-aware links
            if (window.location.hostname.includes('shawntel.me')) {
                popupExploreBtn.href = 'https://crown.shawntel.me';
            } else {
                popupExploreBtn.href = '../crown-experince.com/index.html';
            }
        }

        // State variables
        const isCollapsed = localStorage.getItem('shawntel_promo_collapsed') === 'true';

        // Slide side tab into view from the right
        const revealSideTab = () => {
            promoSideTab.style.display = 'flex';
            setTimeout(() => {
                promoSideTab.classList.add('show');
            }, 50);
        };

        // Slide side tab out of view to the right
        const hideSideTab = () => {
            promoSideTab.classList.remove('show');
            setTimeout(() => {
                promoSideTab.style.display = 'none';
            }, 400); // Matches transition duration
        };

        // Open popup modal action
        const openPromoModal = () => {
            hideSideTab();
            promoPopup.classList.add('show');
            document.body.style.overflow = 'hidden'; // Lock background scrolling
            localStorage.removeItem('shawntel_promo_collapsed'); // Clear collapsed state
        };

        // Close popup modal action (triggers side tab collapse)
        const closePromoModal = () => {
            promoPopup.classList.remove('show');
            document.body.style.overflow = ''; // Unlock background scrolling
            
            // Persist collapsed state across all browser visits
            localStorage.setItem('shawntel_promo_collapsed', 'true');
            sessionStorage.setItem('shawntel_promo_shown', 'true');
            
            // Slide side tab into view
            revealSideTab();
        };

        // Initial Load Routing
        if (isCollapsed) {
            // User previously dismissed it. Load only the floating side tab immediately.
            revealSideTab();
        } else {
            // User hasn't dismissed it yet. Show popup with standard 1.5s delay.
            const isPopupShown = sessionStorage.getItem('shawntel_promo_shown') === 'true';
            if (!isPopupShown) {
                setTimeout(() => {
                    // Make sure it wasn't collapsed during the delay
                    if (localStorage.getItem('shawntel_promo_collapsed') !== 'true') {
                        promoPopup.classList.add('show');
                        document.body.style.overflow = 'hidden';
                    }
                }, 1500);
            } else {
                // Already shown in this session but not collapsed globally, show side tab
                revealSideTab();
            }
        }

        // Event Listeners
        popupClose.addEventListener('click', closePromoModal);
        
        // Close modal when clicking the blurred background overlay
        promoPopup.addEventListener('click', (e) => {
            if (e.target === promoPopup) {
                closePromoModal();
            }
        });

        // Close modal on Escape key press
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && promoPopup.classList.contains('show')) {
                closePromoModal();
            }
        });

        // Click side-tab to open/restore the popup modal
        promoSideTab.addEventListener('click', openPromoModal);
        }
    }
});
