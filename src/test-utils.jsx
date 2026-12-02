// Ayudas compartidas por las pruebas (no es una prueba ni parte de la app).
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { API_URL } from './api/api';
import { AuthProvider } from './context/AuthContext';

// Usuarios de ejemplo para las pruebas.
export const CLIENTE = { id: 3, nombre: 'Marta Rojas', email: 'marta@correo.cl', rol: 'CLIENTE', descuentoPorcentaje: 50 };
export const VENDEDOR = { id: 2, nombre: 'Vendedor', email: 'vendedor@pasteleria.test', rol: 'VENDEDOR', descuentoPorcentaje: 0 };
export const ADMIN = { id: 1, nombre: 'Administrador', email: 'admin@pasteleria.test', rol: 'ADMIN', descuentoPorcentaje: 0 };

// Simula una sesión guardada en el navegador (como si el usuario ya hubiera iniciado sesión).
export function conSesion(usuario) {
    localStorage.setItem('token', 'token-de-prueba');
    localStorage.setItem('usuario', JSON.stringify(usuario));
}

// Reemplaza fetch por un "doble de prueba": las pruebas no dependen de que el backend esté encendido.
// rutas: { 'GET /productos': [200, [...]], 'POST /pedidos': (url, opciones) => [201, {...}] }
// Devuelve el spy de Jasmine para revisar con qué datos se llamó.
export function simularApi(rutas) {
    return spyOn(window, 'fetch').and.callFake((url, opciones = {}) => {
        const metodo = opciones.method || 'GET';
        const ruta = url.replace(API_URL, '').split('?')[0];
        const definida = rutas[`${metodo} ${ruta}`];
        if (!definida) {
            return Promise.reject(new TypeError(`Sin respuesta simulada para ${metodo} ${ruta}`));
        }
        const [status, cuerpo] = typeof definida === 'function' ? definida(url, opciones) : definida;
        return Promise.resolve(new Response(status === 204 ? null : JSON.stringify(cuerpo), {
            status,
            headers: { 'Content-Type': 'application/json' }
        }));
    });
}

// Espera (hasta 1 segundo) a que se cumpla una condición, por ejemplo que llegue la respuesta del backend.
// En Jasmine un expect() que falla no lanza error, por eso waitFor necesita una condición que lance uno para reintentar.
export function esperar(condicion, descripcion = 'la condición esperada') {
    return waitFor(() => {
        if (!condicion()) throw new Error('No se cumplió: ' + descripcion);
    });
}

// Dibuja un componente con router (para Link/NavLink) y con el contexto de sesión.
export function renderizar(ui, { ruta = '/' } = {}) {
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <AuthProvider>{ui}</AuthProvider>
        </MemoryRouter>
    );
}
