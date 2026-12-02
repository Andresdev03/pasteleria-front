import { useState } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { validarRegistro } from '../utils/validaciones';

const VACIO = { nombre: '', email: '', edad: '', codigoPromo: '', password: '', password2: '' };

// Formulario de registro. Los valores de los campos viven en el estado (componente "controlado"):
// cada tecla actualiza "datos" y React vuelve a dibujar el campo con el valor nuevo.
export default function Registro() {
    const { iniciarSesion } = useAuth();
    const [datos, setDatos] = useState(VACIO);
    const [errores, setErrores] = useState({});
    const [exito, setExito] = useState('');
    const [errorGeneral, setErrorGeneral] = useState('');

    function cambiar(e) {
        setDatos({ ...datos, [e.target.name]: e.target.value });
    }

    async function enviar(e) {
        e.preventDefault();
        setExito('');
        setErrorGeneral('');

        // 1) Validación en el front: si hay errores se muestran bajo cada campo y no se envía nada.
        const encontrados = validarRegistro(datos);
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) return;

        // 2) Envío al backend, que vuelve a validar y guarda al usuario con la contraseña cifrada.
        try {
            const sesion = await api('/usuarios/registro', {
                method: 'POST',
                body: JSON.stringify({
                    nombre: datos.nombre.trim(),
                    email: datos.email.trim(),
                    edad: Number(datos.edad),
                    codigoPromo: datos.codigoPromo.trim(),
                    password: datos.password
                })
            });
            iniciarSesion(sesion); // el registro deja la sesión iniciada
            const detalle = sesion.usuario.descuentoPorcentaje > 0
                ? ` Tienes ${sesion.usuario.descuentoPorcentaje} % de descuento en tus compras.`
                : '';
            setExito(`Registro exitoso.${detalle}`);
            setDatos(VACIO);
        } catch (err) {
            // Los errores por campo que manda el backend se muestran bajo cada campo; el resto, como mensaje general.
            if (Object.keys(err.errores).length > 0) {
                setErrores(err.errores);
            } else {
                setErrorGeneral(err.message);
            }
        }
    }

    return (
        <section>
            <h2>Registro de usuarios</h2>
            <p>Regístrate para acceder a descuentos especiales:</p>
            <ul>
                <li>50 % de descuento si eres mayor de 50 años.</li>
                <li>10 % de descuento de por vida con el código <strong>FELICES50</strong>.</li>
            </ul>

            <form id="formulario-registro" onSubmit={enviar} noValidate>
                <div className="row">
                    <Campo id="nombre" etiqueta="Nombre completo:" error={errores.nombre}>
                        <input type="text" id="nombre" name="nombre" value={datos.nombre} onChange={cambiar}
                            required minLength={3} autoComplete="name" placeholder="Ej: Juan Pérez" />
                    </Campo>
                    <Campo id="email" etiqueta="Correo electrónico:" error={errores.email}>
                        <input type="email" id="email" name="email" value={datos.email} onChange={cambiar}
                            required autoComplete="email" placeholder="ejemplo@correo.cl" />
                    </Campo>
                    <Campo id="edad" etiqueta="Edad:" error={errores.edad}>
                        <input type="number" id="edad" name="edad" value={datos.edad} onChange={cambiar}
                            required min={1} max={120} placeholder="Ej: 30" />
                    </Campo>
                    <Campo id="codigoPromo" etiqueta="Código promocional (opcional):" error={errores.codigoPromo}>
                        <input type="text" id="codigoPromo" name="codigoPromo" value={datos.codigoPromo} onChange={cambiar}
                            list="codigos-sugeridos" placeholder="Ej: FELICES50" />
                        <datalist id="codigos-sugeridos">
                            <option value="FELICES50" />
                        </datalist>
                    </Campo>
                    <Campo id="password" etiqueta="Contraseña:" error={errores.password}>
                        <input type="password" id="password" name="password" value={datos.password} onChange={cambiar}
                            required minLength={6} autoComplete="new-password" placeholder="Mínimo 6 caracteres" />
                    </Campo>
                    <Campo id="password2" etiqueta="Repetir contraseña:" error={errores.password2}>
                        <input type="password" id="password2" name="password2" value={datos.password2} onChange={cambiar}
                            required minLength={6} autoComplete="new-password" placeholder="Repite tu contraseña" />
                    </Campo>
                </div>

                <button type="submit">Registrarme</button>
                {exito && <p className="mensaje-exito" role="status">{exito}</p>}
                {errorGeneral && <p className="mensaje-error" role="alert">{errorGeneral}</p>}
            </form>
        </section>
    );
}

// Campo del formulario: etiqueta asociada (htmlFor), el input y el mensaje de error debajo.
function Campo({ id, etiqueta, error, children }) {
    return (
        <div className="col-12 col-md-6 campo">
            <label htmlFor={id}>{etiqueta}</label>
            {children}
            <span className="error" id={`error-${id}`}>{error}</span>
        </div>
    );
}
