// URZ SPORT - PDF CATALOG GENERATOR v2 (Dynamic Alternating Layout)

function exportCatalogToPDF(productsList) {
    if (!productsList || productsList.length === 0) {
        alert("No hay productos disponibles para generar el catálogo.");
        return;
    }

    const html = buildCatalogHTML(productsList);
    const printWin = window.open('', '_blank', 'width=920,height=700');
    if (!printWin) {
        alert("El navegador bloqueó la ventana emergente. Por favor permite ventanas emergentes para este sitio.");
        return;
    }

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();

    printWin.onload = function () {
        setTimeout(() => {
            printWin.focus();
            printWin.print();
        }, 900);
    };
}

// ─── CATEGORY COLOR MAP ──────────────────────────────────────────────────────

const CATEGORY_COLORS = {
    colchonetas:    { bg: '#fff3e0', text: '#e65100', accent: '#ff9800' },
    psicomotricidad:{ bg: '#e8f5e9', text: '#2e7d32', accent: '#43a047' },
    terapeutico:    { bg: '#e3f2fd', text: '#1565c0', accent: '#1e88e5' },
    madera:         { bg: '#fce4ec', text: '#c62828', accent: '#e53935' },
    default:        { bg: '#f3e5f5', text: '#6a1b9a', accent: '#8e24aa' }
};

function categoryColor(cat) {
    return CATEGORY_COLORS[cat] || CATEGORY_COLORS.default;
}

// ─── FULL HTML BUILDER ───────────────────────────────────────────────────────

function buildCatalogHTML(productsList) {
    const pages = buildProductPages(productsList);

    return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Catálogo URZ Sport 2026</title>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>

/* ═══════════════════════════════════════
   RESET & BASE
═══════════════════════════════════════ */
*, *::before, *::after { box-sizing: border-box; margin:0; padding:0; }

body {
    font-family: 'Outfit', sans-serif;
    background: #fff;
    color: #1a1a1a;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
}

@page { size: Letter portrait; margin: 0; }

/* ═══════════════════════════════════════
   PAGE SHELL
═══════════════════════════════════════ */
.page {
    width: 8.5in;
    min-height: 11in;
    max-height: 11in;
    padding: 0.38in 0.48in 0.35in;
    display: flex;
    flex-direction: column;
    background: #fff;
    page-break-after: always;
    overflow: hidden;
    position: relative;
}

/* ═══════════════════════════════════════
   COVER
═══════════════════════════════════════ */
.cover {
    background: linear-gradient(145deg, #1a1a1a 0%, #2d2d2d 100%);
    color: #fff;
    padding: 0;
    overflow: hidden;
    position: relative;
}

.cover-bg-circle {
    position: absolute;
    width: 520px; height: 520px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(211,17,17,0.25) 0%, transparent 70%);
    top: -120px; right: -120px;
}

.cover-bg-circle2 {
    position: absolute;
    width: 300px; height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(211,17,17,0.12) 0%, transparent 70%);
    bottom: 80px; left: -80px;
}

.cover-inner {
    position: relative;
    z-index: 2;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 0.55in 0.6in;
}

.cover-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.cover-top img { height: 48px; }

.cover-year {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 3px;
    color: #d31111;
    text-transform: uppercase;
    border: 1px solid #d31111;
    padding: 5px 12px;
    border-radius: 20px;
}

.cover-divider {
    width: 60px;
    height: 3px;
    background: #d31111;
    border-radius: 2px;
    margin: 0.45in 0 0.22in;
}

.cover-headline h1 {
    font-size: 3rem;
    font-weight: 900;
    line-height: 1.1;
    letter-spacing: -1.5px;
}

.cover-headline h1 em {
    font-style: normal;
    color: #d31111;
}

.cover-headline p {
    margin-top: 18px;
    font-size: 0.92rem;
    color: #aaa;
    line-height: 1.6;
    max-width: 440px;
}

.cover-stats {
    display: flex;
    gap: 30px;
    margin-top: 0.45in;
}

.stat-box {
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 10px;
    padding: 16px 22px;
    flex: 1;
}

.stat-box .num {
    font-size: 1.9rem;
    font-weight: 800;
    color: #d31111;
    line-height: 1;
}

.stat-box .label {
    font-size: 0.65rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #888;
    margin-top: 4px;
}

.cover-contact {
    margin-top: 0.5in;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    padding: 20px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.contact-item label {
    display: block;
    font-size: 0.6rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #777;
    font-weight: 700;
    margin-bottom: 4px;
}

.contact-item strong { font-size: 0.95rem; color: #fff; }
.contact-item.right { text-align: right; }
.contact-item.right strong { color: #d31111; }

.cover-footer-bar {
    margin-top: auto;
    padding-top: 18px;
    border-top: 1px solid rgba(255,255,255,0.1);
    display: flex;
    justify-content: space-between;
    font-size: 0.65rem;
    color: #666;
}

/* ═══════════════════════════════════════
   PAGE HEADER
═══════════════════════════════════════ */
.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 10px;
    margin-bottom: 12px;
    border-bottom: 3px solid #d31111;
}

.page-header img { height: 24px; }

.page-header span {
    font-size: 0.65rem;
    font-weight: 700;
    color: #999;
    text-transform: uppercase;
    letter-spacing: 1.5px;
}

/* ═══════════════════════════════════════
   PRODUCTS GRID
═══════════════════════════════════════ */
.products-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

/* ═══════════════════════════════════════
   PRODUCT CARD
═══════════════════════════════════════ */
.product-card {
    display: flex;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #ebebeb;
    flex: 1;
    min-height: 0;
}

/* Alternating: odd = image-left | even = image-right */
.product-card.img-right { flex-direction: row-reverse; }

/* Accent bar */
.product-card .accent-bar {
    width: 5px;
    flex-shrink: 0;
    background: var(--accent);
}

.product-card.img-right .accent-bar { order: 3; }

/* Image column */
.card-image-col {
    width: 170px;
    flex-shrink: 0;
    position: relative;
    overflow: hidden;
    background: var(--cat-bg);
}

.card-image-col img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

/* Category ribbon */
.cat-ribbon {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: var(--accent);
    color: #fff;
    font-size: 0.55rem;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    text-align: center;
    padding: 4px;
}

/* Details column */
.card-details {
    flex: 1;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
}

.card-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
}

.card-title {
    font-size: 0.9rem;
    font-weight: 800;
    color: #1a1a1a;
    line-height: 1.2;
}

.card-badge {
    background: var(--cat-bg);
    color: var(--cat-text);
    font-size: 0.55rem;
    font-weight: 800;
    padding: 3px 8px;
    border-radius: 20px;
    white-space: nowrap;
    text-transform: uppercase;
    flex-shrink: 0;
    border: 1px solid var(--accent);
    margin-top: 1px;
}

.card-desc {
    font-size: 0.68rem;
    color: #666;
    line-height: 1.4;
    flex-shrink: 0;
}

/* Price table */
.variants-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: auto;
}

.variants-table thead tr {
    background: #f8f8f8;
}

.variants-table th {
    font-size: 0.58rem;
    font-weight: 700;
    color: #999;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 4px 7px;
    text-align: left;
}

.variants-table td {
    font-size: 0.66rem;
    padding: 3px 7px;
    color: #444;
    border-bottom: 1px solid #f4f4f4;
}

.variants-table td.price {
    color: #d31111;
    font-weight: 800;
    text-align: right;
    white-space: nowrap;
}

.more-note {
    font-size: 0.58rem;
    color: #bbb;
    font-style: italic;
    margin-top: 3px;
}

/* ═══════════════════════════════════════
   PAGE FOOTER
═══════════════════════════════════════ */
.page-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #ebebeb;
    padding-top: 7px;
    margin-top: 10px;
    font-size: 0.6rem;
    color: #bbb;
}

.page-footer .dot {
    width: 6px; height: 6px;
    background: #d31111;
    border-radius: 50%;
    display: inline-block;
    margin: 0 6px;
    vertical-align: middle;
}

@media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page { page-break-after: always; }
}
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="page cover">
    <div class="cover-bg-circle"></div>
    <div class="cover-bg-circle2"></div>
    <div class="cover-inner">
        <div class="cover-top">
            <img src="assets/urz_logo.png" alt="URZ Sport" onerror="this.style.display='none'">
            <span class="cover-year">Catálogo 2026</span>
        </div>

        <div class="cover-divider"></div>

        <div class="cover-headline">
            <h1>Material Didáctico<br>&amp; <em>Psicomotricidad</em><br>Infantil</h1>
            <p>Fabricamos colchonetas deportivas, piscinas de pelotas, módulos de psicomotricidad y equipamiento de estimulación temprana de alta resistencia para toda Chile.</p>
        </div>

        <div class="cover-stats">
            <div class="stat-box">
                <div class="num">${productsList.length}</div>
                <div class="label">Líneas de Producto</div>
            </div>
            <div class="stat-box">
                <div class="num">4+</div>
                <div class="label">Categorías</div>
            </div>
            <div class="stat-box">
                <div class="num">100%</div>
                <div class="label">Fabricación Nacional</div>
            </div>
        </div>

        <div class="cover-contact">
            <div class="contact-item">
                <label>Contacto Comercial</label>
                <strong>urzsport@gmail.com</strong>
            </div>
            <div class="contact-item right">
                <label>WhatsApp — Cotizaciones</label>
                <strong>+56 9 6171 7850</strong>
            </div>
        </div>

        <div class="cover-footer-bar">
            <span>URZ Sport Chile — Todos los derechos reservados</span>
            <span>Precios referenciales en pesos chilenos (CLP), sin IVA</span>
        </div>
    </div>
</div>

<!-- PRODUCT PAGES -->
${pages}

</body>
</html>`;
}

// ─── PRODUCT PAGES ────────────────────────────────────────────────────────────

function buildProductPages(productsList) {
    const perPage = 4;
    const totalPages = Math.ceil(productsList.length / perPage);
    let html = '';
    let globalIndex = 0;

    for (let p = 0; p < totalPages; p++) {
        const slice = productsList.slice(p * perPage, p * perPage + perPage);
        const cards = slice.map((prod, i) => buildCard(prod, globalIndex++)).join('');

        html += `
<div class="page">
    <div class="page-header">
        <img src="assets/urz_logo.png" alt="URZ Sport" onerror="this.style.display='none'">
        <span>Catálogo de Productos &nbsp;·&nbsp; Página ${p + 1} de ${totalPages}</span>
    </div>

    <div class="products-wrapper">
        ${cards}
    </div>

    <div class="page-footer">
        <span>URZ Sport — Equipamiento Deportivo Infantil</span>
        <span class="dot"></span>
        <span>Solicita tu cotización vía WhatsApp: +56 9 6171 7850</span>
    </div>
</div>`;
    }

    return html;
}

// ─── SINGLE CARD ──────────────────────────────────────────────────────────────

function buildCard(prod, globalIndex) {
    const isRight = globalIndex % 2 === 1;           // alternating image position
    const colors  = categoryColor(prod.category);

    const maxVariants = 3;
    const variants = prod.variants || [];
    const shown    = variants.slice(0, maxVariants);
    const extra    = variants.length - maxVariants;

    const rows = shown.map(v => `
        <tr>
            <td>${escHtml(v.name)}</td>
            <td class="price">$${fmtNum(v.price)}</td>
        </tr>`).join('');

    const moreNote = extra > 0
        ? `<p class="more-note">+ ${extra} variante(s) más disponibles en urzsport.cl</p>`
        : '';

    const desc = trim(prod.description || '', 160);
    const catLabel = (prod.category || '').toUpperCase();

    return `
<div class="product-card ${isRight ? 'img-right' : ''}"
     style="--accent:${colors.accent}; --cat-bg:${colors.bg}; --cat-text:${colors.text};">

    <div class="accent-bar"></div>

    <div class="card-image-col">
        <img src="${escHtml(prod.image || '')}"
             alt="${escHtml(prod.title)}"
             onerror="this.src='https://placehold.co/170x200/f0f0f0/999?text=URZ'">
        <div class="cat-ribbon">${catLabel}</div>
    </div>

    <div class="card-details">
        <div class="card-title-row">
            <span class="card-title">${escHtml(prod.title)}</span>
            ${prod.notice ? `<span class="card-badge">${escHtml(prod.notice)}</span>` : ''}
        </div>

        <p class="card-desc">${escHtml(desc)}</p>

        <table class="variants-table">
            <thead>
                <tr>
                    <th>Medida / Densidad</th>
                    <th style="text-align:right">Precio Ref. CLP</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
        ${moreNote}
    </div>
</div>`;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function categoryColor(cat) {
    const MAP = {
        colchonetas:     { bg:'#fff3e0', text:'#e65100', accent:'#ff9800' },
        psicomotricidad: { bg:'#e8f5e9', text:'#2e7d32', accent:'#43a047' },
        terapeutico:     { bg:'#e3f2fd', text:'#1565c0', accent:'#1e88e5' },
        madera:          { bg:'#fce4ec', text:'#c62828', accent:'#e53935' },
    };
    return MAP[cat] || { bg:'#f3e5f5', text:'#6a1b9a', accent:'#8e24aa' };
}

function fmtNum(n) {
    return (n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function escHtml(s) {
    return String(s || '')
        .replace(/&/g,'&amp;').replace(/</g,'&lt;')
        .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function trim(s, max) {
    return s.length > max ? s.substring(0, max) + '…' : s;
}
