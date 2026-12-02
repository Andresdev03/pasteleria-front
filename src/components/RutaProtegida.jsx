import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protege una página del front según la sesión y el rol.
// Props:
//   roles: lista de roles que pueden entrar (por ejemplo ['ADMIN', 'VENDEDOR']). Si no se indica, basta con tener sesión.
//   children: la página a mostrar si el usuario tiene permiso.
// Esto solo evita mostrar pantallas que no corresponden; la protección real de los datos está en el backend (SecurityConfig).
export default function RutaProtegida({ roles, children }) {
    const { usuario } = useAuth();

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(usuario.rol)) {
        return (
            <section>
                <h2>Acceso denegado</h2>
                <p className="mensaje-error">No tienes permiso para ver esta página.</p>
            </section>
        );
    }

    return children;
}
