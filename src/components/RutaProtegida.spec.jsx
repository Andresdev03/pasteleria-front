import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ADMIN, CLIENTE, VENDEDOR } from '../test-utils';
import RutaProtegida from './RutaProtegida';

// Se guarda solo el usuario (sin token) para que el contexto no llame al backend.
function dibujar(usuario, roles) {
    localStorage.clear();
    if (usuario) localStorage.setItem('usuario', JSON.stringify(usuario));
    render(
        <MemoryRouter initialEntries={['/privada']}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<p>Pantalla de login</p>} />
                    <Route path="/privada" element={<RutaProtegida roles={roles}><p>Contenido privado</p></RutaProtegida>} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>
    );
}

describe('RutaProtegida (restricción de acceso en el front)', () => {
    afterEach(() => localStorage.clear());

    it('sin sesión redirige al inicio de sesión', () => {
        dibujar(null, ['ADMIN']);
        expect(screen.getByText('Pantalla de login')).toBeTruthy();
        expect(screen.queryByText('Contenido privado')).toBeNull();
    });

    it('con un rol no permitido muestra "Acceso denegado"', () => {
        dibujar(CLIENTE, ['ADMIN', 'VENDEDOR']);
        expect(screen.getByText('Acceso denegado')).toBeTruthy();
        expect(screen.queryByText('Contenido privado')).toBeNull();
    });

    it('con un rol permitido muestra el contenido (administrador y vendedor)', () => {
        dibujar(ADMIN, ['ADMIN', 'VENDEDOR']);
        expect(screen.getByText('Contenido privado')).toBeTruthy();
    });

    it('el vendedor también entra a las páginas de personal', () => {
        dibujar(VENDEDOR, ['ADMIN', 'VENDEDOR']);
        expect(screen.getByText('Contenido privado')).toBeTruthy();
    });

    it('si no se indican roles, basta con tener sesión', () => {
        dibujar(CLIENTE);
        expect(screen.getByText('Contenido privado')).toBeTruthy();
    });
});
