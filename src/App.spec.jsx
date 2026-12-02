import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { ADMIN, conSesion, simularApi } from './test-utils';

function abrir(ruta) {
    render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

describe('App (rutas)', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => localStorage.clear());

    it('muestra la página de inicio con su imagen, encabezado y pie de página', () => {
        abrir('/');
        expect(screen.getByRole('heading', { name: 'Celebrando 50 años de dulzura' })).toBeTruthy();
        expect(screen.getByRole('img', { name: /Torta de tres pisos/ })).toBeTruthy();
        expect(screen.getByRole('banner')).toBeTruthy();      // <header>
        expect(screen.getByRole('contentinfo')).toBeTruthy(); // <footer>
    });

    it('sin sesión, la página de productos lleva al inicio de sesión', () => {
        abrir('/admin/productos');
        expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
    });

    it('sin sesión, la página de pedidos también lleva al inicio de sesión', () => {
        abrir('/pedidos');
        expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
    });

    it('el administrador entra a la página de productos', async () => {
        conSesion(ADMIN);
        simularApi({ 'POST /usuarios/renovar': [200, { token: 'jwt', usuario: ADMIN }], 'GET /productos': [200, []] });
        abrir('/admin/productos');
        expect(await screen.findByRole('heading', { name: 'Nuevo producto' })).toBeTruthy();
    });

    it('muestra "Página no encontrada" en una ruta que no existe', () => {
        abrir('/no-existe');
        expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeTruthy();
    });
});
