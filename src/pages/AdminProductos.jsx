import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { formatoPesos } from '../utils/formato';
import { validarProducto } from '../utils/validaciones';

const VACIO = { codigo: '', nombre: '', categoria: '', precio: '', stock: '' };

// Mantenedor de productos (CRUD contra la API REST).
// - ADMIN: crea, edita (incluido el stock) y elimina productos.
// - VENDEDOR: solo consulta productos y stock. No ve el formulario ni los botones de edición
//   (y aunque intentara llamar a la API, el backend le responde 403).
export default function AdminProductos() {
    const { usuario } = useAuth();
    const esAdmin = usuario.rol === 'ADMIN';

    const [productos, setProductos] = useState([]);
    const [datos, setDatos] = useState(VACIO);
    const [editando, setEditando] = useState(null); // código del producto en edición, o null si es uno nuevo
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState(null);

    // READ
    async function cargar() {
        try {
            setProductos(await api('/productos'));
        } catch (e) {
            setMensaje({ tipo: 'error', texto: e.message });
        }
    }

    useEffect(() => {
        cargar();
    }, []);

    function cambiar(e) {
        setDatos({ ...datos, [e.target.name]: e.target.value });
    }

    function editar(producto) {
        setEditando(producto.codigo);
        setDatos({
            codigo: producto.codigo,
            nombre: producto.nombre,
            categoria: producto.categoria,
            precio: String(producto.precio),
            stock: String(producto.stock)
        });
        setErrores({});
        setMensaje(null);
        window.scrollTo(0, 0); // sube hasta el formulario
    }

    function cancelar() {
        setEditando(null);
        setDatos(VACIO);
        setErrores({});
    }

    // CREATE (POST) o UPDATE (PUT), según si se está editando un producto existente.
    async function guardar(e) {
        e.preventDefault();
        setMensaje(null);

        const encontrados = validarProducto(datos);
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) return;

        const cuerpo = JSON.stringify({
            codigo: datos.codigo.trim(),
            nombre: datos.nombre.trim(),
            categoria: datos.categoria.trim(),
            precio: Number(datos.precio),
            stock: Number(datos.stock)
        });

        try {
            if (editando) {
                await api(`/productos/${editando}`, { method: 'PUT', body: cuerpo });
                setMensaje({ tipo: 'exito', texto: `Producto ${editando} actualizado.` });
            } else {
                const creado = await api('/productos', { method: 'POST', body: cuerpo });
                setMensaje({ tipo: 'exito', texto: `Producto ${creado.codigo} creado.` });
            }
            cancelar();
            cargar();
        } catch (err) {
            if (Object.keys(err.errores).length > 0) setErrores(err.errores);
            setMensaje({ tipo: 'error', texto: err.message });
        }
    }

    // DELETE
    async function eliminar(producto) {
        if (!window.confirm(`¿Eliminar el producto ${producto.nombre}?`)) return;
        try {
            await api(`/productos/${producto.codigo}`, { method: 'DELETE' });
            setMensaje({ tipo: 'exito', texto: `Producto ${producto.codigo} eliminado.` });
            if (editando === producto.codigo) cancelar();
            cargar();
        } catch (err) {
            setMensaje({ tipo: 'error', texto: err.message });
        }
    }

    const categorias = [...new Set(productos.map(p => p.categoria))];

    return (
        <>
            <section>
                <h2>Productos</h2>
                {!esAdmin && (
                    <p className="aviso-rol">
                        Vista de solo lectura: como vendedor puedes consultar los productos y su stock,
                        pero no modificarlos. Los cambios de stock los realiza el administrador.
                    </p>
                )}
                {mensaje && (
                    <p className={mensaje.tipo === 'exito' ? 'mensaje-exito' : 'mensaje-error'} role="status">
                        {mensaje.texto}
                    </p>
                )}
            </section>

            {esAdmin && (
                <section>
                    <h3>{editando ? `Editar producto ${editando}` : 'Nuevo producto'}</h3>
                    <form id="formulario-producto" onSubmit={guardar} noValidate>
                        <div className="row">
                            <div className="col-12 col-md-4 campo">
                                <label htmlFor="codigo">Código:</label>
                                <input id="codigo" name="codigo" value={datos.codigo} onChange={cambiar}
                                    disabled={editando !== null} placeholder="Ej: TC003" />
                                <span className="error">{errores.codigo}</span>
                            </div>
                            <div className="col-12 col-md-8 campo">
                                <label htmlFor="nombre">Nombre:</label>
                                <input id="nombre" name="nombre" value={datos.nombre} onChange={cambiar}
                                    placeholder="Ej: Torta de Mil Hojas" />
                                <span className="error">{errores.nombre}</span>
                            </div>
                            <div className="col-12 col-md-4 campo">
                                <label htmlFor="categoria">Categoría:</label>
                                <input id="categoria" name="categoria" value={datos.categoria} onChange={cambiar}
                                    list="lista-categorias" placeholder="Elige o escribe una" />
                                <datalist id="lista-categorias">
                                    {categorias.map(c => <option key={c} value={c} />)}
                                </datalist>
                                <span className="error">{errores.categoria}</span>
                            </div>
                            <div className="col-6 col-md-4 campo">
                                <label htmlFor="precio">Precio (CLP):</label>
                                <input type="number" id="precio" name="precio" value={datos.precio} onChange={cambiar}
                                    min={1} placeholder="Ej: 45000" />
                                <span className="error">{errores.precio}</span>
                            </div>
                            <div className="col-6 col-md-4 campo">
                                <label htmlFor="stock">Stock:</label>
                                <input type="number" id="stock" name="stock" value={datos.stock} onChange={cambiar}
                                    min={0} placeholder="Ej: 10" />
                                <span className="error">{errores.stock}</span>
                            </div>
                        </div>
                        <button type="submit">{editando ? 'Guardar cambios' : 'Crear producto'}</button>
                        {editando && <button type="button" className="ms-2" onClick={cancelar}>Cancelar</button>}
                    </form>
                </section>
            )}

            <section>
                <div className="table-responsive">
                    <table className="table table-striped tabla">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                {esAdmin && <th>Acciones</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {productos.map(p => (
                                <tr key={p.codigo}>
                                    <td>{p.codigo}</td>
                                    <td>{p.nombre}</td>
                                    <td>{p.categoria}</td>
                                    <td>${formatoPesos(p.precio)}</td>
                                    <td className={p.stock <= 5 ? 'stock-bajo' : ''}>{p.stock}</td>
                                    {esAdmin && (
                                        <td className="text-nowrap">
                                            <button type="button" className="boton" onClick={() => editar(p)}>Editar</button>
                                            <button type="button" className="boton ms-1" onClick={() => eliminar(p)}>Eliminar</button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}
