import { formatoPesos } from '../utils/formato';

// Carrito de compras. No guarda estado propio: todo llega por props desde la página del catálogo.
// Props:
//   items: [{ codigo, nombre, precio, stock, cantidad }]
//   resumen: { subtotal, descuento, total, porcentajeDescuento } calculado por el backend
//   mensaje: { tipo: 'exito' | 'error', contenido } o null
//   onCambiar(codigo, delta), onEliminar(codigo), onVaciar(), onConfirmar()
export default function Carrito({ items, resumen, mensaje, onCambiar, onEliminar, onVaciar, onConfirmar }) {
    return (
        <section id="carrito">
            <h2>Carrito de compras</h2>

            <div id="lista-carrito">
                {items.length === 0 && <p>El carrito está vacío.</p>}
                {items.map(item => (
                    <div className="item-carrito" key={item.codigo}>
                        <span>{item.nombre} (x{item.cantidad})</span>
                        <div>
                            <span>${formatoPesos(item.precio * item.cantidad)} CLP</span>
                            <button type="button" aria-label={`Quitar una unidad de ${item.nombre}`}
                                onClick={() => onCambiar(item.codigo, -1)}>-</button>
                            <button type="button" aria-label={`Agregar una unidad de ${item.nombre}`}
                                onClick={() => onCambiar(item.codigo, 1)}
                                disabled={item.cantidad >= item.stock}>+</button>
                            <button type="button" onClick={() => onEliminar(item.codigo)}>Eliminar</button>
                        </div>
                    </div>
                ))}
            </div>

            <div id="resumen-carrito">
                <p>Subtotal: $<span id="subtotal">{formatoPesos(resumen.subtotal)}</span> CLP</p>
                <p>
                    Descuento{resumen.porcentajeDescuento > 0 ? ` (${resumen.porcentajeDescuento} %)` : ''}:
                    $<span id="descuento">{formatoPesos(resumen.descuento)}</span> CLP
                </p>
                <p>Total: $<span id="total">{formatoPesos(resumen.total)}</span> CLP</p>
            </div>

            <button type="button" id="confirmar-compra" onClick={onConfirmar}>Confirmar compra</button>
            <button type="button" id="vaciar-carrito" onClick={onVaciar}>Vaciar carrito</button>

            {mensaje && (
                <p id="mensaje-carrito" role="status"
                    className={mensaje.tipo === 'exito' ? 'mensaje-exito' : 'mensaje-error'}>
                    {mensaje.contenido}
                </p>
            )}
        </section>
    );
}
