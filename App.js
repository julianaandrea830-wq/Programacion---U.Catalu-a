// --- LÓGICA DE NEGOCIO Y BASE DE DATOS LOCAL ---

// Inicializar colecciones de datos si la app se abre por primera vez
let products = JSON.parse(localStorage.getItem('julpaul_products')) || [
    { id: 1, name: 'Jeans Skinny Azul', category: 'Jeans', gender: 'Dama', cost: 25, price: 55, stock: 15, supplier: 'Distribuidora Denim' },
    { id: 2, name: 'Camisa Oxford Blanca', category: 'Camisas', gender: 'Caballero', cost: 15, price: 38, stock: 20, supplier: 'Moda Global Textil' }
];

let suppliers = JSON.parse(localStorage.getItem('julpaul_suppliers')) || [
    { id: 1, name: 'Distribuidora Denim', contact: '555-0192', email: 'ventas@denimdist.com' },
    { id: 2, name: 'Moda Global Textil', contact: '555-0481', email: 'contacto@globaltextil.com' }
];

// Cambiar de pestañas en la App
function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach(view => view.classList.remove('active'));
    document.querySelectorAll('nav button').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(`view-${viewId}`).classList.add('active');
    document.getElementById(`btn-${viewId}`).classList.add('active');

    // Cargar o refrescar los datos correspondientes al cambiar de sección
    if(viewId === 'shop') renderCatalog();
    if(viewId === 'inventory') {
        renderInventory();
        populateSupplierDropdown();
    }
    if(viewId === 'suppliers') renderSuppliers();
}

// Sincronizar arreglos de memoria con la persistencia local
function syncStorage() {
    localStorage.setItem('julpaul_products', JSON.stringify(products));
    localStorage.setItem('julpaul_suppliers', JSON.stringify(suppliers));
}

// Calcular margen y utilidad en vivo dentro del formulario
function calculateMargin() {
    const cost = parseFloat(document.getElementById('p-cost').value) || 0;
    const price = parseFloat(document.getElementById('p-price').value) || 0;
    const marginInput = document.getElementById('p-margin');

    if(price > 0) {
        const profit = price - cost;
        const marginPercent = (profit / price) * 100;
        marginInput.value = `$${profit.toFixed(2)} (${marginPercent.toFixed(0)}%)`;
    } else {
        marginInput.value = '';
    }
}

// Alimentar el desplegable de proveedores con los datos reales creados
function populateSupplierDropdown() {
    const select = document.getElementById('p-supplier');
    if (!select) return;
    
    select.innerHTML = '';
    if(suppliers.length === 0) {
        const opt = document.createElement('option');
        opt.text = "Registra primero un proveedor";
        select.appendChild(opt);
        return;
    }
    suppliers.forEach(sup => {
        const opt = document.createElement('option');
        opt.value = sup.name;
        opt.textContent = sup.name;
        select.appendChild(opt);
    });
}

// --- MANEJO DE PRODUCTOS E INVENTARIO ---
function saveProduct(e) {
    e.preventDefault();
    if(suppliers.length === 0) {
        alert("Por favor, registra al menos un proveedor en la sección 'Proveedores' antes de añadir inventario.");
        return;
    }

    const newProduct = {
        id: Date.now(),
        name: document.getElementById('p-name').value,
        category: document.getElementById('p-category').value,
        gender: document.getElementById('p-gender').value,
        cost: parseFloat(document.getElementById('p-cost').value),
        price: parseFloat(document.getElementById('p-price').value),
        stock: parseInt(document.getElementById('p-stock').value),
        supplier: document.getElementById('p-supplier').value
    };

    products.push(newProduct);
    syncStorage();
    renderInventory();
    document.getElementById('product-form').reset();
    document.getElementById('p-margin').value = '';
    alert("Prenda añadida al inventario de JULPAUL.");
}

function deleteProduct(id) {
    if(confirm("¿Estás seguro de eliminar esta prenda del inventario?")) {
        products = products.filter(p => p.id !== id);
        syncStorage();
        renderInventory();
    }
}

// Simulación de venta (Descuenta stock en tiempo real)
function simulateSale(id) {
    const index = products.findIndex(p => p.id === id);
    if(index !== -1 && products[index].stock > 0) {
        products[index].stock -= 1;
        syncStorage();
        renderCatalog();
        alert(`¡Venta procesada con éxito en JULPAUL! Quedan ${products[index].stock} unidades.`);
    } else {
        alert("¡Lo sentimos! Producto agotado en stock.");
    }
}

// --- GESTIÓN DE PROVEEDORES ---
function saveSupplier(e) {
    e.preventDefault();
    const newSupplier = {
        id: Date.now(),
        name: document.getElementById('s-name').value,
        contact: document.getElementById('s-contact').value,
        email: document.getElementById('s-email').value
    };
    suppliers.push(newSupplier);
    syncStorage();
    renderSuppliers();
    document.getElementById('supplier-form').reset();
    alert("Proveedor registrado con éxito.");
}

function deleteSupplier(id) {
    if(confirm("¿Deseas eliminar este proveedor? Asegúrate de que no tenga prendas amarradas en el inventario.")) {
        suppliers = suppliers.filter(s => s.id !== id);
        syncStorage();
        renderSuppliers();
    }
}

// --- RENDERIZADO VISUAL ---

function renderCatalog() {
    const container = document.getElementById('catalog-container');
    if (!container) return;
    container.innerHTML = '';

    if(products.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--muted);">No hay prendas disponibles en este momento.</p>';
        return;
    }

    products.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div style="background: #eee; height: 180px; display: flex; align-items: center; justify-content: center; color: #999;">
                🛍️ [Imagen de ${p.category}]
            </div>
            <div class="product-info">
                <span class="product-category">${p.category} - ${p.gender}</span>
                <strong class="product-name">${p.name}</strong>
                <span class="product-price">$${p.price.toFixed(2)}</span>
                <span class="product-stock">${p.stock > 0 ? `Disponibles: ${p.stock} uds` : '<span class="text-danger">Agotado</span>'}</span>
                <button class="btn-buy" onclick="simulateSale(${p.id})" ${p.stock === 0 ? 'disabled style="background:#ccc; cursor:not-allowed;"' : ''}>
                    ${p.stock > 0 ? 'Simular Venta' : 'Sin Stock'}
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function renderInventory() {
    const tbody = document.getElementById('inventory-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    products.forEach(p => {
        const profit = p.price - p.cost;
        const marginPercent = (profit / p.price) * 100;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${p.name}</strong></td>
            <td>${p.category}</td>
            <td>${p.gender}</td>
            <td class="${p.stock < 5 ? 'text-danger' : ''}"><strong>${p.stock}</strong></td>
            <td>$${p.cost.toFixed(2)}</td>
            <td>$${p.price.toFixed(2)}</td>
            <td><span class="text-success">+$${profit.toFixed(2)}</span> (${marginPercent.toFixed(0)}%)</td>
            <td><small>${p.supplier}</small></td>
            <td><button class="btn-delete" onclick="deleteProduct(${p.id})">Eliminar</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function renderSuppliers() {
    const tbody = document.getElementById('suppliers-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    suppliers.forEach(s => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${s.name}</strong></td>
            <td>${s.contact}</td>
            <td>${s.email}</td>
            <td><button class="btn-delete" onclick="deleteSupplier(${s.id})">Eliminar</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// Carga inicial del catálogo al arrancar la página
document.addEventListener("DOMContentLoaded", () => {
    renderCatalog();
});