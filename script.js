/**
 * SISTEMA PRO DE GESTIÓN Y SIMULADOR DE COMPRA (DISEÑO COMPACTO)
 * Sincronización de Inventario y Carrito integrado en el Header.
 */

(function() {
    // 1. CARGA INICIAL Y PERSISTENCIA
    const datosPersistidos = JSON.parse(localStorage.getItem('productos_inventario'));
    const carritoPersistido = JSON.parse(localStorage.getItem('carrito_ventas'));

    const stockInicial = [
        {
            id: 1,
            titulo: "MacBook Pro M3 Max",
            precioOriginal: 16490000,
            precioFinal: 16490000,
            imagenUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1000",
            descripcion: "Chip M3 Max, 36GB RAM, 1TB SSD. El estándar para profesionales.",
            aplicoSesentaDescuento: false
        },
        {
            id: 2,
            titulo: "Sony WH-1000XM5 Premium",
            precioOriginal: 1690000,
            precioFinal: 1690000,
            imagenUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000",
            descripcion: "Cancelación de ruido líder y sonido excepcional de alta resolución.",
            aplicoSesentaDescuento: false
        },
        {
            id: 3,
            titulo: "Monitor Odyssey G9 49\"",
            precioOriginal: 4500000,
            precioFinal: 4500000,
            imagenUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=1000",
            descripcion: "Súper Ultra-wide curvo para una inmersión total en gaming y trabajo.",
            aplicoSesentaDescuento: false
        },
        {
            id: 4,
            titulo: "Teclado Mecánico RGB",
            precioOriginal: 850000,
            precioFinal: 850000,
            imagenUrl: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?q=80&w=1000",
            descripcion: "Switches mecánicos táctiles con iluminación neón personalizable.",
            aplicoSesentaDescuento: false
        }
    ];

    let listaProductos = datosPersistidos || stockInicial;
    let carritoCompras = carritoPersistido || [];
    let descuentoCarritoActivo = false;

    // 2. SELECTORES PRINCIPALES
    const seccionLogin = document.getElementById('login-section');
    const seccionDashboard = document.getElementById('dashboard-section');
    const formularioLogin = document.getElementById('login-form');
    const mensajeErrorLogin = document.getElementById('login-error');

    // Modales
    const modalRegistro = document.getElementById('add-modal');
    const modalEdicion = document.getElementById('edit-modal');
    const modalCarrito = document.getElementById('cart-modal');
    
    // Botones del Header Integrado
    const botonAbrirRegistro = document.getElementById('open-add-modal');
    const botonAbrirCarrito = document.getElementById('open-cart-modal');
    const botonCerrarRegistro = document.getElementById('close-add-modal');
    const botonCerrarEdicion = document.getElementById('close-edit-modal');
    const botonCerrarCarrito = document.getElementById('close-cart-modal');

    // Funciones de sincronización
    const sincronizarMemoria = () => {
        localStorage.setItem('productos_inventario', JSON.stringify(listaProductos));
        localStorage.setItem('carrito_ventas', JSON.stringify(carritoCompras));
    };

    const formatearCOP = (valor) => {
        return new Intl.NumberFormat('es-CO', { 
            style: 'currency', 
            currency: 'COP', 
            minimumFractionDigits: 0 
        }).format(valor);
    };

    // LÓGICA DE LOGIN
    if (formularioLogin) {
        formularioLogin.addEventListener('submit', function(evento) {
            evento.preventDefault();
            const u = document.getElementById('user-field').value.trim();
            const p = document.getElementById('pass-field').value.trim();

            if (u === 'admin' && p === 'administrador') {
                mensajeErrorLogin.style.display = 'none';
                seccionLogin.classList.remove('active');
                setTimeout(() => {
                    seccionLogin.style.display = 'none';
                    seccionDashboard.classList.add('active');
                    actualizarInterfaz();
                }, 400);
            } else {
                mensajeErrorLogin.style.display = 'block';
                document.getElementById('pass-field').value = '';
            }
        });
    }

    // GESTIÓN DE MODALES
    const controlarModal = (modal, mostrar) => {
        if (mostrar) modal.classList.add('active');
        else modal.classList.remove('active');
    };

    if (botonAbrirRegistro) botonAbrirRegistro.onclick = () => controlarModal(modalRegistro, true);
    if (botonAbrirCarrito) {
        botonAbrirCarrito.onclick = () => {
            renderizarCarrito();
            controlarModal(modalCarrito, true);
        };
    }
    if (botonCerrarRegistro) botonCerrarRegistro.onclick = () => controlarModal(modalRegistro, false);
    if (botonCerrarEdicion) botonCerrarEdicion.onclick = () => controlarModal(modalEdicion, false);
    if (botonCerrarCarrito) botonCerrarCarrito.onclick = () => controlarModal(modalCarrito, false);

    window.onclick = (evento) => {
        if (evento.target == modalRegistro || evento.target == modalEdicion || evento.target == modalCarrito) {
            controlarModal(modalRegistro, false);
            controlarModal(modalEdicion, false);
            controlarModal(modalCarrito, false);
        }
    };

    // CRUD - REGISTRO
    const formularioProducto = document.getElementById('product-form');
    if (formularioProducto) {
        formularioProducto.addEventListener('submit', function(evento) {
            evento.preventDefault();
            const cupon = document.getElementById('p-coupon').value.trim().toUpperCase();
            const precioBase = parseFloat(document.getElementById('p-price').value);
            const tieneDescuento = (cupon === 'DESC50');
            
            const nuevo = {
                id: Date.now(),
                titulo: document.getElementById('p-title').value,
                precioOriginal: precioBase,
                precioFinal: tieneDescuento ? precioBase * 0.5 : precioBase,
                imagenUrl: document.getElementById('p-img').value,
                descripcion: document.getElementById('p-desc').value,
                aplicoSesentaDescuento: tieneDescuento
            };
            
            listaProductos.push(nuevo);
            sincronizarMemoria();
            controlarModal(modalRegistro, false);
            formularioProducto.reset();
            actualizarInterfaz();
        });
    }

    window.eliminarProducto = (id) => {
        listaProductos = listaProductos.filter(p => p.id !== id);
        sincronizarMemoria();
        actualizarInterfaz();
    };

    window.abrirModalEdicion = (id) => {
        const p = listaProductos.find(x => x.id === id);
        if (p) {
            document.getElementById('e-id').value = p.id;
            document.getElementById('e-title').value = p.title;
            document.getElementById('e-price').value = p.precioOriginal;
            document.getElementById('e-img').value = p.imagenUrl;
            document.getElementById('e-desc').value = p.descripcion;
            controlarModal(modalEdicion, true);
        }
    };

    const formularioEdicion = document.getElementById('edit-form');
    if (formularioEdicion) {
        formularioEdicion.addEventListener('submit', function(evento) {
            evento.preventDefault();
            const id = parseInt(document.getElementById('e-id').value);
            const p = listaProductos.find(x => x.id === id);
            if (p) {
                const nuevoPrecio = parseFloat(document.getElementById('e-price').value);
                p.titulo = document.getElementById('e-title').value;
                p.precioOriginal = nuevoPrecio;
                p.precioFinal = p.aplicoSesentaDescuento ? nuevoPrecio * 0.5 : nuevoPrecio;
                p.imagenUrl = document.getElementById('e-img').value;
                p.descripcion = document.getElementById('e-desc').value;
                sincronizarMemoria();
                controlarModal(modalEdicion, false);
                actualizarInterfaz();
            }
        });
    }

    // LÓGICA DEL CARRITO
    window.añadirAlCarrito = (id) => {
        const p = listaProductos.find(x => x.id === id);
        if (p) {
            carritoCompras.push({...p, idCarrito: Date.now()});
            sincronizarMemoria();
            actualizarContador();
        }
    };

    window.quitarDelCarrito = (idInterno) => {
        carritoCompras = carritoCompras.filter(x => x.idCarrito !== idInterno);
        sincronizarMemoria();
        renderizarCarrito();
        actualizarContador();
    };

    const actualizarContador = () => {
        document.querySelectorAll('.cart-count').forEach(el => el.textContent = carritoCompras.length);
    };

    const renderizarCarrito = () => {
        const gridItems = document.getElementById('cart-items');
        if (!gridItems) return;
        
        gridItems.innerHTML = '';
        let subtotal = 0;

        if (carritoCompras.length === 0) {
            gridItems.innerHTML = '<p style="text-align:center; padding: 2.5rem; opacity:0.6;">Sin artículos en el carrito.</p>';
        } else {
            carritoCompras.forEach(item => {
                subtotal += item.precioFinal;
                gridItems.innerHTML += `
                    <div class="cart-item">
                        <img src="${item.imagenUrl}" onerror="this.src='https://placehold.co/100x100?text=Err'">
                        <div class="cart-item-info">
                            <h5 style="font-size:0.95rem;">${item.titulo}</h5>
                            <p style="color:var(--color-exito); font-weight:700;">${formatearCOP(item.precioFinal)}</p>
                        </div>
                        <button class="btn-remove-item" onclick="quitarDelCarrito(${item.idCarrito})">&times;</button>
                    </div>`;
            });
        }

        const descuento = descuentoCarritoActivo ? subtotal * 0.5 : 0;
        document.getElementById('cart-subtotal').textContent = formatearCOP(subtotal);
        document.getElementById('cart-discount').textContent = `-${formatearCOP(descuento)}`;
        document.getElementById('cart-total').textContent = formatearCOP(subtotal - descuento);
        document.querySelector('.discount-text').style.display = descuentoCarritoActivo ? 'flex' : 'none';
    };

    const btnAplicarCupon = document.getElementById('apply-cart-coupon');
    if (btnAplicarCupon) {
        btnAplicarCupon.onclick = () => {
            const codigo = document.getElementById('cart-coupon').value.trim().toUpperCase();
            if (codigo === 'DESC50') {
                descuentoCarritoActivo = true;
                renderizarCarrito();
                alert('¡Cupón aplicado al total!');
            }
        };
    }

    // RENDERIZADO DEL DASHBOARD
    function actualizarInterfaz() {
        const gridInventario = document.getElementById('product-grid');
        const contadorArticulos = document.getElementById('items-count');
        if (!gridInventario) return;
        
        gridInventario.innerHTML = '';
        contadorArticulos.textContent = `Artículos en Stock (${listaProductos.length})`;

        listaProductos.forEach(p => {
            gridInventario.innerHTML += `
                <div class="product-card">
                    <img src="${p.imagenUrl}" class="product-img" onerror="this.src='https://placehold.co/400x300?text=Imagen+No+Disponible'">
                    <div class="product-body">
                        <div class="card-meta">
                            <h4>${p.titulo}</h4>
                        </div>
                        <p>${p.descripcion}</p>
                        <div class="price-row">
                            <span class="product-price">${formatearCOP(p.precioFinal)}</span>
                            ${p.id <= 3 ? '<span class="badge-stock">STOCK REAL</span>' : ''}
                        </div>
                    </div>
                    <div class="card-actions">
                        <button class="btn-action btn-edit" onclick="abrirModalEdicion(${p.id})">Editar</button>
                        <button class="btn-action btn-del" onclick="eliminarProducto(${p.id})">Borrar</button>
                        <button class="btn-buy" onclick="añadirAlCarrito(${p.id})">Añadir al Carrito</button>
                    </div>
                </div>`;
        });
        actualizarContador();
    }

    // Carga inicial
    actualizarInterfaz();
})();
