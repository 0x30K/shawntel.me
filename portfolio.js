/**
 * portfolio.js
 * Dedicated Controller for It's Me Shawntel! dynamic portfolio grid and admin panel.
 * Uses client-side LocalStorage to act as a secure, light database for managing items.
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Default Portfolio Items ---
    // Seeded database representing the 6 original pageant, theatrical, singing, dance & painting works.
    // All set to 'active: false' (inactive) by default as requested.
    const defaultPortfolioItems = [
        {
            id: 1,
            title: "National American Miss Oklahoma State Crowning",
            category: "pageants",
            image: "assets/shawntel-portrait.jpg",
            desc: "Awarded the official state title of National American Miss Oklahoma Junior Pre-Teen! Representing leadership, positive role modeling, and community service on a statewide stage.",
            active: false
        },
        {
            id: 2,
            title: "Lead Stage Role in 'Annie Jr.' Musical",
            category: "acting",
            image: "assets/shawntel-portrait.jpg",
            desc: "Performed as the iconic title character Annie in the regional theatrical junior production. Blended theatrical dialogue execution, dramatic performance, and solo musical vocal numbers.",
            active: false
        },
        {
            id: 3,
            title: "National Anthem Solo Vocal Showcase",
            category: "music",
            image: "assets/shawntel-portrait.jpg",
            desc: "Selected as the guest solo artist to perform the National Anthem live at the district community opening ceremonies, projecting strong vocal pitch control and patriotic delivery.",
            active: false
        },
        {
            id: 4,
            title: "Competitive Contemporary Dance Solo",
            category: "dance",
            image: "assets/shawntel-portrait.jpg",
            desc: "Choreographed and performed a dynamic lyrical contemporary dance routine at the state talent tournament. Awarded high superior ratings for emotional styling and athletic execution.",
            active: false
        },
        {
            id: 5,
            title: "Theatrical Monologue Superior Showcase",
            category: "acting",
            image: "assets/shawntel-portrait.jpg",
            desc: "Delivered a captivating two-minute dramatic monologue at the Oklahoma Fine Arts Festival. Received perfect scores and a judges' special commendation for character depth.",
            active: false
        },
        {
            id: 6,
            title: "Original Acrylic Canvas Painting: 'Hope Rising'",
            category: "dance", // 'dance' category is mapped to the 'Dance & Art' filter tab in HTML
            image: "assets/shawntel-portrait.jpg",
            desc: "Created and displayed a vibrant original abstract landscape canvas painting at the district youth gallery, communicating themes of optimism, colors, and creative styling.",
            active: false
        }
    ];

    // --- 2. Database Core Operations ---
    const DB_KEY = 'shawntel_portfolio_items';

    // Initialize Database in LocalStorage if empty
    const initDatabase = () => {
        if (!localStorage.getItem(DB_KEY)) {
            localStorage.setItem(DB_KEY, JSON.stringify(defaultPortfolioItems));
        }
    };

    // Get all items from DB
    const getItems = () => {
        return JSON.parse(localStorage.getItem(DB_KEY)) || [];
    };

    // Save items to DB
    const saveItems = (items) => {
        localStorage.setItem(DB_KEY, JSON.stringify(items));
    };

    // Check if Administrator is Logged In
    const isAdmin = () => {
        return sessionStorage.getItem('shawntel_admin_logged_in') === 'true';
    };

    // Initialize DB on script load
    initDatabase();

    // --- 3. UI Element References ---
    const gridContainer = document.getElementById('portfolio-grid');
    const adminToolbar = document.getElementById('admin-toolbar');
    const addBtn = document.getElementById('admin-add-btn');
    const logoutBtn = document.getElementById('admin-logout-btn');
    const colorPicker = document.getElementById('admin-color-picker');
    const popupUrlInput = document.getElementById('admin-popup-url');
    const popupEnabledInput = document.getElementById('admin-popup-enabled');
    const comingSoonEnabledInput = document.getElementById('admin-coming-soon-enabled');
    
    // Modal Selectors
    const modal = document.getElementById('admin-modal');
    const modalForm = document.getElementById('modal-form');
    const modalTitle = document.getElementById('modal-title-text');
    const itemIdInput = document.getElementById('modal-item-id');
    const itemTitleInput = document.getElementById('item-title');
    const itemCategorySelect = document.getElementById('item-category');
    const itemImageInput = document.getElementById('item-image');
    const itemDescInput = document.getElementById('item-desc');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');

    let currentFilter = 'all';

    // --- 4. Render Grid Logic ---
    const renderGrid = () => {
        if (!gridContainer) return;
        
        // Clear grid contents
        gridContainer.innerHTML = '';
        
        const allItems = getItems();
        const loggedIn = isAdmin();

        // 1. Filter based on Admin session
        // Public sees ONLY active:true. Admin sees ALL.
        let filteredItems = loggedIn ? allItems : allItems.filter(item => item.active === true);

        // 2. Filter based on Category Button Selection
        if (currentFilter !== 'all') {
            filteredItems = filteredItems.filter(item => item.category === currentFilter);
        }

        // 3. Render Empty Placeholder if no items match
        if (filteredItems.length === 0) {
            if (loggedIn) {
                gridContainer.innerHTML = `
                    <div class="no-items-placeholder scroll-reveal reveal-active">
                        <i class="fa-solid fa-folder-open"></i>
                        <h3>No Portfolio Items Found</h3>
                        <p>No items match this category. Click "+ Add New Item" in the toolbar above to create one!</p>
                    </div>
                `;
            } else {
                gridContainer.innerHTML = `
                    <div class="no-items-placeholder scroll-reveal reveal-active">
                        <i class="fa-solid fa-folder-open"></i>
                        <h3>Portfolio Items Coming Soon</h3>
                        <p>Shawntel's latest works are currently being customized. Please check back shortly!</p>
                    </div>
                `;
            }
            return;
        }

        // 4. Populate Grid items
        filteredItems.forEach(item => {
            const card = document.createElement('article');
            card.className = 'portfolio-item scroll-reveal reveal-active';
            card.style.position = 'relative';

            // Category display label formatting
            let catLabel = item.category;
            if (item.category === 'dance') catLabel = 'Dance & Art';
            else if (item.category === 'acting') catLabel = 'Acting';
            else if (item.category === 'pageants') catLabel = 'Pageants';
            else if (item.category === 'music') catLabel = 'Music';

            // HTML for Card Badge (Admin Only)
            const badgeHTML = loggedIn 
                ? `<span class="card-status-badge ${item.active ? 'badge-active' : 'badge-inactive'}">${item.active ? 'Active' : 'Inactive'}</span>`
                : '';

            // HTML for Administrative Card Controls (Admin Only)
            const controlsHTML = loggedIn 
                ? `
                <div class="card-admin-controls">
                    <button class="btn-card-control btn-card-toggle" data-id="${item.id}" title="Toggle public visibility">
                        <i class="fa-solid ${item.active ? 'fa-eye-slash' : 'fa-eye'}"></i> ${item.active ? 'Hide' : 'Show'}
                    </button>
                    <button class="btn-card-control btn-card-edit" data-id="${item.id}" title="Edit details">
                        <i class="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button class="btn-card-control btn-card-delete" data-id="${item.id}" title="Delete permanently">
                        <i class="fa-solid fa-trash-can"></i> Delete
                    </button>
                </div>
                `
                : '';

            card.innerHTML = `
                ${badgeHTML}
                <div class="portfolio-media">
                    <img src="${item.image}" alt="${item.title}" onerror="this.onerror=null; this.src='https://www.shawntel.me/wp-content/uploads/2023/08/cropped-Shawntel-fav-192x192.png';">
                    <div class="portfolio-media-overlay">
                        <i class="fa-solid fa-magnifying-glass-plus"></i>
                    </div>
                </div>
                <div class="portfolio-info">
                    <span class="portfolio-category">${catLabel}</span>
                    <h3 class="portfolio-title">${item.title}</h3>
                    <p class="portfolio-desc">${item.desc}</p>
                    ${controlsHTML}
                </div>
            `;
            
            gridContainer.appendChild(card);
        });
    };

    // --- 5. Category Button Filtering ---
    // Handle category filters directly here to work dynamically with JSON-rendered cards
    const filterButtons = document.querySelectorAll('.filter-btn');
    if (filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Style Active state toggles
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Update category query and render
                currentFilter = btn.getAttribute('data-filter');
                renderGrid();
            });
        });
    }

    // --- 6. Admin Panel Setup ---
    const checkAdminState = () => {
        const loggedIn = isAdmin();
        
        if (loggedIn) {
            // Show Admin Bar & adjust header padding if needed
            if (adminToolbar) {
                adminToolbar.style.display = 'block';
                document.body.style.paddingTop = '135px'; // Increase padding to account for fixed admin bar
            }
            
            // Wire up dynamic theme accent color changer picker
            if (colorPicker) {
                const savedColor = localStorage.getItem('shawntel_accent_color') || '#279CF5';
                colorPicker.value = savedColor;
                
                colorPicker.addEventListener('input', (e) => {
                    const newColor = e.target.value;
                    localStorage.setItem('shawntel_accent_color', newColor);
                    
                    // Apply instantly to document root element
                    document.documentElement.style.setProperty('--color-accent', newColor);
                    
                    // Convert HEX values to RGB values to update custom translucent background glows
                    const hex = newColor.replace('#', '');
                    const r = parseInt(hex.substring(0, 2), 16);
                    const g = parseInt(hex.substring(2, 4), 16);
                    const b = parseInt(hex.substring(4, 6), 16);
                    if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
                        document.documentElement.style.setProperty('--color-glow', `rgba(${r}, ${g}, ${b}, 0.45)`);
                    }
                });
            }
            
            // Wire up dynamic coming soon toggle
            if (comingSoonEnabledInput) {
                const isComingSoonStr = localStorage.getItem('shawntel_coming_soon');
                const isComingSoon = isComingSoonStr === null ? true : (isComingSoonStr === 'true');
                comingSoonEnabledInput.checked = isComingSoon;
                
                comingSoonEnabledInput.addEventListener('change', (e) => {
                    localStorage.setItem('shawntel_coming_soon', e.target.checked ? 'true' : 'false');
                });
            }

            // Wire up dynamic popup toggle
            if (popupEnabledInput) {
                const isEnabled = localStorage.getItem('shawntel_popup_enabled') === 'true';
                popupEnabledInput.checked = isEnabled;
                
                popupEnabledInput.addEventListener('change', (e) => {
                    localStorage.setItem('shawntel_popup_enabled', e.target.checked ? 'true' : 'false');
                });
            }

            // Wire up dynamic popup URL setting input
            if (popupUrlInput) {
                const savedUrl = localStorage.getItem('shawntel_popup_url') || 'https://crown.shawntel.me';
                popupUrlInput.value = savedUrl;
                
                popupUrlInput.addEventListener('input', (e) => {
                    const newUrl = e.target.value.trim();
                    localStorage.setItem('shawntel_popup_url', newUrl);
                });
            }
        } else {
            if (adminToolbar) {
                adminToolbar.style.display = 'none';
                document.body.style.paddingTop = '80px';
            }
        }
        renderGrid();
    };

    // --- 7. Modals and Form Actions ---
    
    // Open Modal utility
    const openModal = (id = null) => {
        if (!modal) return;
        
        if (id) {
            // Edit Mode
            modalTitle.textContent = "Edit Portfolio Item";
            const items = getItems();
            const item = items.find(i => i.id === parseInt(id));
            
            if (item) {
                itemIdInput.value = item.id;
                itemTitleInput.value = item.title;
                itemCategorySelect.value = item.category;
                itemImageInput.value = item.image;
                itemDescInput.value = item.desc;
            }
        } else {
            // Add Mode
            modalTitle.textContent = "Add New Portfolio Item";
            itemIdInput.value = '';
            itemTitleInput.value = '';
            itemCategorySelect.value = 'acting';
            itemImageInput.value = 'assets/shawntel-portrait.jpg'; // default portrait path
            itemDescInput.value = '';
        }
        
        modal.style.display = 'flex';
    };

    // Close Modal utility
    const closeModal = () => {
        if (modal) {
            modal.style.display = 'none';
            modalForm.reset();
        }
    };

    // Form Submit Handler
    if (modalForm) {
        modalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const idVal = itemIdInput.value;
            const titleVal = itemTitleInput.value.trim();
            const categoryVal = itemCategorySelect.value;
            const imageVal = itemImageInput.value.trim();
            const descVal = itemDescInput.value.trim();
            
            let items = getItems();
            
            if (idVal) {
                // Edit Item
                items = items.map(item => {
                    if (item.id === parseInt(idVal)) {
                        return {
                            ...item,
                            title: titleVal,
                            category: categoryVal,
                            image: imageVal,
                            desc: descVal
                        };
                    }
                    return item;
                });
            } else {
                // Add New Item (active: true by default on creation)
                const newId = items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
                items.push({
                    id: newId,
                    title: titleVal,
                    category: categoryVal,
                    image: imageVal,
                    desc: descVal,
                    active: true
                });
            }
            
            saveItems(items);
            closeModal();
            renderGrid();
        });
    }

    // Modal close listeners
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Toolbar Add Button Action
    if (addBtn) {
        addBtn.addEventListener('click', () => openModal());
    }

    // --- 8. Card Controls Event Delegation ---
    if (gridContainer) {
        gridContainer.addEventListener('click', (e) => {
            const toggleBtn = e.target.closest('.btn-card-toggle');
            const editBtn = e.target.closest('.btn-card-edit');
            const deleteBtn = e.target.closest('.btn-card-delete');
            
            if (toggleBtn) {
                const id = parseInt(toggleBtn.getAttribute('data-id'));
                let items = getItems();
                items = items.map(item => {
                    if (item.id === id) {
                        return { ...item, active: !item.active };
                    }
                    return item;
                });
                saveItems(items);
                renderGrid();
            }
            
            if (editBtn) {
                const id = editBtn.getAttribute('data-id');
                openModal(id);
            }
            
            if (deleteBtn) {
                const id = parseInt(deleteBtn.getAttribute('data-id'));
                if (confirm("Are you sure you want to permanently delete this portfolio item? This action cannot be undone.")) {
                    let items = getItems();
                    items = items.filter(item => item.id !== id);
                    saveItems(items);
                    renderGrid();
                }
            }
        });
    }

    // --- 9. Admin Logout Trigger ---
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('shawntel_admin_logged_in');
            // Reload page to return to pristine public state
            window.location.reload();
        });
    }

    // --- 10. Start Check & Render Flow ---
    checkAdminState();
});
