// Operaciones del carrito. Son funciones "puras": reciben la lista actual y devuelven una lista nueva
// sin modificar la original (así React detecta el cambio de estado y vuelve a dibujar).
// Cada item guarda: codigo, nombre, precio, stock y cantidad.

export function agregarItem(items, producto) {
    const existente = items.find(item => item.codigo === producto.codigo);
    if (existente) {
        return cambiarCantidad(items, producto.codigo, 1);
    }
    if (producto.stock <= 0) return items;
    return [...items, {
        codigo: producto.codigo,
        nombre: producto.nombre,
        precio: producto.precio,
        stock: producto.stock,
        cantidad: 1
    }];
}

// Suma (delta = 1) o resta (delta = -1) unidades. Si llega a 0 se quita; no puede superar el stock.
export function cambiarCantidad(items, codigo, delta) {
    return items
        .map(item => {
            if (item.codigo !== codigo) return item;
            const cantidad = Math.min(item.cantidad + delta, item.stock);
            return { ...item, cantidad };
        })
        .filter(item => item.cantidad > 0);
}

export function eliminarItem(items, codigo) {
    return items.filter(item => item.codigo !== codigo);
}

// Lo único que se envía al backend: código y cantidad. Los precios y el total los calcula el servidor.
export function itemsParaApi(items) {
    return items.map(item => ({ codigo: item.codigo, cantidad: item.cantidad }));
}
