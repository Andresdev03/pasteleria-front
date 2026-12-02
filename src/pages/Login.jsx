import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { validarLogin } from '../utils/validaciones';

export default function Login() {
    const { iniciarSesion } = useAuth();
    const navegar = useNavigate();
    const [datos, setDatos] = useState({ email: '', password: '' });
    const [errores, setErrores] = useState({});
    const [errorGeneral, setErrorGeneral] = useState('');

    function cambiar(e) {
        setDatos({ ...datos, [e.target.name]: e.target.value });
    }

    async function enviar(e) {
        e.preventDefault();
        setErrorGeneral('');

        const encontrados = validarLogin(datos);
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) return;

        try {
            // El backend devuelve { token, usuario }: el token se guarda y se envía en cada petición siguiente.
            const sesion = await api('/usuarios/login', {
                method: 'POST',
                body: JSON.stringify({ email: datos.email.trim(), password: datos.password })
            });
            iniciarSesion(sesion);
            // Cada rol llega a la pantalla que más usa.
            const rol = sesion.usuario.rol;
            navegar(rol === 'ADMIN' || rol === 'VENDEDOR' ? '/admin/productos' : '/catalogo');
        } catch (err) {
            setErrorGeneral(err.message);
        }
    }

    return (
        <section>
            <h2>Iniciar sesión</h2>
            <p>Ingresa con tu cuenta para confirmar compras y ver tus pedidos y descuentos.</p>

            <form id="formulario-login" onSubmit={enviar} noValidate>
                <div className="campo">
                    <label htmlFor="email">Correo electrónico:</label>
                    <input type="email" id="email" name="email" value={datos.email} onChange={cambiar}
                        required autoComplete="email" placeholder="ejemplo@correo.cl" />
                    <span className="error" id="error-email">{errores.email}</span>
                </div>

                <div className="campo">
                    <label htmlFor="password">Contraseña:</label>
                    <input type="password" id="password" name="password" value={datos.password} onChange={cambiar}
                        required autoComplete="current-password" placeholder="Tu contraseña" />
                    <span className="error" id="error-password">{errores.password}</span>
                </div>

                <button type="submit">Ingresar</button>
                {errorGeneral && <p className="mensaje-error" role="alert">{errorGeneral}</p>}
            </form>

            <p className="mt-3">¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>.</p>
        </section>
    );
}
