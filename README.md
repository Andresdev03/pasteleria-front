# Pastelería 1000 Sabores · Frontend

Tienda online de la Pastelería 1000 Sabores (asignatura Desarrollo FullStack II, DSY1104).
Frontend en **React + Vite + Bootstrap** que consume la API REST del backend (`pasteleria-backend`, Spring Boot + MySQL).

## Funcionalidades

- **Catálogo** con búsqueda por nombre y filtro por categoría (datos desde la API).
- **Carrito** guardado en el navegador; el backend calcula subtotal, descuento y total.
- **Registro e inicio de sesión** con validación de formularios en JavaScript y **token JWT**.
- **Sesión persistente**: al recargar la página, el token se renueva y la sesión sigue activa.
- **Roles**:
  - Cliente: compra y ve **Mis pedidos**.
  - Vendedor: ve productos, stock y todos los pedidos (**solo lectura, no modifica stock**).
  - Administrador: mantenedor de productos (crear, editar precio y stock, eliminar) y todos los pedidos.
- **Diseño responsivo** con la grilla de Bootstrap, manteniendo la identidad visual original (`src/styles.css`).

## Ejecutar

Requisitos: Node.js 20.19 o superior (recomendado 22 LTS) y el backend encendido en `http://localhost:8080`.

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`. La guía paso a paso para Windows está en `GUIA_EJECUTAR_PROYECTO.md` (documentación de la entrega).

Si el backend corre en otra dirección, cambiar `API_URL` al inicio de `src/api/api.js`.

## Pruebas unitarias (Jasmine + Karma)

```bash
npm test
```

Ejecuta 88 pruebas en Chrome sin ventana y genera el reporte de cobertura en `coverage/html/index.html`. Detalle en `GUIA_EJECUTAR_TESTS.md`.

## Usuarios de prueba

| Perfil | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@pasteleria.test` | `admin2026` |
| Vendedor | `vendedor@pasteleria.test` | `vendedor2026` |
| Cliente | el que se cree en Registro | la que elija |

## Estructura

```
src/
├── main.jsx               Punto de entrada: Bootstrap, estilos y router
├── App.jsx                Rutas de la aplicación (públicas y protegidas por rol)
├── styles.css             Estilos propios (los mismos del sitio anterior)
├── api/api.js             fetch al backend, token JWT y sesión en localStorage
├── context/AuthContext.jsx Sesión compartida: usuario, iniciar y cerrar sesión, renovación del token
├── hooks/useCarrito.js    Estado del carrito guardado en localStorage
├── utils/                 Validaciones de formularios, operaciones del carrito y formato de precios
├── components/            Encabezado, PiePagina, ProductoCard, Carrito, RutaProtegida
├── pages/                 Inicio, Catalogo, Registro, Login, Pedidos, AdminProductos
└── **/*.spec.js(x)        Pruebas unitarias (Jasmine)
```

## Tecnologías

React 19, React Router 7, Bootstrap 5, Vite 8, Jasmine, Karma, Testing Library, Git y GitHub.
