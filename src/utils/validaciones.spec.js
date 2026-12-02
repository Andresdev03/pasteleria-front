import { validarLogin, validarProducto, validarRegistro } from './validaciones';

describe('validarRegistro', () => {
    const validos = {
        nombre: 'Juan Pérez',
        email: 'juan@correo.cl',
        edad: '30',
        password: 'secreto1',
        password2: 'secreto1'
    };

    it('no devuelve errores cuando todos los datos son válidos', () => {
        expect(validarRegistro(validos)).toEqual({});
    });

    it('exige un nombre de al menos 3 caracteres (sin contar espacios)', () => {
        expect(validarRegistro({ ...validos, nombre: 'Jo' }).nombre).toBe('El nombre debe tener al menos 3 caracteres.');
        expect(validarRegistro({ ...validos, nombre: '   ' }).nombre).toBeDefined();
    });

    it('rechaza correos sin @ o sin dominio', () => {
        ['juan', 'juan@', 'juan@correo', 'juan @correo.cl'].forEach(email => {
            expect(validarRegistro({ ...validos, email }).email).toBe('Ingresa un correo electrónico válido.');
        });
    });

    it('rechaza edades vacías, fuera del rango 1 a 120 o con decimales', () => {
        ['', '0', '121', '-5', '2.5'].forEach(edad => {
            expect(validarRegistro({ ...validos, edad }).edad).toBe('Ingresa una edad válida entre 1 y 120.');
        });
        expect(validarRegistro({ ...validos, edad: '1' }).edad).toBeUndefined();
        expect(validarRegistro({ ...validos, edad: '120' }).edad).toBeUndefined();
    });

    it('exige una contraseña de al menos 6 caracteres', () => {
        const errores = validarRegistro({ ...validos, password: '12345', password2: '12345' });
        expect(errores.password).toBe('La contraseña debe tener al menos 6 caracteres.');
    });

    it('detecta cuando las contraseñas no coinciden', () => {
        expect(validarRegistro({ ...validos, password2: 'otra123' }).password2).toBe('Las contraseñas no coinciden.');
    });

    it('marca todos los campos obligatorios cuando el formulario está vacío', () => {
        const errores = validarRegistro({ nombre: '', email: '', edad: '', password: '', password2: '' });
        expect(Object.keys(errores)).toEqual(['nombre', 'email', 'edad', 'password']);
    });
});

describe('validarLogin', () => {
    it('pide correo y contraseña', () => {
        expect(validarLogin({ email: ' ', password: '' })).toEqual({
            email: 'Ingresa tu correo electrónico.',
            password: 'Ingresa tu contraseña.'
        });
    });

    it('acepta datos completos', () => {
        expect(validarLogin({ email: 'a@b.cl', password: 'x' })).toEqual({});
    });
});

describe('validarProducto', () => {
    const valido = { codigo: 'TC003', nombre: 'Torta', categoria: 'Tortas Cuadradas', precio: '45000', stock: '10' };

    it('acepta un producto válido, incluido stock 0', () => {
        expect(validarProducto(valido)).toEqual({});
        expect(validarProducto({ ...valido, stock: '0' })).toEqual({});
    });

    it('exige código, nombre y categoría', () => {
        const errores = validarProducto({ ...valido, codigo: '', nombre: ' ', categoria: '' });
        expect(Object.keys(errores)).toEqual(['codigo', 'nombre', 'categoria']);
    });

    it('rechaza precios menores que 1 o con decimales', () => {
        ['', '0', '-10', '99.5'].forEach(precio => {
            expect(validarProducto({ ...valido, precio }).precio).toBeDefined();
        });
    });

    it('rechaza stock negativo, vacío o con decimales', () => {
        ['', '-1', '1.5'].forEach(stock => {
            expect(validarProducto({ ...valido, stock }).stock).toBeDefined();
        });
    });
});
