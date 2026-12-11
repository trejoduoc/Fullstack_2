# Ficha técnica explícita — Nomadico Outdoor

**Versión documentada:** aplicación fullstack del examen transversal. La versión frontend vigente es `codigo/frontend`; el directorio raíz `frontend/` conserva archivos del prototipo anterior y no es el que se debe iniciar para probar la integración.

## 1. Resumen y tecnologías

Nomadico Outdoor es una tienda de equipamiento para actividades al aire libre. La aplicación separa la interfaz, la API y la persistencia para que el catálogo y su administración trabajen con datos del servidor.

| Área | Tecnología / ubicación | Función |
| --- | --- | --- |
| Interfaz web | React 19, React Router, React-Bootstrap y Bootstrap 5 en `codigo/frontend/` | Catálogo, detalle, carrito, contacto e ingreso al panel administrador. |
| Desarrollo frontend | Webpack 5 y Babel; servidor en `http://localhost:5173` | Compila JSX y CSS, sirve la SPA y abre un proxy `/api` hacia el backend. |
| Cliente HTTP | Axios, `src/api/axiosConfig.js` | Envía solicitudes JSON, conserva cookies de sesión y adjunta el token CSRF a las escrituras. |
| Backend | Java 17 y Spring Boot 4 en `codigo/backend/` | Expone endpoints REST, valida datos y protege las operaciones administrativas. |
| Persistencia | Spring Data JPA, Hibernate y SQLite | Guarda los productos en un archivo de base de datos dentro del volumen Docker. |
| Ejecución | Docker Compose, servicio `backend` | Expone la API en el puerto `8080`; el volumen `nomadico-data` conserva SQLite al recrear el contenedor. |
| Pruebas | Jest en frontend; Spring Boot/MVC en backend | Pruebas de componentes/servicios y pruebas de integración HTTP. |

## 2. Estructura principal

```text
Nomadico Outdoor
├── README.md                         # Arranque, rutas y entregables
├── docker-compose.yml                # Backend, puertos, variables y volumen SQLite
├── .env.example                      # Variables locales de ejemplo; cambiar contraseña
├── codigo/
│   ├── frontend/                     # Frontend vigente (usar esta carpeta)
│   │   ├── src/components/            # Pantallas y componentes React
│   │   ├── src/api/axiosConfig.js     # Cliente HTTP, cookies y token CSRF
│   │   ├── src/services/              # ProductService y AuthService
│   │   ├── src/__tests__/             # Pruebas Jest y pruebas de componentes
│   │   └── webpack.config.js          # Puerto 5173 y proxy hacia el backend
│   └── backend/
│       ├── src/main/java/             # Controladores, servicio, entidad y seguridad
│       ├── src/main/resources/        # Configuración de Spring y SQLite
│       └── Dockerfile                 # Construye y ejecuta la API
├── frontend/                          # Prototipo anterior; no usar para esta demo
└── bitacora/especificacion_tecnica.md # Esta ficha técnica
```

## 3. Diagrama de árbol: petición de catálogo y escritura administrativa

```text
Persona usuaria
└── Navegador (React, http://localhost:5173)
    ├── Catálogo / detalle
    │   └── ProductService.getAll() / getById()
    │       └── Axios: GET /api/products[/{id}]
    │           └── Proxy Webpack → http://localhost:8080
    │               └── ProductController
    │                   └── ProductService (backend)
    │                       └── ProductRepository + JPA
    │                           └── SQLite (volumen Docker nomadico-data)
    ├── Panel de administración
    │   └── Login + cookie de sesión + token CSRF
    │       └── POST /api/products, PUT /api/products/{id}, DELETE /api/products/{id}
    │           └── Spring Security exige sesión ADMIN y token CSRF
    │               └── Controller → Service → Repository/JPA → SQLite
    └── Carrito
        └── localStorage del navegador (solo datos del carrito; no es la BD de productos)
```

**Lectura del flujo:** el navegador envía una solicitud HTTP; el controlador identifica la ruta; el servicio coordina la operación; el repositorio guarda o consulta la entidad `Product`; el servidor responde JSON y React actualiza la pantalla. Las operaciones de escritura requieren sesión de administrador y token CSRF.

## 4. Diagrama de árbol: cómo iniciar el proyecto

```text
Windows / PowerShell
├── Docker Desktop iniciado
├── Terminal 1, desde la raíz del proyecto
│   ├── Crear .env desde .env.example (solo la primera vez)
│   ├── Usar las credenciales de demostración solo en desarrollo local
│   └── docker compose up --build -d backend
└── Terminal 2
    ├── Set-Location codigo\frontend
    ├── npm.cmd install (primera vez o tras cambiar dependencias)
    ├── npm.cmd run dev
    └── Abrir http://localhost:5173 si el navegador no se abre solo
```

Los comandos completos y la solución de problemas están en el `README.md` raíz. El proceso de `npm.cmd run dev` mantiene la terminal ocupada mientras sirve la web; `Ctrl+C` lo detiene.

## 5. Componentes funcionales

### 5.1 Catálogo y carrito

- `ProductList` obtiene el catálogo desde `ProductService.getAll()`; `ProductDetail` consulta un producto por identificador.
- `ProductService` realiza las operaciones CRUD de productos mediante Axios: `GET`, `POST`, `PUT` y `DELETE`.
- El carrito se mantiene en `localStorage` bajo la clave `nomadico_cart`. Esto no cambia el hecho de que los productos del catálogo se guardan en SQLite.
- Los formularios validan campos en el navegador; `ProductRequest` vuelve a validarlos en el servidor (nombre, categoría, precio, stock y largo de descripción).

### 5.2 API REST de productos

| Método | Ruta | Acceso | Resultado normal |
| --- | --- | --- | --- |
| `GET` | `/api/products` | Público | `200` y lista JSON |
| `GET` | `/api/products/{id}` | Público | `200` y producto, o `404` |
| `POST` | `/api/products` | Sesión `ADMIN` + CSRF | `201` y producto creado |
| `PUT` | `/api/products/{id}` | Sesión `ADMIN` + CSRF | `200` y producto actualizado, o `404` |
| `DELETE` | `/api/products/{id}` | Sesión `ADMIN` + CSRF | `204` sin cuerpo, o `404` |

Las solicitudes no autenticadas a rutas administrativas reciben `401`; una sesión sin permiso recibe `403`. Datos inválidos responden `400` con detalles. En el frontend Axios usa base `/api`, y durante desarrollo Webpack reenvía ese prefijo a `localhost:8080`.

### 5.3 Autenticación y seguridad

- `GET /api/auth/csrf` entrega un token para proteger solicitudes que cambian datos.
- `POST /api/auth/login` verifica dos cuentas en memoria, no persistidas en SQLite: `admin` (rol `ADMIN`) y `usuario` (rol `USER`). Para desarrollo local, ambas usan `12345678`; se configuran mediante `APP_ADMIN_*` y `APP_USER_*`.
- Spring Security almacena la autenticación en una sesión del servidor; el navegador recibe una cookie de sesión `HttpOnly` y Axios envía credenciales con `withCredentials`.
- Las contraseñas se codifican con BCrypt. `POST /api/auth/logout` cierra la sesión.
- Las contraseñas se proporcionan mediante `.env`; el archivo no se sube a Git. `12345678` es una clave débil de demostración y debe sustituirse antes de desplegar públicamente.

### 5.4 Persistencia y Docker

`docker-compose.yml` mapea el puerto local `8080` al puerto del backend y monta `nomadico-data` en `/app/data`, donde reside `nomadico.db`. `docker compose down` detiene el contenedor, pero mantiene el volumen; no usar `docker compose down -v` si se quiere conservar la base.

## 6. Pruebas y verificación

- **Frontend:** `npm.cmd test` en `codigo/frontend/`; la suite Jest contiene 49 pruebas.
- **Backend:** la construcción Docker ejecuta `mvn verify`; 13 pruebas de integración Spring cubren autenticación de ambos roles y bloqueo de escrituras para `USER`.
- **Flujo HTTP:** se verificaron catálogo público, bloqueo de escritura anónima, inicio/cierre de sesión, CRUD autenticado y persistencia tras reiniciar el contenedor.
- **Compilación:** `npm.cmd run build` produjo el bundle de producción. Hay advertencias de tamaño de imágenes/bundle, no errores de compilación.
- **Karma:** se conserva el script opcional `npm run test:karma` por los materiales anteriores; el script `npm test` actual ejecuta Jest.

## 7. Archivos de referencia

- `README.md`: comandos, credenciales configurables, API y entregables pendientes.
- `codigo/frontend/src/services/dataService.js`: carrito local y CRUD de productos mediante Axios.
- `codigo/frontend/src/api/axiosConfig.js`: base `/api`, cookies y token CSRF.
- `codigo/backend/src/main/java/cl/nomadico/api/controller/`: endpoints de productos y autenticación.
- `codigo/backend/src/main/java/cl/nomadico/api/config/SecurityConfig.java`: permisos, sesiones, BCrypt y CORS.
- `codigo/backend/src/main/java/cl/nomadico/api/service/ProductService.java`: operaciones de catálogo.
- `codigo/backend/src/main/resources/application.properties`: puerto, SQLite y configuración de las cuentas.
