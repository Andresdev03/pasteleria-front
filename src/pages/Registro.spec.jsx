import { fireEvent, screen } from '@testing-library/react';
import { renderizar, simularApi } from '../test-utils';
import Registro from './Registro';

describe('Registro (formulario con validación)', () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => localStorage.clear());

    function escribir(etiqueta, valor) {
        fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
    }

    function completarFormulario() {
        escribir(/Nombre completo/, 'Marta Rojas');
        escribir(/Correo electrónico/, 'marta@correo.cl');
        escribir(/Edad/, '55');
        escribir(/^Contraseña/, 'secreto1');
        escribir(/Repetir contraseña/, 'secreto1');
    }

    it('cada campo tiene su etiqueta asociada y los atributos de ayuda (autocompletar y sugerencias)', () => {
        renderizar(<Registro />);
        expect(screen.getByLabelText(/Correo electrónico/).getAttribute('autocomplete')).toBe('email');
        expect(screen.getByLabelText(/^Contraseña/).getAttribute('autocomplete')).toBe('new-password');
        expect(screen.getByLabelText(/Código promocional/).getAttribute('list')).toBe('codigos-sugeridos');
    });

    it('con el formulario vacío muestra los errores bajo cada campo y no llama al backend', () => {
        const fetchSpy = spyOn(window, 'fetch');
        renderizar(<Registro />);
        fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));

        expect(document.getElementById('error-nombre').textContent).toBe('El nombre debe tener al menos 3 caracteres.');
        expect(document.getElementById('error-email').textContent).toBe('Ingresa un correo electrónico válido.');
        expect(document.getElementById('error-edad').textContent).toBe('Ingresa una edad válida entre 1 y 120.');
        expect(document.getElementById('error-password').textContent).toBe('La contraseña debe tener al menos 6 caracteres.');
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('avisa si las contraseñas no coinciden', () => {
        renderizar(<Registro />);
        completarFormulario();
        escribir(/Repetir contraseña/, 'otra123');
        fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
        expect(document.getElementById('error-password2').textContent).toBe('Las contraseñas no coinciden.');
    });

    it('registra al usuario, deja la sesión iniciada y muestra su descuento', async () => {
        const fetchSpy = simularApi({
            'POST /usuarios/registro': [201, {
                token: 'jwt-nuevo',
                usuario: { id: 5, nombre: 'Marta Rojas', email: 'marta@correo.cl', rol: 'CLIENTE', descuentoPorcentaje: 50 }
            }]
        });
        renderizar(<Registro />);
        completarFormulario();
        fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));

        expect(await screen.findByText('Registro exitoso. Tienes 50 % de descuento en tus compras.')).toBeTruthy();
        expect(localStorage.getItem('token')).toBe('jwt-nuevo');
        const enviado = JSON.parse(fetchSpy.calls.mostRecent().args[1].body);
        expect(enviado).toEqual({ nombre: 'Marta Rojas', email: 'marta@correo.cl', edad: 55, codigoPromo: '', password: 'secreto1' });
    });

    it('muestra bajo el campo correspondiente el error que devuelve el backend', async () => {
        simularApi({
            'POST /usuarios/registro': [409, { mensaje: 'Ese correo ya está registrado.', errores: { email: 'Ese correo ya está registrado.' } }]
        });
        renderizar(<Registro />);
        completarFormulario();
        fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));

        expect(await screen.findByText('Ese correo ya está registrado.')).toBeTruthy();
        expect(document.getElementById('error-email').textContent).toBe('Ese correo ya está registrado.');
    });

    it('muestra un mensaje general si el backend no responde', async () => {
        spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
        renderizar(<Registro />);
        completarFormulario();
        fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
        expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeTruthy();
    });
});
