import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api';
import Carrito from '../components/Carrito';
import ProductoCard from '../components/ProductoCard';
import { useAuth } from '../context/AuthContext';
import { useCarrito } from '../hooks/useCarrito';
import { itemsParaApi } from '../utils/carrito';
import { formatoPesos } from '../utils/formato';

const RESUMEN_VACIO = { subtotal: 0, descuento: 0, total: 0, porcentajeDescuento: 0 };

export default function Catalogo() {
    const { usuario } = useAuth();
    const carrito = useCarrito();

    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [categoria, setCategoria] = useState('');
    const [errorProductos, setErrorProductos] = useState('');
    const [cargando, setCargando] = useState(true);
    const [resumen, setResumen] = useState(RESUMEN_VACIO);
    const [mensaje, setMensaje] = useState(null);
    const turnoResumen = useRef(0);

    // Categorías para el filtro (una sola vez, al abrir la página).
    useEffect(() => {
        api('/productos/categorias').then(setCategorias).catch(() => setCategorias([]));
    }, []);

    // READ: pide los productos al backend cada vez que cambia la búsqueda o la categoría.
    // Espera 250 ms después de la última tecla para no consultar al backend en cada letra.
    useEffect(() => {
        const temporizador = setTimeout(cargarProductos, 250);
        return () => clearTimeout(temporizador);
    }, [busqueda, categoria]);

    async function cargarProductos() {
        const params = new URLSearchParams();
        if (categoria) params.set('categoria', categoria);
        if (busqueda.trim()) params.set('q', busqueda.trim());
        try {
            const lista = await api('/productos' + (params.toString() ? '?' + params : ''));
            setProductos(lista);
            setErrorProductos('');
        } catch (e) {
            setProductos([]);
            setErrorProductos(e.message);
        } finally {
            setCargando(false);
        }
    }

    // El backend calcula subtotal, descuento y total cada vez que cambia el carrito o la sesión.
    // Si llegan respuestas fuera de orden, se descartan las viejas (turno).
    useEffect(() => {
        const turno = ++turnoResumen.current;
        if (carrito.items.length === 0) {
            setResumen(RESUMEN_VACIO);
            return;
        }
        api('/pedidos/cotizar', { method: 'POST', body: JSON.stringify({ items: itemsParaApi(carrito.items) }) })
            .then(cotizacion => {
                if (turno !== turnoResumen.current) return;
                setResumen(cotizacion);
                setMensaje(m => (m && m.tipo === 'error' ? null : m));
            })
            .catch(e => {
                if (turno !== turnoResumen.current) return;
                setMensaje({ tipo: 'error', contenido: e.message });
            });
    }, [carrito.items, usuario]);

    // CREATE: confirma la compra. El backend vuelve a calcular el total, guarda el pedido y descuenta el stock.
    async function confirmarCompra() {
        if (carrito.items.length === 0) {
            setMensaje({ tipo: 'error', contenido: 'El carrito está vacío.' });
            return;
        }
        if (!usuario) {
            setMensaje({
                tipo: 'error',
                contenido: <>Para confirmar tu compra debes <Link to="/login">iniciar sesión</Link> o <Link to="/registro">registrarte</Link>.</>
            });
            return;
        }
        try {
            const pedido = await api('/pedidos', {
                method: 'POST',
                body: JSON.stringify({ items: itemsParaApi(carrito.items) })
            });
            carrito.vaciar();
            setMensaje({
                tipo: 'exito',
                contenido: <>Pedido #{pedido.id} confirmado. Total: ${formatoPesos(pedido.total)} CLP. Puedes verlo en <Link to="/pedidos">Mis pedidos</Link>.</>
            });
            cargarProductos(); // el stock cambió
        } catch (e) {
            setMensaje({ tipo: 'error', contenido: e.message });
        }
    }

    function vaciar() {
        carrito.vaciar();
        setMensaje(null);
    }

    return (
        <div className="row g-4">
            <div className="col-12 col-lg-8">
                <section>
                    <h2>Catálogo de productos</h2>
                    <div className="row g-3 filtros">
                        <div className="col-12 col-md-6 campo">
                            <label htmlFor="busqueda">Buscar producto:</label>
                            <input type="search" id="busqueda" value={busqueda}
                                onChange={e => setBusqueda(e.target.value)}
                                placeholder="Ej: chocolate, vainilla..." />
                        </div>
                        <div className="col-12 col-md-6 campo">
                            <label htmlFor="filtro-categoria">Filtrar por categoría:</label>
                            <select id="filtro-categoria" value={categoria} onChange={e => setCategoria(e.target.value)}>
                                <option value="">Todas</option>
                                {categorias.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>
                </section>

                {/* Bootstrap: 1 columna en celular, 2 en tablet y 3 en pantallas grandes. */}
                <section id="lista-productos" className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3">
                    {cargando && <p>Cargando productos...</p>}
                    {errorProductos && <p className="mensaje-error">{errorProductos}</p>}
                    {!cargando && !errorProductos && productos.length === 0 && <p>No hay productos que coincidan con la búsqueda.</p>}
                    {productos.map(p => (
                        <div className="col" key={p.codigo}>
                            <ProductoCard producto={p} onAgregar={carrito.agregar} />
                        </div>
                    ))}
                </section>
            </div>

            <div className="col-12 col-lg-4">
                <Carrito
                    items={carrito.items}
                    resumen={resumen}
                    mensaje={mensaje}
                    onCambiar={carrito.cambiar}
                    onEliminar={carrito.eliminar}
                    onVaciar={vaciar}
                    onConfirmar={confirmarCompra} />
            </div>
        </div>
    );
}
