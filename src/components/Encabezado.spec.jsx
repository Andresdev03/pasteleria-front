import { fireEvent, screen } from '@testing-library/react';
import { ADMIN, CLIENTE, renderizar, VENDEDOR } from '../test-utils';
import Encabezado from './Encabezado';

describe('Encabezado (menú según la sesión y el rol)', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => localStorage.clear());

    function conUsuario(usuario) {
        localStorage.setItem('usuario', JSON.stringify(usuario));
    }

    it('sin sesión muestra Registro e Iniciar sesión', () => {
        renderizar(<Encabezado />);
        expect(screen.getByRole('link', { name: 'Registro' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeTruthy();
        expect(screen.queryByRole('link', { name: 'Productos' })).toBeNull();
    });

    it('el cliente ve "Mis pedidos" y "Salir" con su nombre, pero no el panel de productos', () => {
        conUsuario(CLIENTE);
        renderizar(<Encabezado />);
        expect(screen.getByRole('link', { name: 'Mis pedidos' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Salir (Marta)' })).toBeTruthy();
        expect(screen.queryByRole('link', { name: 'Productos' })).toBeNull();
        expect(screen.queryByRole('link', { name: 'Registro' })).toBeNull();
    });

    it('el vendedor y el administrador ven "Pedidos" y "Productos"', () => {
        [VENDEDOR, ADMIN].forEach(usuario => {
            conUsuario(usuario);
            const { unmount } = renderizar(<Encabezado />);
            expect(screen.getByRole('link', { name: 'Pedidos' })).toBeTruthy();
            expect(screen.getByRole('link', { name: 'Productos' })).toBeTruthy();
            unmount();
        });
    });

    it('"Salir" cierra la sesión y vuelve a mostrar "Iniciar sesión"', () => {
        conUsuario(CLIENTE);
        renderizar(<Encabezado />);
        fireEvent.click(screen.getByRole('link', { name: 'Salir (Marta)' }));
        expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeTruthy();
        expect(localStorage.getItem('usuario')).toBeNull();
    });
});
