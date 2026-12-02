import { act, render, screen } from '@testing-library/react';
import { CLIENTE, conSesion, esperar, simularApi } from '../test-utils';
import { AuthProvider, useAuth } from './AuthContext';

// Componente mínimo que muestra quién tiene la sesión, para observar el contexto.
function QuienSoy() {
    const { usuario } = useAuth();
    return <p>{usuario ? `Sesión de ${usuario.nombre}` : 'Sin sesión'}</p>;
}

function dibujar() {
    render(<AuthProvider><QuienSoy /></AuthProvider>);
}

describe('AuthContext (sesión que se mantiene al recargar)', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => localStorage.clear());

    it('sin datos guardados no hay sesión y no llama al backend', () => {
        const fetchSpy = spyOn(window, 'fetch');
        dibujar();
        expect(screen.getByText('Sin sesión')).toBeTruthy();
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('al recargar la página recupera la sesión y renueva el token', async () => {
        conSesion(CLIENTE);
        const fetchSpy = simularApi({ 'POST /usuarios/renovar': [200, { token: 'token-renovado', usuario: CLIENTE }] });
        dibujar();
        expect(screen.getByText('Sesión de Marta Rojas')).toBeTruthy();
        await esperar(() => localStorage.getItem('token') === 'token-renovado', 'token renovado');
        expect(localStorage.getItem('token')).toBe('token-renovado');
        expect(fetchSpy.calls.mostRecent().args[1].headers.Authorization).toBe('Bearer token-de-prueba');
    });

    it('si el token guardado ya no es válido (401), cierra la sesión', async () => {
        conSesion(CLIENTE);
        simularApi({ 'POST /usuarios/renovar': [401, { mensaje: 'Debes iniciar sesión.' }] });
        dibujar();
        expect(await screen.findByText('Sin sesión')).toBeTruthy();
        expect(localStorage.getItem('token')).toBeNull();
    });

    it('si el backend no responde, mantiene la sesión guardada', async () => {
        conSesion(CLIENTE);
        const fetchSpy = spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
        dibujar();
        await esperar(() => fetchSpy.calls.count() > 0, 'intento de renovar');
        await new Promise(r => setTimeout(r, 50)); // deja terminar el intento fallido
        expect(screen.getByText('Sesión de Marta Rojas')).toBeTruthy();
    });

    it('cierra la sesión cuando otra llamada avisa "sesion-expirada"', async () => {
        localStorage.setItem('usuario', JSON.stringify(CLIENTE)); // sin token: no se renueva
        dibujar();
        act(() => window.dispatchEvent(new Event('sesion-expirada')));
        expect(screen.getByText('Sin sesión')).toBeTruthy();
    });
});
