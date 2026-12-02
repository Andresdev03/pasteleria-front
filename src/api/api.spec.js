import { simularApi } from '../test-utils';
import { api, API_URL, borrarSesion, ErrorApi, guardarSesion, obtenerSesion } from './api';

describe('api (comunicación con el backend)', () => {
    beforeEach(() => localStorage.clear());

    it('devuelve el JSON de una respuesta exitosa', async () => {
        simularApi({ 'GET /productos/categorias': [200, ['Tortas Cuadradas']] });
        expect(await api('/productos/categorias')).toEqual(['Tortas Cuadradas']);
    });

    it('envía el token JWT en el header Authorization cuando hay sesión', async () => {
        guardarSesion('abc.def.ghi', { id: 1 });
        const fetchSpy = simularApi({ 'GET /pedidos': [200, []] });
        await api('/pedidos');
        const [url, opciones] = fetchSpy.calls.mostRecent().args;
        expect(url).toBe(API_URL + '/pedidos');
        expect(opciones.headers.Authorization).toBe('Bearer abc.def.ghi');
    });

    it('no envía Authorization si no hay sesión, y sí Content-Type cuando hay cuerpo', async () => {
        const fetchSpy = simularApi({ 'POST /usuarios/login': [200, {}] });
        await api('/usuarios/login', { method: 'POST', body: '{}' });
        const opciones = fetchSpy.calls.mostRecent().args[1];
        expect(opciones.headers.Authorization).toBeUndefined();
        expect(opciones.headers['Content-Type']).toBe('application/json');
    });

    it('lanza ErrorApi con el mensaje, el código y los errores por campo del servidor', async () => {
        simularApi({ 'POST /usuarios/registro': [409, { mensaje: 'Ese correo ya está registrado.', errores: { email: 'Ese correo ya está registrado.' } }] });
        try {
            await api('/usuarios/registro', { method: 'POST', body: '{}' });
            fail('debió lanzar un error');
        } catch (e) {
            expect(e instanceof ErrorApi).toBeTrue();
            expect(e.message).toBe('Ese correo ya está registrado.');
            expect(e.estado).toBe(409);
            expect(e.errores.email).toBe('Ese correo ya está registrado.');
        }
    });

    it('con sesión, un 401 cierra la sesión y avisa a la app con el evento "sesion-expirada"', async () => {
        guardarSesion('token-vencido', { id: 1 });
        simularApi({ 'GET /pedidos': [401, { mensaje: 'Debes iniciar sesión.' }] });
        const escuchador = jasmine.createSpy('escuchador');
        window.addEventListener('sesion-expirada', escuchador);

        await expectAsync(api('/pedidos')).toBeRejectedWithError(ErrorApi, 'Tu sesión expiró. Inicia sesión nuevamente.');
        expect(obtenerSesion().token).toBeNull();
        expect(escuchador).toHaveBeenCalled();
        window.removeEventListener('sesion-expirada', escuchador);
    });

    it('devuelve null cuando la respuesta es 204 (sin contenido)', async () => {
        simularApi({ 'DELETE /productos/TC001': [204] });
        expect(await api('/productos/TC001', { method: 'DELETE' })).toBeNull();
    });

    it('avisa con un mensaje claro si el backend no está encendido', async () => {
        spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
        await expectAsync(api('/productos')).toBeRejectedWithError(ErrorApi, /No se pudo conectar con el servidor/);
    });
});

describe('Sesión en localStorage', () => {
    beforeEach(() => localStorage.clear());

    it('guarda, lee y borra el token y el usuario', () => {
        guardarSesion('t1', { id: 7, nombre: 'Ana' });
        expect(obtenerSesion()).toEqual({ token: 't1', usuario: { id: 7, nombre: 'Ana' } });
        borrarSesion();
        expect(obtenerSesion()).toEqual({ token: null, usuario: null });
    });

    it('si el usuario guardado está corrupto, lo trata como sin sesión', () => {
        localStorage.setItem('usuario', '{no es json');
        expect(obtenerSesion().usuario).toBeNull();
    });
});
