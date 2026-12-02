import { screen } from '@testing-library/react';
import { CLIENTE, conSesion, renderizar, simularApi, VENDEDOR } from '../test-utils';
import Pedidos from './Pedidos';

const PEDIDOS = [{
    id: 4, usuarioId: 3, cliente: 'marta@correo.cl', fecha: '2026-12-02T10:30:00',
    items: [{ codigo: 'PG001', nombre: 'Brownie Sin Gluten', cantidad: 2 }],
    porcentajeDescuento: 50, total: 4000
}];

describe('Pedidos (historial según el rol)', () => {
    afterEach(() => localStorage.clear());

    it('el cliente ve "Mis pedidos" sin la columna Cliente', async () => {
        conSesion(CLIENTE);
        simularApi({ 'POST /usuarios/renovar': [200, { token: 'jwt', usuario: CLIENTE }], 'GET /pedidos': [200, PEDIDOS] });
        renderizar(<Pedidos />);
        expect(screen.getByRole('heading', { name: 'Mis pedidos' })).toBeTruthy();
        expect(await screen.findByText('Brownie Sin Gluten (x2)')).toBeTruthy();
        expect(screen.getByText('$4.000 CLP')).toBeTruthy();
        expect(screen.queryByRole('columnheader', { name: 'Cliente' })).toBeNull();
    });

    it('el vendedor ve los pedidos de todos los clientes, con el correo de cada uno', async () => {
        conSesion(VENDEDOR);
        simularApi({ 'POST /usuarios/renovar': [200, { token: 'jwt', usuario: VENDEDOR }], 'GET /pedidos': [200, PEDIDOS] });
        renderizar(<Pedidos />);
        expect(screen.getByRole('heading', { name: 'Pedidos de los clientes' })).toBeTruthy();
        expect(await screen.findByText('marta@correo.cl')).toBeTruthy();
    });

    it('avisa cuando todavía no hay pedidos', async () => {
        conSesion(CLIENTE);
        simularApi({ 'POST /usuarios/renovar': [200, { token: 'jwt', usuario: CLIENTE }], 'GET /pedidos': [200, []] });
        renderizar(<Pedidos />);
        expect(await screen.findByText('Aún no hay pedidos.')).toBeTruthy();
    });
});
