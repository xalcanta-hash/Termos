// ======================================================
// 🌐 INTEGRACIÓN DE API Y CARGA DINÁMICA DE PRODUCTOS
// ======================================================

let productosAPI = [];
const API_URL = './api/productos.json';

async function fetchProductosAPI() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`Error: ${response.statusText}`);
        productosAPI = await response.json();
        return productosAPI;
    } catch (error) {
        console.error("Error al obtener productos de la API:", error);
        return [];
    }
}

function renderProductos(productos) {
    const catalogoGrid = document.getElementById('catalogoGrid');
    const selModelo = document.getElementById('selModelo');
    if (!catalogoGrid || !selModelo) return;

    catalogoGrid.innerHTML = '';
    selModelo.innerHTML = '<option value="" data-precio="0" disabled selected>Selecciona un modelo</option>';

    if (productos.length === 0) {
        catalogoGrid.innerHTML = '<div class="col-12"><div class="alert alert-danger text-center">No se pudieron cargar los productos de la API.</div></div>';
        return;
    }

productos.forEach(p => {
    const cardHtml = `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 shadow">
                <img src="./img/${p.imagen}" class="card-img-top" alt="${p.nombre}">
                <div class="card-body">
                    <h5 class="card-title">${p.nombre}</h5>
                    <p class="card-text text-muted">${p.descripcion}</p>
                    <p class="h4 text-primary">${toMXN(p.precio)}</p>
                    <p class="card-text"><small class="text-success">Stock: ${p.stock} unidades</small></p>
                    <button class="btn btn-sm btn-primary btn-agregar" data-nombre="${p.nombre}">
                        <i class="bi bi-cart-plus-fill me-1"></i> Agregar al carrito
                    </button>
                </div>
            </div>
        </div>
    `;
    catalogoGrid.insertAdjacentHTML('beforeend', cardHtml);
});
    productos.forEach(p => {
        const option = document.createElement('option');
        option.value = p.modelo;    
        option.dataset.precio = p.precio;
        option.textContent = `${p.modelo} (${toMXN(p.precio)})`;
        selModelo.appendChild(option);
    });
    attachCarritoEventListeners();
}

function toMXN(num) {
    return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

function getPrecioModelo(modelo) {
    const productoBase = productosAPI.find(p => p.modelo === modelo);
    return productoBase ? productoBase.precio : 0;
}

// ======================================================
// 🛒 CARRITO DE COMPRAS
// ======================================================
function attachCarritoEventListeners() {
    const botonesAgregar = document.querySelectorAll('.btn-agregar');
    const btnEliminar = document.getElementById('btnEliminar');

    botonesAgregar.forEach(button => {
        button.removeEventListener('click', handleAgregarClick);
        button.addEventListener('click', handleAgregarClick);
    });

    if (btnEliminar && !btnEliminar.hasListener) {
        btnEliminar.addEventListener('click', eliminarProducto);
        btnEliminar.hasListener = true;
    }
}

function handleAgregarClick(e) {
    const nombre = e.currentTarget.getAttribute('data-nombre');
    agregarProducto(nombre);
}

function agregarProducto(nombreProducto) {
    const lista = document.getElementById('listaCarrito');
    const mensaje = document.getElementById('mensajeAccion');
    const btnEliminar = document.getElementById('btnEliminar');

    const vacio = document.getElementById('carritoVacio');
    if (vacio) vacio.remove();

    const nuevoItem = document.createElement('li');
    nuevoItem.className = 'list-group-item list-group-item-success d-flex justify-content-between align-items-center animate-in';
    nuevoItem.textContent = nombreProducto;
    const iconSpan = document.createElement('span');
    iconSpan.innerHTML = '<i class="bi bi-cart-plus-fill"></i>';
    nuevoItem.appendChild(iconSpan);
    lista.prepend(nuevoItem);

    mensaje.className = 'alert alert-success text-center';
    mensaje.textContent = `✅ ${nombreProducto} agregado.`;
    btnEliminar.disabled = false;
}

function eliminarProducto() {
    const lista = document.getElementById('listaCarrito');
    const mensaje = document.getElementById('mensajeAccion');
    const btnEliminar = document.getElementById('btnEliminar');

    const ultimoItem = lista.querySelector('li:not(#carritoVacio)');
    if (ultimoItem) {
        const nombreEliminado = ultimoItem.textContent.trim();
        ultimoItem.className = 'list-group-item list-group-item-danger d-flex justify-content-between align-items-center animate-out';
        mensaje.className = 'alert alert-danger text-center';
        mensaje.textContent = `❌ ${nombreEliminado} eliminado.`;
        setTimeout(() => {
            ultimoItem.remove();
            if (lista.children.length === 0) {
                btnEliminar.disabled = true;
                lista.innerHTML = '<li class="list-group-item text-muted" id="carritoVacio">Carrito vacío</li>';
                mensaje.className = 'alert alert-light text-center';
                mensaje.textContent = '¡Empieza a agregar productos! 🛍️';
            }
        }, 300);
    }
}

// ======================================================
// DOMContentLoaded
// ======================================================
document.addEventListener('DOMContentLoaded', async () => {
    try { const productos = await fetchProductosAPI(); renderProductos(productos); }
    catch (error) { console.error(error); }

    const form = document.getElementById('formPedido');
    form?.addEventListener('submit', e => { e.preventDefault(); });

});
