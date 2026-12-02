import { agregarItem, cambiarCantidad, eliminarItem, itemsParaApi } from './carrito';
import { formatoPesos } from './formato';

const torta = { codigo: 'TC001', nombre: 'Torta Cuadrada de Chocolate', categoria: 'Tortas Cuadradas', precio: 45000, stock: 2 };
const mousse = { codigo: 'PI001', nombre: 'Mousse de Chocolate', categoria: 'Postres Individuales', precio: 5000, stock: 30 };

describe('Operaciones del carrito', () => {
    it('agrega un producto nuevo con cantidad 1', () => {
        const items = agregarItem([], torta);
        expect(items).toEqual([{ codigo: 'TC001', nombre: torta.nombre, precio: 45000, stock: 2, cantidad: 1 }]);
    });

    it('suma una unidad si el producto ya está en el carrito', () => {
        const items = agregarItem(agregarItem([], torta), torta);
        expect(items.length).toBe(1);
        expect(items[0].cantidad).toBe(2);
    });

    it('no permite superar el stock disponible', () => {
        let items = agregarItem([], torta);
        items = agregarItem(items, torta);
        items = agregarItem(items, torta); // stock = 2
        expect(items[0].cantidad).toBe(2);
    });

    it('no agrega productos agotados', () => {
        expect(agregarItem([], { ...torta, stock: 0 })).toEqual([]);
    });

    it('resta unidades y quita el producto cuando llega a 0', () => {
        let items = agregarItem([], mousse);
        items = cambiarCantidad(items, 'PI001', 1);
        expect(items[0].cantidad).toBe(2);
        items = cambiarCantidad(items, 'PI001', -1);
        items = cambiarCantidad(items, 'PI001', -1);
        expect(items).toEqual([]);
    });

    it('elimina solo el producto indicado', () => {
        const items = eliminarItem(agregarItem(agregarItem([], torta), mousse), 'TC001');
        expect(items.map(i => i.codigo)).toEqual(['PI001']);
    });

    it('no modifica la lista original (devuelve una nueva, como pide el estado de React)', () => {
        const original = agregarItem([], mousse);
        const copia = JSON.stringify(original);
        cambiarCantidad(original, 'PI001', 1);
        agregarItem(original, torta);
        eliminarItem(original, 'PI001');
        expect(JSON.stringify(original)).toBe(copia);
    });

    it('envía al backend solo el código y la cantidad (nunca precios)', () => {
        const items = agregarItem(agregarItem([], torta), mousse);
        expect(itemsParaApi(items)).toEqual([
            { codigo: 'TC001', cantidad: 1 },
            { codigo: 'PI001', cantidad: 1 }
        ]);
    });
});

describe('formatoPesos', () => {
    it('agrega el separador de miles chileno', () => {
        expect(formatoPesos(45000)).toBe('45.000');
        expect(formatoPesos(1250000)).toBe('1.250.000');
        expect(formatoPesos(0)).toBe('0');
    });
});
