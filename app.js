/* ==========================================================================
   URZ SPORT - APPLICATION ENGINE
   ========================================================================== */

// 1. DATA DATABASE - LOAD DYNAMICALLY (from localStorage if customized, else products.js defaults)
const _savedProducts = JSON.parse(localStorage.getItem('urz_sport_custom_products'));
let products = (_savedProducts && _savedProducts.length > 0) ? _savedProducts : (window.defaultProducts || []);

// 2. STATE MANAGEMENT
let cart = JSON.parse(localStorage.getItem('urz_sport_cart')) || [];
let activeCategory = 'all';
let searchQuery = '';
let currentSort = 'default';

// Visualizer State
let quoteShape = 'cuboid';
let quoteLength = 100;
let quoteWidth = 50;
let quoteHeight = 30;
let quoteDensity = 21;
let quoteFabric = 'pvc';
let quoteColorHex = '#ff5b5b';
let quoteColorName = 'Rojo';
let estimatedPrice = 0;

// 3. CACHED DOM ELEMENTS
const DOM = {
    // Header & Navigation
    navLinks: document.querySelectorAll('.nav-link'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    closeMenuBtn: document.getElementById('closeMenuBtn'),
    navMenu: document.getElementById('navMenu'),
    searchTriggerBtn: document.getElementById('searchTriggerBtn'),
    searchDropdown: document.getElementById('searchDropdown'),
    headerSearchInput: document.getElementById('headerSearchInput'),
    headerSearchBtn: document.getElementById('headerSearchBtn'),
    logoLink: document.getElementById('logoLink'),
    
    // Carousel
    carouselImages: document.querySelectorAll('.carousel-img'),
    carouselIndicators: document.querySelectorAll('.indicator'),
    
    // Catalog
    productGrid: document.getElementById('productGrid'),
    categoryFilters: document.getElementById('categoryFiltersContainer'),
    catalogSearchInput: document.getElementById('catalogSearchInput'),
    catalogSort: document.getElementById('catalogSort'),
    
    // Cotizador (Quote Builder)
    cotizadorForm: document.getElementById('cotizadorForm'),
    shapeOptions: document.querySelectorAll('.shape-option'),
    lengthRange: document.getElementById('lengthRange'),
    widthRange: document.getElementById('widthRange'),
    heightRange: document.getElementById('heightRange'),
    lengthVal: document.getElementById('lengthVal'),
    widthVal: document.getElementById('widthVal'),
    heightVal: document.getElementById('heightVal'),
    widthControlGroup: document.getElementById('widthControlGroup'),
    densitySelect: document.getElementById('densitySelect'),
    fabricSelect: document.getElementById('fabricSelect'),
    colorDots: document.querySelectorAll('.color-dot'),
    selectedColorHex: document.getElementById('selectedColorHex'),
    selectedColorName: document.getElementById('selectedColorName'),
    object3D: document.getElementById('object3D'),
    labelL: document.getElementById('labelL'),
    labelW: document.getElementById('labelW'),
    labelH: document.getElementById('labelH'),
    labelWidthContainer: document.getElementById('labelWidthContainer'),
    estimatedPriceText: document.getElementById('estimatedPrice'),
    summaryShape: document.getElementById('summaryShape'),
    summarySize: document.getElementById('summarySize'),
    summaryVolume: document.getElementById('summaryVolume'),
    summaryDensity: document.getElementById('summaryDensity'),
    summaryFabric: document.getElementById('summaryFabric'),
    summaryColor: document.getElementById('summaryColor'),
    addQuoteToCartBtn: document.getElementById('addQuoteToCartBtn'),
    whatsappQuoteBtn: document.getElementById('whatsappQuoteBtn'),
    
    // Cart Drawer
    cartOverlay: document.getElementById('cartOverlay'),
    cartDrawer: document.getElementById('cartDrawer'),
    cartTriggerBtn: document.getElementById('cartTriggerBtn'),
    pdfCatalogBtn: document.getElementById('pdfCatalogBtn'),
    closeCartBtn: document.getElementById('closeCartBtn'),
    cartItemsContainer: document.getElementById('cartItemsContainer'),
    cartCountBadge: document.getElementById('cartCountBadge'),
    cartSubtotalPrice: document.getElementById('cartSubtotalPrice'),
    cartDiscountPrice: document.getElementById('cartDiscountPrice'),
    cartTotalPrice: document.getElementById('cartTotalPrice'),
    cartDrawerFooter: document.getElementById('cartDrawerFooter'),
    cartStartShoppingBtn: document.getElementById('cartStartShoppingBtn'),
    
    // Modals
    productDetailModal: document.getElementById('productDetailModal'),
    closeDetailModalBtn: document.getElementById('closeDetailModalBtn'),
    detailModalBody: document.getElementById('detailModalBody'),
    
    checkoutModal: document.getElementById('checkoutModal'),
    closeCheckoutModalBtn: document.getElementById('closeCheckoutModalBtn'),
    openCheckoutModalBtn: document.getElementById('openCheckoutModalBtn'),
    checkoutForm: document.getElementById('checkoutForm'),
    shippingMethod: document.getElementById('shippingMethod'),
    shippingAddressField: document.getElementById('shippingAddressField'),
    checkoutAddress: document.getElementById('checkoutAddress'),
    checkoutItemsList: document.getElementById('checkoutItemsList'),
    checkoutSubtotalPrice: document.getElementById('checkoutSubtotalPrice'),
    checkoutDiscountPrice: document.getElementById('checkoutDiscountPrice'),
    checkoutShippingPrice: document.getElementById('checkoutShippingPrice'),
    checkoutTotalPrice: document.getElementById('checkoutTotalPrice'),
    submitOrderBtn: document.getElementById('submitOrderBtn'),
    
    thankYouModal: document.getElementById('thankYouModal'),
    thankYouCloseBtn: document.getElementById('thankYouCloseBtn'),
    thankYouWhatsappBtn: document.getElementById('thankYouWhatsappBtn'),
    
    // Newsletter & Contact
    newsletterForm: document.getElementById('newsletterForm'),
    newsletterEmail: document.getElementById('newsletterEmail'),
    newsletterSuccess: document.getElementById('newsletterSuccess'),
    contactUsForm: document.getElementById('contactUsForm'),
    
    // WhatsApp Floating
    whatsappFloatingWidget: document.getElementById('whatsappFloatingWidget'),
    whatsappBtnTrigger: document.getElementById('whatsappBtnTrigger'),
    chatPopover: document.getElementById('chatPopover')
};

// ==========================================================================
// 4. MAIN INITS & ROUTING
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    initHeroCarousel();
    renderCatalog();
    updateCart();
    initCotizador();
    setupEventListeners();
});

// Setup global DOM event listeners
function setupEventListeners() {
    // Navigation / Search toggling
    DOM.searchTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        DOM.searchDropdown.classList.toggle('show');
        if (DOM.searchDropdown.classList.contains('show')) {
            DOM.headerSearchInput.focus();
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            DOM.searchDropdown.classList.remove('show');
        }
    });

    DOM.headerSearchBtn.addEventListener('click', triggerHeaderSearch);
    DOM.headerSearchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') triggerHeaderSearch();
    });

    // Mobile Menu
    DOM.mobileMenuBtn.addEventListener('click', () => DOM.navMenu.classList.add('show'));
    DOM.closeMenuBtn.addEventListener('click', () => DOM.navMenu.classList.remove('show'));
    
    DOM.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            DOM.navMenu.classList.remove('show');
            DOM.navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Cart Drawer Toggle
    DOM.cartTriggerBtn.addEventListener('click', openCartDrawer);
    if (DOM.pdfCatalogBtn) {
        DOM.pdfCatalogBtn.addEventListener('click', () => {
            exportCatalogToPDF(products);
        });
    }
    DOM.closeCartBtn.addEventListener('click', closeCartDrawer);
    DOM.cartOverlay.addEventListener('click', closeCartDrawer);
    if(DOM.cartStartShoppingBtn) {
        DOM.cartStartShoppingBtn.addEventListener('click', closeCartDrawer);
    }

    // Category Filter Clicks
    if (DOM.categoryFilters) {
        DOM.categoryFilters.addEventListener('click', (e) => {
            const btn = e.target.closest('.filter-btn');
            if (!btn) return;
            
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.dataset.category;
            renderCatalog();
        });
    }

    // Catalog search & sort
    DOM.catalogSearchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCatalog();
    });

    DOM.catalogSort.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderCatalog();
    });

    // Detail Modal closing
    DOM.closeDetailModalBtn.addEventListener('click', () => DOM.productDetailModal.classList.remove('show'));
    DOM.productDetailModal.addEventListener('click', (e) => {
        if (e.target === DOM.productDetailModal) DOM.productDetailModal.classList.remove('show');
    });

    // Checkout Modal interactions
    DOM.openCheckoutModalBtn.addEventListener('click', openCheckoutModal);
    DOM.closeCheckoutModalBtn.addEventListener('click', () => DOM.checkoutModal.classList.remove('show'));
    DOM.checkoutModal.addEventListener('click', (e) => {
        if (e.target === DOM.checkoutModal) DOM.checkoutModal.classList.remove('show');
    });

    DOM.shippingMethod.addEventListener('change', () => {
        const val = DOM.shippingMethod.value;
        if (val === 'pickup') {
            DOM.shippingAddressField.style.display = 'none';
            DOM.checkoutAddress.required = false;
        } else {
            DOM.shippingAddressField.style.display = 'flex';
            DOM.checkoutAddress.required = true;
        }
        updateCheckoutPrices();
    });

    DOM.submitOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        submitOrder();
    });

    DOM.thankYouCloseBtn.addEventListener('click', () => {
        DOM.thankYouModal.classList.remove('show');
    });

    // WhatsApp floating widget popover toggle
    DOM.whatsappBtnTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        DOM.chatPopover.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#whatsappFloatingWidget')) {
            DOM.chatPopover.classList.remove('show');
        }
    });

    // Newsletter Submission Mockup
    DOM.newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        DOM.newsletterForm.style.display = 'none';
        DOM.newsletterSuccess.style.display = 'flex';
        DOM.newsletterEmail.value = '';
    });

    // Contact Form Mockup
    DOM.contactUsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('¡Mensaje enviado con éxito! Nos contactaremos a la brevedad.');
        DOM.contactUsForm.reset();
    });
}

// Handler for search button in header
function triggerHeaderSearch() {
    const val = DOM.headerSearchInput.value.trim();
    if (val) {
        searchQuery = val;
        DOM.catalogSearchInput.value = val;
        DOM.searchDropdown.classList.remove('show');
        document.getElementById('catalogo').scrollIntoView();
        
        // Update active nav link to 'Productos'
        DOM.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.target === 'catalogo') link.classList.add('active');
        });
        
        renderCatalog();
    }
}

// ==========================================================================
// 5. HERO CAROUSEL ROTATION
// ==========================================================================
let currentSlideIndex = 0;
let carouselTimer;

function initHeroCarousel() {
    // Click on indicators
    DOM.carouselIndicators.forEach(ind => {
        ind.addEventListener('click', () => {
            clearInterval(carouselTimer);
            showSlide(parseInt(ind.dataset.index));
            startCarouselTimer();
        });
    });

    startCarouselTimer();
}

function startCarouselTimer() {
    carouselTimer = setInterval(() => {
        let nextIndex = (currentSlideIndex + 1) % DOM.carouselImages.length;
        showSlide(nextIndex);
    }, 4000);
}

function showSlide(index) {
    DOM.carouselImages.forEach(img => img.classList.remove('active'));
    DOM.carouselIndicators.forEach(ind => ind.classList.remove('active'));

    currentSlideIndex = index;
    DOM.carouselImages[index].classList.add('active');
    DOM.carouselIndicators[index].classList.add('active');
}

// ==========================================================================
// 6. PRODUCT CATALOG RENDERING & FILTERING
// ==========================================================================
function renderCatalog() {
    let filtered = products;

    // Filter by Category
    if (activeCategory !== 'all') {
        filtered = products.filter(p => p.category === activeCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(p => 
            p.title.toLowerCase().includes(query) || 
            p.description.toLowerCase().includes(query) ||
            Object.values(p.specs).some(val => val.toLowerCase().includes(query))
        );
    }

    // Sort Products
    if (currentSort === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'discount') {
        filtered.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    }

    // Render HTML inside Grid
    if (filtered.length === 0) {
        DOM.productGrid.innerHTML = `
            <div class="empty-grid-msg" style="grid-column: 1/-1; text-align:center; padding: 60px 0; color: var(--text-muted);">
                <i class="fa-solid fa-face-frown" style="font-size:3rem; margin-bottom:16px; color: var(--text-light)"></i>
                <p style="font-size: 1.1rem;">No encontramos productos que coincidan con tu búsqueda.</p>
                <button class="btn btn-outline btn-sm" id="clearFiltersBtn" style="margin-top:16px;">Limpiar Filtros</button>
            </div>
        `;
        document.getElementById('clearFiltersBtn').addEventListener('click', clearFilters);
        return;
    }

    DOM.productGrid.innerHTML = filtered.map(prod => {
        const discountBadge = prod.discount ? `<div class="card-discount-badge">-${prod.discount}%</div>` : '';
        const oldPriceHtml = prod.oldPrice ? `<span class="product-card-old-price">$${formatNumber(prod.oldPrice)}</span>` : '';
        
        // Variants selection dropdown
        const variantsDropdown = prod.variants && prod.variants.length > 1 ? `
            <div class="card-variant-selector" style="margin-top: 6px; margin-bottom: 12px; width: 100%;">
                <select class="variant-select" onchange="updateCardVariant(event, ${prod.id})" style="width: 100%; border: 1px solid var(--border-color); padding: 8px 12px; border-radius: var(--radius-sm); font-size: 0.85rem; background-color: var(--bg-secondary);">
                    ${prod.variants.map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
                </select>
            </div>
        ` : '';

        // Default price is first variant's price
        const initialPrice = prod.variants && prod.variants.length > 0 ? prod.variants[0].price : prod.price;

        return `
            <article class="product-card" data-id="${prod.id}">
                <div class="card-tag-badge">${prod.notice}</div>
                ${discountBadge}
                <div class="product-image-box">
                    <img src="${prod.image}" alt="${prod.title}" loading="lazy">
                </div>
                <div class="product-info-box">
                    <span class="product-brand">URZ SPORT ®</span>
                    <h3 class="product-card-title">${prod.title}</h3>
                    ${variantsDropdown}
                    <div class="product-pricing-box">
                        <span class="product-card-price">$${formatNumber(initialPrice)}</span>
                        ${oldPriceHtml}
                    </div>
                </div>
                <div class="card-overlay-actions">
                    <button class="btn btn-outline btn-card-action detail-btn" onclick="openProductDetail(${prod.id})">Detalles</button>
                    <button class="btn btn-primary btn-card-action add-cart-btn" onclick="quickAddToCart(${prod.id})">
                        <i class="fa-solid fa-clipboard-list"></i> Cotizar
                    </button>
                </div>
            </article>
        `;
    }).join('');
}

function clearFilters() {
    searchQuery = '';
    activeCategory = 'all';
    currentSort = 'default';
    
    DOM.catalogSearchInput.value = '';
    DOM.catalogSort.value = 'default';
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === 'all') btn.classList.add('active');
    });
    
    renderCatalog();
}

// ==========================================================================
// 7. COTIZADOR (CUSTOM MODULE QUOTE BUILDER)
// ==========================================================================
function initCotizador() {
    // Color selector active dot listener
    DOM.colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            DOM.colorDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            
            quoteColorHex = dot.dataset.color;
            quoteColorName = dot.dataset.name;
            DOM.selectedColorHex.value = quoteColorHex;
            DOM.selectedColorName.value = quoteColorName;
            
            updateQuoteVisualization();
        });
    });

    // Slider range changes
    const sliders = [DOM.lengthRange, DOM.widthRange, DOM.heightRange];
    sliders.forEach(slider => {
        slider.addEventListener('input', () => {
            quoteLength = parseInt(DOM.lengthRange.value);
            quoteWidth = parseInt(DOM.widthRange.value);
            quoteHeight = parseInt(DOM.heightRange.value);
            
            DOM.lengthVal.innerText = `${quoteLength} cm`;
            DOM.widthVal.innerText = `${quoteWidth} cm`;
            DOM.heightVal.innerText = `${quoteHeight} cm`;
            
            updateQuoteVisualization();
        });
    });

    // Material selectors changes
    DOM.densitySelect.addEventListener('change', updateQuoteVisualization);
    DOM.fabricSelect.addEventListener('change', updateQuoteVisualization);

    // Shape toggles
    DOM.shapeOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            DOM.shapeOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            
            const radio = opt.querySelector('input');
            radio.checked = true;
            quoteShape = radio.value;
            
            // Adjust slider controls display according to shape
            if (quoteShape === 'cylinder') {
                DOM.widthControlGroup.style.display = 'none';
                DOM.labelWidthContainer.style.display = 'none';
                // Adjust label from height to diameter/height
                DOM.heightRange.previousElementSibling.firstElementChild.innerText = 'Diámetro / Alto (H)';
            } else {
                DOM.widthControlGroup.style.display = 'block';
                DOM.labelWidthContainer.style.display = 'block';
                DOM.heightRange.previousElementSibling.firstElementChild.innerText = 'Alto (H)';
            }
            
            updateQuoteVisualization();
        });
    });

    // Button actions
    DOM.addQuoteToCartBtn.addEventListener('click', addQuoteToCart);
    DOM.whatsappQuoteBtn.addEventListener('click', sendQuoteToWhatsApp);

    // Initial updates
    updateQuoteVisualization();
}

// Update calculated price and 3D visual styles
function updateQuoteVisualization() {
    // 1. Calculate price estimation based on physical parameters
    let volumeLiters = 0;
    const densityFactor = parseFloat(DOM.densitySelect.options[DOM.densitySelect.selectedIndex].dataset.factor);
    const fabricFactor = parseFloat(DOM.fabricSelect.options[DOM.fabricSelect.selectedIndex].dataset.factor);

    if (quoteShape === 'cuboid') {
        volumeLiters = (quoteLength * quoteWidth * quoteHeight) / 1000;
        DOM.summaryShape.innerText = 'Cubo / Bloque rectangular';
        DOM.summarySize.innerText = `${quoteLength} x ${quoteWidth} x ${quoteHeight} cm`;
    } else if (quoteShape === 'wedge') {
        // Wedge volume = 1/2 of cuboid volume
        volumeLiters = ((quoteLength * quoteWidth * quoteHeight) / 1000) * 0.5;
        DOM.summaryShape.innerText = 'Rampa / Cuña triangular';
        DOM.summarySize.innerText = `${quoteLength} x ${quoteWidth} x ${quoteHeight} cm`;
    } else if (quoteShape === 'cylinder') {
        // Cylinder volume = PI * r^2 * length
        // We map radius/diameter to height slider, and length to length slider
        const radius = quoteHeight / 2;
        volumeLiters = (Math.PI * Math.pow(radius, 2) * quoteLength) / 1000;
        DOM.summaryShape.innerText = 'Cilindro / Rodillo';
        DOM.summarySize.innerText = `Largo: ${quoteLength} cm, Diámetro: ${quoteHeight} cm`;
    }

    // Round Volume
    DOM.summaryVolume.innerText = `${volumeLiters.toFixed(1)} Litros`;

    // Pricing formula: base volume price + base manufacturing labor
    // $280 CLP per Liter base cost
    const baseValue = volumeLiters * 280;
    const rawCost = (baseValue * densityFactor * fabricFactor) + 12000;
    
    // Safety clamp between 15k and 280k
    estimatedPrice = Math.max(15000, Math.min(280000, Math.round(rawCost / 500) * 500));
    
    DOM.estimatedPriceText.innerText = formatNumber(estimatedPrice);

    // Update specs details list
    DOM.summaryDensity.innerText = DOM.densitySelect.options[DOM.densitySelect.selectedIndex].text.split(' - ')[0];
    DOM.summaryFabric.innerText = DOM.fabricSelect.options[DOM.fabricSelect.selectedIndex].text.split(' (')[0];
    DOM.summaryColor.innerText = quoteColorName;

    // 2. Update 3D CSS rendering viewport
    // Calculate proportional pixels for 3D box (max bounds: 140px)
    const scaleFactor = 1.1; // mapping cm to px
    const pxL = quoteLength * scaleFactor;
    const pxW = quoteWidth * scaleFactor;
    const pxH = quoteHeight * scaleFactor;

    // Apply values to CSS custom properties inside visualizer
    DOM.object3D.style.setProperty('--cube-l', `${pxL}px`);
    DOM.object3D.style.setProperty('--cube-w', `${pxW}px`);
    DOM.object3D.style.setProperty('--cube-h', `${pxH}px`);
    DOM.object3D.style.setProperty('--cube-color', quoteColorHex);

    // Apply classes for shapes
    DOM.object3D.className = 'object-3d';
    DOM.object3D.classList.add(quoteShape);

    // Update dimensions text labels on 3D room overlay
    DOM.labelL.innerText = quoteLength;
    DOM.labelW.innerText = quoteWidth;
    DOM.labelH.innerText = quoteHeight;
}

// Add quoted item to cart
function addQuoteToCart() {
    const customQuoteProduct = {
        cartItemId: `quote-${Date.now()}`,
        id: `custom-quote`,
        isCustom: true,
        title: `Módulo a Medida (${DOM.summaryShape.innerText})`,
        price: estimatedPrice,
        image: 'assets/modulo_espuma_3p.png', // Default icon representant
        specs: {
            "Forma": DOM.summaryShape.innerText,
            "Medidas": DOM.summarySize.innerText,
            "Espuma": DOM.summaryDensity.innerText,
            "Funda": DOM.summaryFabric.innerText,
            "Color": DOM.summaryColor.innerText
        },
        quantity: 1
    };

    cart.push(customQuoteProduct);
    saveCartAndSync();
    openCartDrawer();
}

// Redirect client to WhatsApp with structured quote copy
function sendQuoteToWhatsApp() {
    const message = `Hola URZ Sport, me gustaría cotizar un módulo de espuma a medida:\n\n` +
        `• *Forma:* ${DOM.summaryShape.innerText}\n` +
        `• *Medidas:* ${DOM.summarySize.innerText}\n` +
        `• *Volumen:* ${DOM.summaryVolume.innerText}\n` +
        `• *Espuma:* ${DOM.summaryDensity.innerText}\n` +
        `• *Funda:* ${DOM.summaryFabric.innerText}\n` +
        `• *Color:* ${DOM.summaryColor.innerText}\n` +
        `• *Presupuesto Estimado:* $${formatNumber(estimatedPrice)} CLP\n\n` +
        `¿Tienen factibilidad técnica de despacho para este diseño? Gracias.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?phone=56999893767&text=${encoded}`, '_blank');
}

// ==========================================================================
// 8. SHOPPING CART SYSTEM
// ==========================================================================
function openCartDrawer() {
    DOM.cartDrawer.classList.add('show');
    DOM.cartOverlay.classList.add('show');
    renderCart();
}

function closeCartDrawer() {
    DOM.cartDrawer.classList.remove('show');
    DOM.cartOverlay.classList.remove('show');
}

// Adds pre-defined catalog products
function quickAddToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    let selectedVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null;
    
    // Try to find if a dropdown value is active in the corresponding card DOM
    const card = document.querySelector(`.product-card[data-id="${productId}"]`);
    if (card) {
        const selectEl = card.querySelector('.variant-select');
        if (selectEl) {
            const variantId = selectEl.value;
            const v = product.variants.find(varItem => varItem.id === variantId);
            if (v) selectedVariant = v;
        }
    }

    addVariantToCart(product, selectedVariant);
}

function addVariantToCart(product, variant) {
    const variantId = variant ? variant.id : 'default';
    const cartItemId = `prod-${product.id}-${variantId}`;
    
    // Check if product already exists in cart with same variant
    const existingIndex = cart.findIndex(item => item.cartItemId === cartItemId);
    
    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        const itemPrice = variant ? variant.price : product.price;
        const itemSpecs = variant ? { "Opción": variant.name } : { "Medidas": product.specs["Dimensiones"] || "Estándar" };

        cart.push({
            cartItemId: cartItemId,
            id: product.id,
            variantId: variantId,
            isCustom: false,
            title: product.title,
            price: itemPrice,
            image: product.image,
            category: product.category,
            specs: itemSpecs,
            quantity: 1
        });
    }

    saveCartAndSync();
    openCartDrawer();
}

// Handle cart actions
function updateQty(cartItemId, amount) {
    const item = cart.find(item => item.cartItemId === cartItemId);
    if (!item) return;

    item.quantity += amount;
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.cartItemId !== cartItemId);
    }
    
    saveCartAndSync();
    renderCart();
}

function removeCartItem(cartItemId) {
    cart = cart.filter(item => item.cartItemId !== cartItemId);
    saveCartAndSync();
    renderCart();
}

function saveCartAndSync() {
    localStorage.setItem('urz_sport_cart', JSON.stringify(cart));
    updateCart();
}

// Update checkout subtotal and cart bubble counts
function updateCart() {
    // Calculate total quantity
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    DOM.cartCountBadge.innerText = totalQty;
    
    if (totalQty === 0) {
        DOM.cartCountBadge.style.display = 'none';
    } else {
        DOM.cartCountBadge.style.display = 'flex';
    }
}

// Render products list inside Drawer
function renderCart() {
    if (cart.length === 0) {
        DOM.cartItemsContainer.innerHTML = `
            <div class="empty-cart-view">
                <i class="fa-solid fa-clipboard-list"></i>
                <p>Tu lista de cotización está vacía</p>
                <button class="btn btn-outline" onclick="closeCartDrawer()">Ver Catálogo</button>
            </div>
        `;
        DOM.cartDrawerFooter.style.display = 'none';
        return;
    }

    DOM.cartDrawerFooter.style.display = 'block';

    DOM.cartItemsContainer.innerHTML = cart.map(item => {
        // Spec tags display
        const specsText = Object.entries(item.specs)
            .map(([key, val]) => `${key}: ${val}`)
            .join(' | ');

        return `
            <div class="cart-item">
                <button class="remove-cart-item-btn" onclick="removeCartItem('${item.cartItemId}')" aria-label="Eliminar item">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
                <div class="cart-item-img-box">
                    <img src="${item.image}" alt="${item.title}">
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.title}</h4>
                    <span class="cart-item-specs">${specsText}</span>
                    <div class="cart-item-bottom">
                        <span class="cart-item-price">$${formatNumber(item.price * item.quantity)}</span>
                        <div class="quantity-selector">
                            <button class="qty-btn" onclick="updateQty('${item.cartItemId}', -1)">-</button>
                            <span class="qty-val">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQty('${item.cartItemId}', 1)">+</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    calculateCartPrices();
}

// Process math logic in CLP
function calculateCartPrices() {
    let subtotal = 0;
    let discount = 0;

    cart.forEach(item => {
        const itemCost = item.price * item.quantity;
        subtotal += itemCost;

        // Apply simulated 20% discount on Psicomotricidad products (excluding Custom quotes)
        if (item.category === 'psicomotricidad' && !item.isCustom) {
            // Price listed is already discounted in catalog.
            // Let's showcase the discount saving dynamically.
            // (e.g. Catalog Price is $80k, original is $100k -> saving is $20k per item)
            const prodRef = products.find(p => p.id === item.id);
            if (prodRef && prodRef.oldPrice) {
                discount += (prodRef.oldPrice - prodRef.price) * item.quantity;
                subtotal += (prodRef.oldPrice - prodRef.price) * item.quantity; // adjust subtotal to show pre-discount
            }
        }
    });

    const total = subtotal - discount;

    DOM.cartSubtotalPrice.innerText = `$${formatNumber(subtotal)}`;
    DOM.cartDiscountPrice.innerText = `-$${formatNumber(discount)}`;
    DOM.cartTotalPrice.innerText = `$${formatNumber(total)}`;
}

// ==========================================================================
// 9. DETAILS POPUP MODAL
// ==========================================================================
function openProductDetail(productId) {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    const oldPriceHtml = prod.oldPrice ? `<span class="product-card-old-price" style="font-size:1.1rem">$${formatNumber(prod.oldPrice)}</span>` : '';
    const specsHtml = Object.entries(prod.specs)
        .map(([key, val]) => `
            <div class="spec-mini-item">
                <strong>${key}</strong>
                <span>${val}</span>
            </div>
        `).join('');

    const benefitsHtml = prod.benefits
        .map(b => `<li><i class="fa-solid fa-circle-check" style="color: var(--color-teal); margin-right: 8px;"></i> ${b}</li>`)
        .join('');

    // Variants dropdown in modal
    const variantSelectHtml = prod.variants && prod.variants.length > 1 ? `
        <div class="form-field" style="margin-bottom: 20px;">
            <label for="modalVariantSelect" style="font-size: 0.85rem; font-weight: 600; margin-bottom: 6px; display: block;">Seleccionar Medida / Densidad:</label>
            <select id="modalVariantSelect" onchange="updateModalVariantPrice(event, ${prod.id})" style="width: 100%; border: 1px solid var(--border-color); padding: 10px 14px; border-radius: var(--radius-sm); background-color: var(--bg-primary);">
                ${prod.variants.map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
            </select>
        </div>
    ` : '';

    const initialPrice = prod.variants && prod.variants.length > 0 ? prod.variants[0].price : prod.price;

    DOM.detailModalBody.innerHTML = `
        <div class="modal-img-container">
            <img src="${prod.image}" alt="${prod.title}">
        </div>
        <div class="modal-info-panel">
            <span class="product-brand">URZ SPORT ®</span>
            <h2>${prod.title}</h2>
            <div class="product-pricing-box" style="margin-top: 10px; margin-bottom: 20px;">
                <span class="product-card-price" style="font-size:1.8rem">$${formatNumber(initialPrice)}</span>
                ${oldPriceHtml}
            </div>
            
            ${variantSelectHtml}
            
            <p class="modal-description">${prod.description}</p>
            
            <h4 style="font-size: 0.95rem; margin-bottom: 12px;">Especificaciones Técnicas</h4>
            <div class="spec-grid-mini">
                ${specsHtml}
            </div>

            <h4 style="font-size: 0.95rem; margin-bottom: 12px;">Beneficios clave</h4>
            <ul style="list-style: none; font-size: 0.9rem; color: var(--text-muted); margin-bottom: 30px; display:flex; flex-direction:column; gap:8px;">
                ${benefitsHtml}
            </ul>

            <button class="btn btn-primary btn-block" onclick="addFromModal(${prod.id})">
                <i class="fa-solid fa-clipboard-list"></i> Añadir a Cotización
            </button>
        </div>
    `;

    DOM.productDetailModal.classList.add('show');
}

function addFromModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    let selectedVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null;
    const selectEl = document.getElementById('modalVariantSelect');
    if (selectEl) {
        const variantId = selectEl.value;
        const v = product.variants.find(varItem => varItem.id === variantId);
        if (v) selectedVariant = v;
    }

    addVariantToCart(product, selectedVariant);
    DOM.productDetailModal.classList.remove('show');
}

// Global helper functions for variants selection
function updateCardVariant(event, productId) {
    const variantId = event.target.value;
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return;
    
    // Find card pricing element and update text
    const card = document.querySelector(`.product-card[data-id="${productId}"]`);
    if (card) {
        const priceEl = card.querySelector('.product-card-price');
        if (priceEl) priceEl.innerText = `$${formatNumber(variant.price)}`;
    }
}

function updateModalVariantPrice(event, productId) {
    const variantId = event.target.value;
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return;
    
    const priceEl = document.querySelector('#detailModalBody .product-card-price');
    if (priceEl) priceEl.innerText = `$${formatNumber(variant.price)}`;
}

// Bind to window to guarantee inline event listener execution
window.updateCardVariant = updateCardVariant;
window.updateModalVariantPrice = updateModalVariantPrice;
window.openProductDetail = openProductDetail;
window.quickAddToCart = quickAddToCart;
window.addFromModal = addFromModal;

// ==========================================================================
// 10. CHECKOUT MODAL AND SIMULATION
// ==========================================================================
function openCheckoutModal() {
    closeCartDrawer();
    DOM.checkoutModal.classList.add('show');
    
    // Render list of checkout items
    DOM.checkoutItemsList.innerHTML = cart.map(item => {
        return `
            <div class="checkout-item-mini">
                <div>
                    <span class="mini-item-name">${item.title}</span>
                    <span class="mini-item-qty">x${item.quantity}</span>
                </div>
                <span class="mini-item-price">$${formatNumber(item.price * item.quantity)}</span>
            </div>
        `;
    }).join('');

    updateCheckoutPrices();
}

function updateCheckoutPrices() {
    let subtotal = 0;
    let discount = 0;

    cart.forEach(item => {
        if (item.category === 'psicomotricidad' && !item.isCustom) {
            const prodRef = products.find(p => p.id === item.id);
            if (prodRef && prodRef.oldPrice) {
                discount += (prodRef.oldPrice - prodRef.price) * item.quantity;
                subtotal += prodRef.oldPrice * item.quantity;
            } else {
                subtotal += item.price * item.quantity;
            }
        } else {
            subtotal += item.price * item.quantity;
        }
    });

    const shippingSelect = DOM.shippingMethod;
    const shippingCost = parseInt(shippingSelect.options[shippingSelect.selectedIndex].dataset.cost);
    const finalTotal = (subtotal - discount) + shippingCost;

    DOM.checkoutSubtotalPrice.innerText = `$${formatNumber(subtotal)}`;
    DOM.checkoutDiscountPrice.innerText = `-$${formatNumber(discount)}`;
    DOM.checkoutShippingPrice.innerText = `$${formatNumber(shippingCost)}`;
    DOM.checkoutTotalPrice.innerText = `$${formatNumber(finalTotal)}`;
}

// Handle Order placement
function submitOrder() {
    const form = DOM.checkoutForm;
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const name = document.getElementById('checkoutName').value.trim();
    const phone = document.getElementById('checkoutPhone').value.trim();
    const email = document.getElementById('checkoutEmail').value.trim();
    const shippingType = DOM.shippingMethod.options[DOM.shippingMethod.selectedIndex].text;
    const address = DOM.shippingMethod.value !== 'pickup' ? DOM.checkoutAddress.value.trim() : 'Retiro en taller';
    const notes = document.getElementById('checkoutNotes').value.trim();
    
    // Formatting prices
    const subtotalText = DOM.checkoutSubtotalPrice.innerText;
    const discountText = DOM.checkoutDiscountPrice.innerText;
    const shippingText = DOM.checkoutShippingPrice.innerText;
    const totalText = DOM.checkoutTotalPrice.innerText;

    // 1. Build WhatsApp Text
    let message = `📋 *SOLICITUD DE COTIZACIÓN - URZ SPORT* 📋\n`;
    message += `--------------------------------------------\n`;
    message += `*Cliente:* ${name}\n`;
    message += `*WhatsApp:* ${phone}\n`;
    message += `*Email:* ${email}\n`;
    message += `*Ubicación:* ${address}\n`;
    message += `*Entrega:* ${shippingType}\n`;
    message += `--------------------------------------------\n\n`;
    message += `*Detalle de Productos:*\n`;

    cart.forEach((item, index) => {
        message += `${index + 1}. ${item.title} (x${item.quantity}) - $${formatNumber(item.price * item.quantity)}\n`;
        // Specs listing
        Object.entries(item.specs).forEach(([key, val]) => {
            message += `   - ${key}: ${val}\n`;
        });
        message += `\n`;
    });

    message += `--------------------------------------------\n`;
    message += `*Subtotal:* ${subtotalText}\n`;
    message += `*Descuento:* ${discountText}\n`;
    message += `*Despacho:* ${shippingText}\n`;
    message += `*TOTAL ESTIMADO:* ${totalText}\n`;
    message += `--------------------------------------------\n`;
    if (notes) {
        message += `*Notas:* ${notes}\n`;
        message += `--------------------------------------------\n`;
    }
    message += `_Enviando copia de pedido para coordinar pago por transferencia bancaria._`;

    const encoded = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=56999893767&text=${encoded}`;

    // Update Thank you button links
    DOM.thankYouWhatsappBtn.href = whatsappUrl;

    // Reset application state
    cart = [];
    saveCartAndSync();
    form.reset();

    // Close checkout and trigger thank you modal popup
    DOM.checkoutModal.classList.remove('show');
    DOM.thankYouModal.classList.add('show');
    
    // Automatically trigger redirect in new tab
    window.open(whatsappUrl, '_blank');
}

// Helper: formats raw integers into readable currency dot layout
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
