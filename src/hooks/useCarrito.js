import { useEffect, useState } from 'react';
import { agregarItem, cambiarCantidad, eliminarItem } from '../utils/carrito';

// Hook del carrito: guarda los items en el estado de React y los copia en localStorage en cada cambio,
// así el carrito no se pierde al recargar la página.
export function useCarrito() {
    const [items, setItems] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('carrito')) || [];
        } catch (e) {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('carrito', JSON.stringify(items));
    }, [items]);

    return {
        items,
        agregar: producto => setItems(actual => agregarItem(actual, producto)),
        cambiar: (codigo, delta) => setItems(actual => cambiarCantidad(actual, codigo, delta)),
        eliminar: codigo => setItems(actual => eliminarItem(actual, codigo)),
        vaciar: () => setItems([])
    };
}
