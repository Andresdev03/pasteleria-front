// URL base del backend (Spring Boot). Si el backend corre en otro lugar, solo hay que cambiar esta línea.
export const API_URL = 'http://localhost:8080/api';

// Error con el mensaje que devolvió el servidor y, si corresponde, el detalle por campo del formulario.
export class ErrorApi extends Error {
    constructor(mensaje, estado, errores) {
        super(mensaje);
        this.estado = estado;
        this.errores = errores || {};
    }
}

// ---------------------------------------------------------------------------
// Sesión: el token JWT y los datos del usuario se guardan en localStorage,
// así la sesión sigue activa aunque se recargue la página.
// ---------------------------------------------------------------------------

export function obtenerSesion() {
    let usuario = null;
    try {
        usuario = JSON.parse(localStorage.getItem('usuario'));
    } catch (e) {
        // Dato corrupto en localStorage: se trata como sin sesión.
    }
    return { token: localStorage.getItem('token'), usuario };
}

export function guardarSesion(token, usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
}

export function borrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
}

// ---------------------------------------------------------------------------
// Comunicación con el backend (REST + JSON)
// ---------------------------------------------------------------------------

// Llama al backend y devuelve el JSON. Si hay sesión, envía el token en el header Authorization.
// Si algo falla, lanza un ErrorApi con un mensaje para mostrar al usuario.
export async function api(ruta, opciones = {}) {
    const headers = {};
    if (opciones.body) headers['Content-Type'] = 'application/json';
    const { token } = obtenerSesion();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let respuesta;
    try {
        respuesta = await fetch(API_URL + ruta, { ...opciones, headers });
    } catch (e) {
        throw new ErrorApi('No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.', 0);
    }

    if (respuesta.status === 204) return null;

    let cuerpo = null;
    try {
        cuerpo = await respuesta.json();
    } catch (e) {
        // La respuesta no traía JSON
    }

    if (!respuesta.ok) {
        // Token vencido o inválido: se cierra la sesión y se avisa a la app (AuthContext escucha este evento).
        if (respuesta.status === 401 && token && ruta !== '/usuarios/login') {
            borrarSesion();
            window.dispatchEvent(new Event('sesion-expirada'));
            throw new ErrorApi('Tu sesión expiró. Inicia sesión nuevamente.', 401);
        }
        throw new ErrorApi(
            (cuerpo && cuerpo.mensaje) || 'Ocurrió un error inesperado en el servidor.',
            respuesta.status,
            cuerpo && cuerpo.errores
        );
    }
    return cuerpo;
}
