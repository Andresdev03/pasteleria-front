import { formatoPesos } from '../utils/formato';

// Tarjeta de un producto del catálogo.
// Props:
//   producto: { codigo, nombre, categoria, precio, stock }
//   onAgregar: función que se llama con el producto al presionar "Agregar al carrito"
export default function ProductoCard({ producto, onAgregar }) {
    const agotado = producto.stock <= 0;

    return (
        <article className="producto h-100">
            <h4>{producto.nombre}</h4>
            <p className="precio">${formatoPesos(producto.precio)} CLP</p>
            <p>{producto.categoria}</p>
            <p className="stock">{agotado ? 'Sin stock' : `Stock: ${producto.stock}`}</p>
            <button type="button" onClick={() => onAgregar(producto)} disabled={agotado}>
                {agotado ? 'Agotado' : 'Agregar al carrito'}
            </button>
        </article>
    );
}
