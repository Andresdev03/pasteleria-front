import { fireEvent, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { ADMIN, CLIENTE, renderizar, simularApi, VENDEDOR } from '../test-utils';
import Login from './Login';

describe('Login (inicio de sesión con JWT)', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => localStorage.clear());

    function dibujar() {
        renderizar(
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/catalogo" element={<p>Página del catálogo</p>} />
                <Route path="/admin/productos" element={<p>Panel de productos</p>} />
            </Routes>,
            { ruta: '/login' }
        );
    }

    function ingresar(email, password) {
        fireEvent.change(screen.getByLabelText(/Correo electrónico/), { target: { value: email } });
        fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: password } });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    }

    it('pide correo y contraseña antes de llamar al backend', () => {
        const fetchSpy = spyOn(window, 'fetch');
        dibujar();
        ingresar('', '');
        expect(document.getElementById('error-email').textContent).toBe('Ingresa tu correo electrónico.');
        expect(document.getElementById('error-password').textContent).toBe('Ingresa tu contraseña.');
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('muestra el mensaje del servidor si las credenciales son incorrectas', async () => {
        simularApi({ 'POST /usuarios/login': [401, { mensaje: 'Correo o contraseña incorrectos.', errores: {} }] });
        dibujar();
        ingresar('admin@pasteleria.test', 'mala');
        expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();
        expect(localStorage.getItem('token')).toBeNull();
    });

    it('guarda el token y lleva al cliente al catálogo', async () => {
        simularApi({ 'POST /usuarios/login': [200, { token: 'jwt-cliente', usuario: CLIENTE }] });
        dibujar();
        ingresar('marta@correo.cl', 'secreto1');
        expect(await screen.findByText('Página del catálogo')).toBeTruthy();
        expect(localStorage.getItem('token')).toBe('jwt-cliente');
    });

    it('lleva al administrador al panel de productos', async () => {
        simularApi({ 'POST /usuarios/login': [200, { token: 'jwt-admin', usuario: ADMIN }] });
        dibujar();
        ingresar(ADMIN.email, 'admin2026');
        expect(await screen.findByText('Panel de productos')).toBeTruthy();
    });

    it('lleva al vendedor al panel de productos', async () => {
        simularApi({ 'POST /usuarios/login': [200, { token: 'jwt-vendedor', usuario: VENDEDOR }] });
        dibujar();
        ingresar(VENDEDOR.email, 'vendedor2026');
        expect(await screen.findByText('Panel de productos')).toBeTruthy();
    });
});
