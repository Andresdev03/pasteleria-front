import { createContext, useContext, useEffect, useState } from 'react';
import { api, borrarSesion, guardarSesion, obtenerSesion } from '../api/api';

// Contexto de autenticación: deja disponible el usuario con sesión para cualquier componente (useAuth()).
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // Estado inicial: el usuario guardado en localStorage (si existe), para no perder la sesión al recargar.
    const [usuario, setUsuario] = useState(() => obtenerSesion().usuario);

    useEffect(() => {
        // Si el backend responde 401 en cualquier llamada, api.js avisa con este evento y se cierra la sesión.
        const alExpirar = () => setUsuario(null);
        window.addEventListener('sesion-expirada', alExpirar);

        // Al cargar (o recargar) la página se renueva el token: así la sesión sigue activa con un token nuevo,
        // y si el token guardado ya venció o fue alterado, el backend responde 401 y la sesión se cierra.
        if (obtenerSesion().token) {
            api('/usuarios/renovar', { method: 'POST' })
                .then(sesion => {
                    guardarSesion(sesion.token, sesion.usuario);
                    setUsuario(sesion.usuario);
                })
                .catch(() => {
                    // Si fue 401, api.js ya cerró la sesión. Si el servidor no responde, se mantiene la sesión guardada.
                });
        }

        return () => window.removeEventListener('sesion-expirada', alExpirar);
    }, []);

    // Recibe la respuesta de login o registro: { token, usuario }.
    function iniciarSesion(sesion) {
        guardarSesion(sesion.token, sesion.usuario);
        setUsuario(sesion.usuario);
    }

    function cerrarSesion() {
        borrarSesion();
        setUsuario(null);
    }

    return (
        <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
