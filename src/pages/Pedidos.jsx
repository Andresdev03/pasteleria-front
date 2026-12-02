import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { formatoPesos } from '../utils/formato';

// Historial de pedidos. El backend decide qué devuelve según el token:
// el cliente recibe solo los suyos; el administrador y el vendedor reciben todos.
export default function Pedidos() {
    const { usuario } = useAuth();
    const esPersonal = usuario.rol === 'ADMIN' || usuario.rol === 'VENDEDOR';
    const [pedidos, setPedidos] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api('/pedidos')
            .then(setPedidos)
            .catch(e => setError(e.message));
    }, []);

    return (
        <section id="mis-pedidos">
            <h2>{esPersonal ? 'Pedidos de los clientes' : 'Mis pedidos'}</h2>

            {error && <p className="mensaje-error">{error}</p>}
            {!error && pedidos === null && <p>Cargando pedidos...</p>}
            {pedidos && pedidos.length === 0 && <p>Aún no hay pedidos.</p>}

            {pedidos && pedidos.length > 0 && (
                <div className="table-responsive">
                    <table className="table table-striped tabla">
                        <thead>
                            <tr>
                                <th>N°</th>
                                <th>Fecha</th>
                                {esPersonal && <th>Cliente</th>}
                                <th>Productos</th>
                                <th>Descuento</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pedidos.map(p => (
                                <tr key={p.id}>
                                    <td>#{p.id}</td>
                                    <td>{p.fecha ? new Date(p.fecha).toLocaleString('es-CL') : ''}</td>
                                    {esPersonal && <td>{p.cliente}</td>}
                                    <td>{p.items.map(i => `${i.nombre} (x${i.cantidad})`).join(', ')}</td>
                                    <td>{p.porcentajeDescuento > 0 ? `${p.porcentajeDescuento} %` : '-'}</td>
                                    <td>${formatoPesos(p.total)} CLP</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
