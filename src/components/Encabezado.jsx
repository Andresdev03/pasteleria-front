import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Encabezado con el menú. Los enlaces cambian según haya sesión y según el rol del usuario.
export default function Encabezado() {
    const { usuario, cerrarSesion } = useAuth();
    const esPersonal = usuario && (usuario.rol === 'ADMIN' || usuario.rol === 'VENDEDOR');

    return (
        <header>
            <h1>Pastelería 1000 Sabores</h1>
            <nav>
                <NavLink to="/">Inicio</NavLink>
                <NavLink to="/catalogo">Catálogo</NavLink>
                {!usuario && <NavLink to="/registro">Registro</NavLink>}
                {usuario && <NavLink to="/pedidos">{esPersonal ? 'Pedidos' : 'Mis pedidos'}</NavLink>}
                {esPersonal && <NavLink to="/admin/productos">Productos</NavLink>}
                {usuario
                    ? <Link to="/" onClick={cerrarSesion}>Salir ({usuario.nombre.split(' ')[0]})</Link>
                    : <NavLink to="/login">Iniciar sesión</NavLink>}
            </nav>
        </header>
    );
}
