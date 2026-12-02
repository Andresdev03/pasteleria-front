import { fireEvent, screen } from '@testing-library/react';
import { CLIENTE, conSesion, esperar, renderizar, simularApi } from '../test-utils';
import Catalogo from './Catalogo';

const PRODUCTOS = [
    { codigo: 'PG001', nombre: 'Brownie Sin Gluten', categoria: 'Productos Sin Gluten', precio: 4000, stock: 30 },
    { codigo: 'TE002', nombre: 'Torta Especial de Boda', categoria: 'Tortas Especiales', precio: 60000, stock: 0 }
];

// Cotización simulada: el "backend" calcula el total y aplica 50 % si la petición trae token.
function cotizar(url, opciones) {
    const items = JSON.parse(opciones.body).items;
    const subtotal = items.reduce((s, i) => s + i.cantidad * 4000, 0);
    const porcentaje = opciones.headers.Authorization ? 50 : 0;
    const descuento = subtotal * porcentaje / 100;
    return [200, { subtotal, descuento, total: subtotal - descuento, porcentajeDescuento: porcentaje }];
}

describe('Catalogo (lectura desde la API y carrito)', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => localStorage.clear());

    it('carga los productos y las categorías desde el backend', async () => {
        simularApi({
            'GET /productos/categorias': [200, ['Productos Sin Gluten', 'Tortas Especiales']],
            'GET /productos': [200, PRODUCTOS]
        });
        renderizar(<Catalogo />);
        expect(screen.getByText('Cargando productos...')).toBeTruthy();
        expect(await screen.findByText('Brownie Sin Gluten')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Agotado' }).disabled).toBeTrue();
        expect(screen.getByRole('option', { name: 'Tortas Especiales' })).toBeTruthy();
    });

    it('envía la búsqueda y la categoría como parámetros de la URL', async () => {
        const fetchSpy = simularApi({ 'GET /productos/categorias': [200, ['Tortas Especiales']], 'GET /productos': [200, []] });
        renderizar(<Catalogo />);
        await screen.findByText('No hay productos que coincidan con la búsqueda.');

        fireEvent.change(screen.getByLabelText(/Buscar producto/), { target: { value: 'boda' } });
        fireEvent.change(screen.getByLabelText(/Filtrar por categoría/), { target: { value: 'Tortas Especiales' } });

        const ultimaUrl = () => fetchSpy.calls.mostRecent().args[0];
        await esperar(() => ultimaUrl().includes('q=boda'), 'búsqueda enviada al backend');
        expect(ultimaUrl()).toContain('categoria=Tortas+Especiales');
        expect(ultimaUrl()).toContain('q=boda');
    });

    it('agrega al carrito y muestra el total que calcula el backend (sin sesión, sin descuento)', async () => {
        simularApi({ 'GET /productos/categorias': [200, []], 'GET /productos': [200, PRODUCTOS], 'POST /pedidos/cotizar': cotizar });
        renderizar(<Catalogo />);
        fireEvent.click(await screen.findByRole('button', { name: 'Agregar al carrito' }));
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

        expect(await screen.findByText('Brownie Sin Gluten (x2)')).toBeTruthy();
        const total = () => document.getElementById('total').textContent;
        await esperar(() => total() === '8.000', 'total calculado por el backend');
        expect(total()).toBe('8.000');
        expect(JSON.parse(localStorage.getItem('carrito'))[0].cantidad).toBe(2); // el carrito persiste
    });

    it('pide iniciar sesión para confirmar la compra', async () => {
        simularApi({ 'GET /productos/categorias': [200, []], 'GET /productos': [200, PRODUCTOS], 'POST /pedidos/cotizar': cotizar });
        renderizar(<Catalogo />);
        fireEvent.click(await screen.findByRole('button', { name: 'Agregar al carrito' }));
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
        expect(await screen.findByText(/Para confirmar tu compra debes/)).toBeTruthy();
    });

    it('con sesión confirma la compra (POST /pedidos), aplica el descuento y vacía el carrito', async () => {
        conSesion(CLIENTE);
        simularApi({
            'POST /usuarios/renovar': [200, { token: 'jwt', usuario: CLIENTE }],
            'GET /productos/categorias': [200, []],
            'GET /productos': [200, PRODUCTOS],
            'POST /pedidos/cotizar': cotizar,
            'POST /pedidos': [201, { id: 12, total: 2000 }]
        });
        renderizar(<Catalogo />);
        fireEvent.click(await screen.findByRole('button', { name: 'Agregar al carrito' }));
        const total = () => document.getElementById('total').textContent;
        await esperar(() => total() === '2.000', 'total con descuento');
        expect(total()).toBe('2.000');
        expect(screen.getByText(/Descuento \(50 %\)/)).toBeTruthy();

        fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));
        expect(await screen.findByText(/Pedido #12 confirmado/)).toBeTruthy();
        expect(screen.getByText('El carrito está vacío.')).toBeTruthy();
    });

    it('muestra el error del servidor cuando no hay stock suficiente', async () => {
        simularApi({
            'GET /productos/categorias': [200, []],
            'GET /productos': [200, PRODUCTOS],
            'POST /pedidos/cotizar': [409, { mensaje: 'Stock insuficiente para Brownie Sin Gluten (disponibles: 0).', errores: {} }]
        });
        renderizar(<Catalogo />);
        fireEvent.click(await screen.findByRole('button', { name: 'Agregar al carrito' }));
        expect(await screen.findByText(/Stock insuficiente/)).toBeTruthy();
    });

    it('avisa si el backend no está encendido', async () => {
        spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
        renderizar(<Catalogo />);
        expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeTruthy();
    });
});
