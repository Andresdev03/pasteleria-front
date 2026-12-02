// Validaciones de los formularios. Cada función recibe los datos y devuelve un objeto con un mensaje
// por cada campo con error, por ejemplo { email: 'Ingresa un correo electrónico válido.' }.
// Si el objeto viene vacío, los datos son válidos.
// Las mismas reglas se vuelven a validar en el backend: el front valida para avisar rápido al usuario,
// el back valida para que nadie pueda saltarse las reglas.

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarRegistro({ nombre, email, edad, password, password2 }) {
    const errores = {};

    if (!nombre || nombre.trim().length < 3) {
        errores.nombre = 'El nombre debe tener al menos 3 caracteres.';
    }
    if (!RE_EMAIL.test((email || '').trim())) {
        errores.email = 'Ingresa un correo electrónico válido.';
    }
    const edadNum = Number(edad);
    if (edad === '' || edad === undefined || !Number.isInteger(edadNum) || edadNum < 1 || edadNum > 120) {
        errores.edad = 'Ingresa una edad válida entre 1 y 120.';
    }
    if (!password || password.length < 6) {
        errores.password = 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (password !== password2) {
        errores.password2 = 'Las contraseñas no coinciden.';
    }
    // El código promocional lo valida el backend (así la regla vive en un solo lugar).
    return errores;
}

export function validarLogin({ email, password }) {
    const errores = {};
    if (!email || !email.trim()) {
        errores.email = 'Ingresa tu correo electrónico.';
    }
    if (!password) {
        errores.password = 'Ingresa tu contraseña.';
    }
    return errores;
}

export function validarProducto({ codigo, nombre, categoria, precio, stock }) {
    const errores = {};
    if (!codigo || !codigo.trim()) {
        errores.codigo = 'El código es obligatorio.';
    }
    if (!nombre || !nombre.trim()) {
        errores.nombre = 'El nombre es obligatorio.';
    }
    if (!categoria || !categoria.trim()) {
        errores.categoria = 'La categoría es obligatoria.';
    }
    const precioNum = Number(precio);
    if (precio === '' || !Number.isInteger(precioNum) || precioNum < 1) {
        errores.precio = 'El precio debe ser un número entero mayor que 0.';
    }
    const stockNum = Number(stock);
    if (stock === '' || !Number.isInteger(stockNum) || stockNum < 0) {
        errores.stock = 'El stock debe ser un número entero igual o mayor que 0.';
    }
    return errores;
}
