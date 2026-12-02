import { Route, Routes } from 'react-router-dom';
import Encabezado from './components/Encabezado';
import PiePagina from './components/PiePagina';
import RutaProtegida from './components/RutaProtegida';
import { AuthProvider } from './context/AuthContext';
import AdminProductos from './pages/AdminProductos';
import Catalogo from './pages/Catalogo';
import Inicio from './pages/Inicio';
import Login from './pages/Login';
import Pedidos from './pages/Pedidos';
import Registro from './pages/Registro';

// Estructura de la aplicación: encabezado, la página que corresponde a la URL y pie de página.
// Las rutas protegidas solo se muestran con sesión y con el rol indicado.
export default function App() {
    return (
        <AuthProvider>
            <Encabezado />
            <main>
                <Routes>
                    <Route path="/" element={<Inicio />} />
                    <Route path="/catalogo" element={<Catalogo />} />
                    <Route path="/registro" element={<Registro />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/pedidos" element={
                        <RutaProtegida><Pedidos /></RutaProtegida>
                    } />
                    <Route path="/admin/productos" element={
                        <RutaProtegida roles={['ADMIN', 'VENDEDOR']}><AdminProductos /></RutaProtegida>
                    } />
                    <Route path="*" element={<section><h2>Página no encontrada</h2></section>} />
                </Routes>
            </main>
            <PiePagina />
        </AuthProvider>
    );
}
