// URZ SPORT - ADMIN ENGINE
const SECRET_PASSWORD = "urzsport2026";

// DOM Elements
const DOM = {
    loginPanel: document.getElementById('loginPanel'),
    adminDashboard: document.getElementById('adminDashboard'),
    loginForm: document.getElementById('loginForm'),
    adminPassword: document.getElementById('adminPassword'),
    loginError: document.getElementById('loginError'),
    logoutBtn: document.getElementById('logoutBtn'),
    adminGreeting: document.getElementById('adminGreeting'),
    productsTableBody: document.getElementById('productsTableBody'),
    resetDbBtn: document.getElementById('resetDbBtn'),
    exportDbBtn: document.getElementById('exportDbBtn'),
    generatePdfBtn: document.getElementById('generatePdfBtn'),
    addProductBtn: document.getElementById('addProductBtn'),
    productModal: document.getElementById('productModal'),
    modalTitle: document.getElementById('modalTitle'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    productForm: document.getElementById('productForm'),
    formProductId: document.getElementById('formProductId'),
    formTitle: document.getElementById('formTitle'),
    formCategory: document.getElementById('formCategory'),
    formImage: document.getElementById('formImage'),
    formImageFile: document.getElementById('formImageFile'),
    formImagePreview: document.getElementById('formImagePreview'),
    formImageInfo: document.getElementById('formImageInfo'),
    formNotice: document.getElementById('formNotice'),
    formDescription: document.getElementById('formDescription'),
    formVariantsContainer: document.getElementById('formVariantsContainer'),
    formSpecsContainer: document.getElementById('formSpecsContainer'),
    formBenefitsContainer: document.getElementById('formBenefitsContainer'),
    cancelFormBtn: document.getElementById('cancelFormBtn'),
    saveProductBtn: document.getElementById('saveProductBtn')
};

// State
let localProducts = [];
let currentUploadedImageBase64 = "";

// Init Page
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
});

// Authentication
function initAuth() {
    // Check session login token
    if (sessionStorage.getItem('urz_admin_token') === 'true') {
        showDashboard();
    }

    DOM.loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pwd = DOM.adminPassword.value.trim();
        if (pwd === SECRET_PASSWORD) {
            sessionStorage.setItem('urz_admin_token', 'true');
            DOM.loginError.style.display = 'none';
            DOM.adminPassword.value = '';
            showDashboard();
        } else {
            DOM.loginError.style.display = 'block';
        }
    });

    DOM.logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('urz_admin_token');
        hideDashboard();
    });
}

function showDashboard() {
    DOM.loginPanel.style.display = 'none';
    DOM.adminDashboard.style.display = 'block';
    DOM.logoutBtn.style.display = 'inline-flex';
    DOM.adminGreeting.style.display = 'inline';
    
    loadDatabase();
    renderProductsTable();
    initDashboardActions();

    // Listen to image uploads and translate to Base64 dynamically
    DOM.formImageFile.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                DOM.formImagePreview.src = evt.target.result;
                DOM.formImagePreview.style.display = 'block';
                DOM.formImageInfo.innerText = `${file.name} (${formatBytes(file.size)})`;
                currentUploadedImageBase64 = evt.target.result;
                DOM.formImage.value = ''; // Clear text field to prioritize upload
            };
            reader.readAsDataURL(file);
        }
    };
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function hideDashboard() {
    DOM.loginPanel.style.display = 'block';
    DOM.adminDashboard.style.display = 'none';
    DOM.logoutBtn.style.display = 'none';
    DOM.adminGreeting.style.display = 'none';
}

// Database Loading
function loadDatabase() {
    const customData = localStorage.getItem('urz_sport_custom_products');
    if (customData) {
        localProducts = JSON.parse(customData);
    } else {
        // Fallback to globally loaded products list from products.js
        localProducts = (window.defaultProducts && window.defaultProducts.length) ? JSON.parse(JSON.stringify(window.defaultProducts)) : [];
    }
}

function saveDatabase() {
    localStorage.setItem('urz_sport_custom_products', JSON.stringify(localProducts));
}

// Render Table
function renderProductsTable() {
    DOM.productsTableBody.innerHTML = localProducts.map(prod => {
        const variantsCount = prod.variants ? prod.variants.length : 0;
        const initialPrice = prod.variants && prod.variants.length > 0 ? prod.variants[0].price : 0;
        
        return `
            <tr>
                <td>
                    <img src="${prod.image}" alt="${prod.title}" class="prod-row-img" onerror="this.src='https://placehold.co/50x50/1a1a1a/ffffff?text=URZ'">
                </td>
                <td>
                    <strong style="display:block;">${prod.title}</strong>
                    <span style="font-size:0.75rem; color:var(--text-light)">ID: ${prod.id}</span>
                </td>
                <td>
                    <span class="category-badge">${prod.category}</span>
                </td>
                <td>
                    <span style="font-weight:600;">${variantsCount} variante(s)</span>
                </td>
                <td>
                    <strong>$${formatNumber(initialPrice)}</strong>
                </td>
                <td>
                    <div class="actions-cell">
                        <button class="btn btn-outline btn-table" onclick="openEditModal(${prod.id})"><i class="fa-solid fa-edit"></i></button>
                        <button class="btn btn-danger btn-table" onclick="deleteProduct(${prod.id})"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Dashboard Buttons
function initDashboardActions() {
    // Reset Db
    DOM.resetDbBtn.onclick = () => {
        if (confirm('¿Está seguro de restablecer los productos por defecto? Se perderán todos tus cambios locales.')) {
            localStorage.removeItem('urz_sport_custom_products');
            loadDatabase();
            renderProductsTable();
            alert('Base de datos restablecida a los valores de products.js');
        }
    };

    // Add Product
    DOM.addProductBtn.onclick = () => {
        openAddModal();
    };

    // Export products.js
    DOM.exportDbBtn.onclick = () => {
        const fileContent = `// URZ SPORT - PRODUCTS DATABASE (default catalog)\nwindow.defaultProducts = ${JSON.stringify(localProducts, null, 4)};\n`;
        const blob = new Blob([fileContent], { type: 'text/javascript;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'products.js';
        link.click();
    };

    // PDF Catalog Generation
    DOM.generatePdfBtn.onclick = () => {
        exportCatalogToPDF(localProducts);
    };

    // Modal close hooks
    DOM.closeModalBtn.onclick = closeModal;
    DOM.cancelFormBtn.onclick = closeModal;
    DOM.saveProductBtn.onclick = saveProductForm;
}

// Modal management
function openAddModal() {
    DOM.modalTitle.innerText = "Agregar Nuevo Producto";
    DOM.productForm.reset();
    DOM.formProductId.value = '';
    
    currentUploadedImageBase64 = "";
    DOM.formImageFile.value = "";
    DOM.formImagePreview.src = "";
    DOM.formImagePreview.style.display = 'none';
    DOM.formImageInfo.innerText = "";
    
    DOM.formVariantsContainer.innerHTML = '';
    DOM.formSpecsContainer.innerHTML = '';
    DOM.formBenefitsContainer.innerHTML = '';
    
    // Add one default variant, spec, benefit row for easier starting
    addFormVariantRow();
    addFormSpecRow("Material Funda", "Tela PVC tradicional");
    addFormBenefitRow("Superficie lavable impermeable");
    
    DOM.productModal.style.display = 'flex';
}

function openEditModal(productId) {
    const prod = localProducts.find(p => p.id === productId);
    if (!prod) return;

    DOM.modalTitle.innerText = "Editar Producto";
    DOM.formProductId.value = prod.id;
    DOM.formTitle.value = prod.title;
    DOM.formCategory.value = prod.category;
    DOM.formImage.value = prod.image.startsWith('data:') ? '' : prod.image;
    DOM.formNotice.value = prod.notice || '';
    DOM.formDescription.value = prod.description;

    currentUploadedImageBase64 = prod.image.startsWith('data:') ? prod.image : "";
    DOM.formImageFile.value = "";
    DOM.formImagePreview.src = prod.image;
    DOM.formImagePreview.style.display = 'block';
    DOM.formImageInfo.innerText = prod.image.startsWith('data:') ? 'Imagen Cargada desde Archivo' : 'Ruta local o URL';

    // Load Variants
    DOM.formVariantsContainer.innerHTML = '';
    if (prod.variants && prod.variants.length > 0) {
        prod.variants.forEach(v => addFormVariantRow(v.name, v.price));
    } else {
        addFormVariantRow();
    }

    // Load Specs
    DOM.formSpecsContainer.innerHTML = '';
    if (prod.specs) {
        Object.entries(prod.specs).forEach(([k, v]) => addFormSpecRow(k, v));
    } else {
        addFormSpecRow();
    }

    // Load Benefits
    DOM.formBenefitsContainer.innerHTML = '';
    if (prod.benefits) {
        prod.benefits.forEach(b => addFormBenefitRow(b));
    } else {
        addFormBenefitRow();
    }

    DOM.productModal.style.display = 'flex';
}

function closeModal() {
    DOM.productModal.style.display = 'none';
}

// Dynamic Rows addition helpers
function addFormVariantRow(name = '', price = '') {
    const id = 'v_' + Math.random().toString(36).substr(2, 9);
    const row = document.createElement('div');
    row.className = 'dynamic-row';
    row.id = id;
    row.innerHTML = `
        <input type="text" class="form-control var-name" placeholder="Medida / Densidad (ej: 100x50x5 cm)" value="${name}" required style="flex:2">
        <input type="number" class="form-control var-price" placeholder="Precio (ej: 8500)" value="${price}" required style="flex:1">
        <button type="button" class="remove-dynamic-btn" onclick="removeDynamicRow('${id}')"><i class="fa-solid fa-trash"></i></button>
    `;
    DOM.formVariantsContainer.appendChild(row);
}

function addFormSpecRow(key = '', value = '') {
    const id = 's_' + Math.random().toString(36).substr(2, 9);
    const row = document.createElement('div');
    row.className = 'dynamic-row';
    row.id = id;
    row.innerHTML = `
        <input type="text" class="form-control spec-key" placeholder="Propiedad (ej: Relleno)" value="${key}" required style="flex:1">
        <input type="text" class="form-control spec-val" placeholder="Valor (ej: Espuma D-30)" value="${value}" required style="flex:2">
        <button type="button" class="remove-dynamic-btn" onclick="removeDynamicRow('${id}')"><i class="fa-solid fa-trash"></i></button>
    `;
    DOM.formSpecsContainer.appendChild(row);
}

function addFormBenefitRow(text = '') {
    const id = 'b_' + Math.random().toString(36).substr(2, 9);
    const row = document.createElement('div');
    row.className = 'dynamic-row';
    row.id = id;
    row.innerHTML = `
        <input type="text" class="form-control benefit-text" placeholder="Detalle de beneficio" value="${text}" required style="flex:1">
        <button type="button" class="remove-dynamic-btn" onclick="removeDynamicRow('${id}')"><i class="fa-solid fa-trash"></i></button>
    `;
    DOM.formBenefitsContainer.appendChild(row);
}

function removeDynamicRow(rowId) {
    const row = document.getElementById(rowId);
    if (row) row.remove();
}

// Save Form
function saveProductForm() {
    const form = DOM.productForm;
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const editId = DOM.formProductId.value;
    
    // 1. Compile Variants
    const variants = [];
    const varRows = DOM.formVariantsContainer.querySelectorAll('.dynamic-row');
    varRows.forEach((row, index) => {
        const name = row.querySelector('.var-name').value.trim();
        const price = parseInt(row.querySelector('.var-price').value.trim());
        variants.push({ id: `v${index + 1}`, name, price });
    });

    // 2. Compile Specs
    const specs = {};
    const specRows = DOM.formSpecsContainer.querySelectorAll('.dynamic-row');
    specRows.forEach(row => {
        const key = row.querySelector('.spec-key').value.trim();
        const val = row.querySelector('.spec-val').value.trim();
        if (key) specs[key] = val;
    });

    // 3. Compile Benefits
    const benefits = [];
    const benefitRows = DOM.formBenefitsContainer.querySelectorAll('.dynamic-row');
    benefitRows.forEach(row => {
        const val = row.querySelector('.benefit-text').value.trim();
        if (val) benefits.push(val);
    });

    const imageVal = currentUploadedImageBase64 || DOM.formImage.value.trim();
    if (!imageVal) {
        alert("Por favor, seleccione una imagen para subir o ingrese una ruta de imagen válida.");
        return;
    }

    const productData = {
        id: editId ? parseInt(editId) : getNextProductId(),
        title: DOM.formTitle.value.trim(),
        category: DOM.formCategory.value,
        variants: variants,
        image: imageVal,
        notice: DOM.formNotice.value.trim() || 'A Pedido',
        description: DOM.formDescription.value.trim(),
        specs: specs,
        benefits: benefits
    };

    if (editId) {
        // Edit existing
        const index = localProducts.findIndex(p => p.id === parseInt(editId));
        if (index > -1) localProducts[index] = productData;
    } else {
        // Add new
        localProducts.push(productData);
    }

    saveDatabase();
    closeModal();
    renderProductsTable();
}

function deleteProduct(productId) {
    if (confirm('¿Está seguro de eliminar este producto? Se guardará localmente hasta que exportes.')) {
        localProducts = localProducts.filter(p => p.id !== productId);
        saveDatabase();
        renderProductsTable();
    }
}

function getNextProductId() {
    if (localProducts.length === 0) return 1;
    return Math.max(...localProducts.map(p => p.id)) + 1;
}

// Helpers
function formatNumber(num) {
    if (!num) return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Expose functions globally for dynamic elements
window.openEditModal = openEditModal;
window.deleteProduct = deleteProduct;
window.addFormVariantRow = addFormVariantRow;
window.addFormSpecRow = addFormSpecRow;
window.addFormBenefitRow = addFormBenefitRow;
window.removeDynamicRow = removeDynamicRow;
