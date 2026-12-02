import { fireEvent, screen } from '@testing-library/react';
import { ADMIN, conSesion, esperar, renderizar, simularApi, VENDEDOR } from '../test-utils';
import AdminProductos from './AdminProductos';

const PRODUCTOS = [
    { codigo: 'TC001', nombre: 'Torta Cuadrada de Chocolate', categoria: 'Tortas Cuadradas', precio: 45000, stock: 10 },
    { codigo: 'TE002', nombre: 'Torta Especial de Boda', categoria: 'Tortas Especiales', precio: 60000, stock: 2 }
];

describe('AdminProductos (CRUD de productos según el rol)', () => {
    afterEach(() => localStorage.clear());

    function escribir(etiqueta, valor) {
        fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
    }

    describe('como VENDEDOR', () => {
        beforeEach(() => {
            conSesion(VENDEDOR);
            simularApi({
                'POST /usuarios/renovar': [200, { token: 'jwt', usuario: VENDEDOR }],
                'GET /productos': [200, PRODUCTOS]
            });
        });

        it('CORRECCIÓN: ve los productos y su stock, pero no puede modificarlos (sin formulario ni botones)', async () => {
            renderizar(<AdminProductos />);
            expect(await screen.findByText('Torta Cuadrada de Chocolate')).toBeTruthy();
            expect(screen.getByText(/Vista de solo lectura/)).toBeTruthy();
            expect(document.getElementById('formulario-producto')).toBeNull();
            expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
            expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
            expect(screen.queryByRole('columnheader', { name: 'Acciones' })).toBeNull();
        });

        it('destaca en rojo los productos con stock bajo (5 o menos)', async () => {
            renderizar(<AdminProductos />);
            const celdaStock = await screen.findByText('2');
            expect(celdaStock.className).toBe('stock-bajo');
            expect(screen.getByText('10').className).toBe('');
        });
    });

    describe('como ADMIN', () => {
        let fetchSpy;
        let lista;

        beforeEach(() => {
            conSesion(ADMIN);
            lista = [...PRODUCTOS];
            fetchSpy = simularApi({
                'POST /usuarios/renovar': [200, { token: 'jwt', usuario: ADMIN }],
                'GET /productos': () => [200, lista],
                'POST /productos': (url, opciones) => {
                    const nuevo = JSON.parse(opciones.body);
                    lista = [...lista, nuevo];
                    return [201, nuevo];
                },
                'PUT /productos/TC001': (url, opciones) => [200, JSON.parse(opciones.body)],
                'DELETE /productos/TE002': () => {
                    lista = lista.filter(p => p.codigo !== 'TE002');
                    return [204];
                }
            });
        });

        // Llamadas a /productos con un método (se excluye POST /usuarios/renovar, que también es POST).
        function llamadas(metodo) {
            return fetchSpy.calls.allArgs()
                .filter(([url, opciones]) => url.includes('/productos') && opciones && opciones.method === metodo);
        }

        it('ve el formulario y los botones Editar y Eliminar', async () => {
            renderizar(<AdminProductos />);
            expect(await screen.findByText('Torta Cuadrada de Chocolate')).toBeTruthy();
            expect(screen.getByRole('heading', { name: 'Nuevo producto' })).toBeTruthy();
            expect(screen.getAllByRole('button', { name: 'Editar' }).length).toBe(2);
        });

        it('valida el formulario antes de enviarlo', async () => {
            renderizar(<AdminProductos />);
            await screen.findByText('Torta Cuadrada de Chocolate');
            fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
            expect(screen.getByText('El código es obligatorio.')).toBeTruthy();
            expect(screen.getByText('El stock debe ser un número entero igual o mayor que 0.')).toBeTruthy();
            expect(llamadas('POST').length).toBe(0);
        });

        it('crea un producto (POST) y lo muestra en la tabla', async () => {
            renderizar(<AdminProductos />);
            await screen.findByText('Torta Cuadrada de Chocolate');
            escribir(/Código/, 'TE003');
            escribir(/Nombre/, 'Torta de Mil Hojas');
            escribir(/Categoría/, 'Tortas Especiales');
            escribir(/Precio/, '52000');
            escribir(/Stock/, '7');
            fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

            expect(await screen.findByText('Producto TE003 creado.')).toBeTruthy();
            expect(await screen.findByText('Torta de Mil Hojas')).toBeTruthy();
            expect(JSON.parse(llamadas('POST')[0][1].body)).toEqual({
                codigo: 'TE003', nombre: 'Torta de Mil Hojas', categoria: 'Tortas Especiales', precio: 52000, stock: 7
            });
        });

        it('edita un producto (PUT), incluido el stock', async () => {
            renderizar(<AdminProductos />);
            await screen.findByText('Torta Cuadrada de Chocolate');
            fireEvent.click(screen.getAllByRole('button', { name: 'Editar' })[0]);

            expect(screen.getByRole('heading', { name: 'Editar producto TC001' })).toBeTruthy();
            expect(screen.getByLabelText(/Código/).disabled).toBeTrue();
            escribir(/Stock/, '25');
            fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

            expect(await screen.findByText('Producto TC001 actualizado.')).toBeTruthy();
            const [url, opciones] = llamadas('PUT')[0];
            expect(url).toMatch(/\/productos\/TC001$/);
            expect(JSON.parse(opciones.body).stock).toBe(25);
        });

        it('elimina un producto (DELETE) después de confirmar', async () => {
            spyOn(window, 'confirm').and.returnValue(true);
            renderizar(<AdminProductos />);
            await screen.findByText('Torta Especial de Boda');
            fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[1]);

            expect(await screen.findByText('Producto TE002 eliminado.')).toBeTruthy();
            await esperar(() => screen.queryByText('Torta Especial de Boda') === null, 'producto quitado de la tabla');
            expect(screen.queryByText('Torta Especial de Boda')).toBeNull();
        });

        it('no elimina si el usuario cancela la confirmación', async () => {
            spyOn(window, 'confirm').and.returnValue(false);
            renderizar(<AdminProductos />);
            await screen.findByText('Torta Especial de Boda');
            fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[1]);
            expect(llamadas('DELETE').length).toBe(0);
        });
    });
});
