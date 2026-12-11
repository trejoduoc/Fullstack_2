# Guion extendido para video — Examen Transversal

**Proyecto:** Nomadico Outdoor — Fullstack II<br>
**Duración total:** 15 minutos por grupo
**Expositores:** Luis Cifuentes Paves, Leonard Hernandez, Matias Pinto Barria y Sebastián Trejo Venegas

Este libreto amplía la explicación paso a paso, conserva los **15 minutos totales del grupo** y reparte el tiempo en **cuatro bloques continuos de 3 minutos y 45 segundos**, uno por integrante. Una persona puede leer la narración mientras otra comparte pantalla y sigue las indicaciones **[MOSTRAR]**. Ensayen con cronómetro: hablen con calma, expliquen con sus palabras y no lean las indicaciones entre corchetes. La duración real depende del ritmo de lectura; si un bloque queda corto o largo, ajusten las pausas y practiquen para que todos tengan una participación equivalente.

## Cómo seguir el guion y ubicar los archivos

Las rutas de abajo son relativas a la carpeta raíz `Fullstack_2`. En el explorador del editor, abran primero `Fullstack_2`, luego `codigo` y después la carpeta indicada. Eviten mostrar la carpeta `frontend` que está directamente en la raíz: la aplicación fullstack vigente es `codigo\frontend`.

```text
Fullstack_2/
├── README.md
├── docker-compose.yml
├── codigo/
│   ├── frontend/
│   │   ├── package.json
│   │   └── src/
│   │       ├── App.jsx
│   │       ├── api/axiosConfig.js
│   │       ├── auth/AuthContext.jsx
│   │       ├── components/
│   │       │   ├── AdminPanel.jsx
│   │       │   ├── LoginPage.jsx
│   │       │   ├── ProductDetail.jsx
│   │       │   ├── ProductList.jsx
│   │       │   └── ProtectedRoute.jsx
│   │       ├── services/
│   │       │   ├── dataService.js
│   │       │   └── productValidation.js
│   │       └── services y componentes *.test.*
│   └── backend/
│       ├── Dockerfile
│       ├── pom.xml
│       └── src/
│           ├── main/java/cl/nomadico/api/
│           │   ├── config/SecurityConfig.java
│           │   ├── controller/ProductController.java
│           │   ├── dto/ProductRequest.java
│           │   ├── model/Product.java
│           │   ├── repository/ProductRepository.java
│           │   └── service/ProductService.java
│           ├── main/resources/application.properties
│           └── test/java/cl/nomadico/api/ProductApiIntegrationTest.java
└── bitacora/GUION_EXAMEN_TRANSVERSAL_15_MIN.md
```

### Preparación técnica antes de grabar

Use estos comandos en **PowerShell**, desde la raíz `Fullstack_2`. Si trabajan desde Git Bash, adapten la sintaxis de cambio de carpeta; no mezclen comandos de ambas terminales.

1. Verifiquen que Docker Desktop esté iniciado y que exista `.env`. Si no existe, creen una copia local del ejemplo y configuren las credenciales de prueba. **No abran ni graben `.env`**: contiene valores locales y no debe publicarse.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose up --build -d backend
```

2. En una segunda terminal, también desde `Fullstack_2`, preparen y arranquen el frontend:

```powershell
Set-Location codigo\frontend
npm.cmd install
npm.cmd run dev
```

`npm.cmd install` es necesario la primera vez o cuando cambian dependencias; no hace falta repetirlo cada vez que inician el servidor. Dejen ambas terminales abiertas y abran `http://localhost:5173`.

3. Antes de grabar, recorran el flujo una vez: catálogo, detalle, acceso de administrador, alta/edición/eliminación de un producto de prueba, acceso con usuario normal y pruebas. Abran **Network** en las herramientas del navegador. Tengan listas las cuentas locales `admin` y `usuario` con la contraseña configurada en `.env`; en esta copia de QA es `12345678` para ambas. Son credenciales débiles, solo para uso local: no las usen en producción ni muestren el contenido de `.env`. Si quieren mostrar ambas cuentas activas a la vez, usen dos perfiles aislados, por ejemplo una ventana normal y otra de incógnito; cada perfil conserva su propia cookie de sesión. Esto es opcional, no un requisito de la rúbrica.

4. Ajusten el tamaño del editor para que se lean los nombres de archivo y unas pocas líneas de código. No intenten mostrar archivos completos: el objetivo es explicar el recorrido de una solicitud, no leer cada línea.

## 0:00–3:45 — Integrante 1: propósito y mapa del proyecto

**En pantalla:** árbol de carpetas; después, la aplicación en `http://localhost:5173` y los archivos `App.jsx` y `ProductController.java`.

**Narración para leer:**

> “Hola, somos el equipo de Nomadico Outdoor. En estos quince minutos presentaremos la aplicación y explicaremos cómo se conectan la interfaz, el servidor y la base de datos. No queremos mostrar solo pantallas: seguiremos el recorrido de una acción para explicar qué componente la inicia, qué solicitud se envía y dónde termina guardada la información.
>
> [MOSTRAR EL ÁRBOL DEL PROYECTO] La carpeta que contiene la versión fullstack que estamos presentando es `codigo`. Dentro están `frontend` y `backend`; no debemos confundir este frontend con la carpeta antigua `frontend` que está directamente en la raíz. El frontend contiene la aplicación React, los estilos, las vistas, las llamadas HTTP y las pruebas de interfaz. El backend reúne la API Spring Boot, la seguridad, la lógica de negocio, el acceso a datos y las pruebas de servidor. En la raíz está `docker-compose.yml`, que coordina el inicio del servicio de backend.
>
> [MOSTRAR `App.jsx`] El punto de entrada de la experiencia visual conecta las diferentes vistas y rutas. [MOSTRAR `ProductController.java`] En el otro extremo, el controlador recibe las solicitudes HTTP relacionadas con productos. Entre esos dos extremos existe una comunicación mediante la API: React no accede directamente a SQLite, sino que pide al backend que consulte o modifique la información.
>
> [ABRIR LA APLICACIÓN] Nomadico Outdoor ofrece un catálogo de equipamiento. Una persona visitante puede recorrer productos y consultar sus detalles; las tareas de administración requieren una cuenta con el rol correspondiente. La separación permite que cada parte tenga una responsabilidad clara: React presenta y actualiza la pantalla, Spring Boot recibe y valida las operaciones, y SQLite conserva los productos.
>
> En la demostración seguiremos un orden que se parece al uso real: primero una persona consulta el catálogo, después el administrador mantiene un producto de prueba y, al final, comprobamos que una cuenta normal no tenga permiso para administrarlo. Así cada parte tendrá un ejemplo observable y no solo una explicación de nombres de tecnologías.
>
> Antes de grabar dejamos el backend iniciado con Docker y el frontend en su servidor de desarrollo. Así podemos observar una aplicación en funcionamiento, no una maqueta estática. Durante la exposición una persona seguirá la interfaz y otra podrá señalar el código, pero cada integrante explicará su propio tramo. Primero veremos el mapa general; después recorreremos React y las pruebas de frontend, seguiremos con la API y el CRUD, y terminaremos con seguridad y pruebas del backend. Empezaremos desde el catálogo para que el flujo sea fácil de seguir.”

**Pasos de quien muestra la pantalla:**

1. Señalar la raíz y luego `codigo\frontend` y `codigo\backend`; explicar que la aplicación activa está en `codigo\frontend`.
2. Abrir la página principal, el catálogo y un producto; dejar visibles algunos datos de la tarjeta y del detalle.
3. Mostrar brevemente `App.jsx` y `ProductController.java` como los dos extremos del flujo.
4. Terminar en el catálogo y entregar el control al Integrante 2.

## 3:45–7:30 — Integrante 2: React, comunicación y pruebas de frontend

**En pantalla:** `App.jsx`, `ProductList.jsx`, `ProductDetail.jsx`, `dataService.js`, `axiosConfig.js`; navegador con **Network** y DevTools responsivas; al final, terminal y pruebas.

**Árbol para llegar a los archivos:**

```text
Fullstack_2
└── codigo
    └── frontend
        └── src
            ├── App.jsx
            ├── api/axiosConfig.js
            ├── components/
            │   ├── ProductList.jsx
            │   ├── ProductDetail.jsx
            │   └── LoginPage.test.jsx
            └── services/
                ├── dataService.js
                ├── productValidation.test.js
                └── dataService.test.js
```

**Narración para leer:**

> “La interfaz está desarrollada en React y organiza el recorrido mediante componentes. [MOSTRAR `App.jsx`] Aquí se conectan las rutas: portada, catálogo, detalle, carrito, inicio de sesión y administración. La ruta del detalle recibe un identificador, así que no necesitamos construir una página distinta para cada producto. React Router cambia de vista sin recargar todo el documento.
>
> [MOSTRAR `ProductList.jsx`] El catálogo mantiene distintos estados: los productos recibidos, la espera mientras se carga la información y un posible error. `useEffect` inicia la consulta cuando se monta la vista; al llegar la respuesta, `useState` guarda los datos y React vuelve a dibujar las tarjetas. Si la consulta falla, la interfaz informa el problema en vez de quedarse vacía. [MOSTRAR `ProductDetail.jsx`] La vista de detalle usa el id de la ruta para pedir y presentar un solo producto.
>
> [MOSTRAR `dataService.js` Y `axiosConfig.js`] El servicio agrupa las operaciones de datos y Axios se ocupa de enviar las solicitudes. La configuración centraliza la ruta `/api`, las cookies de sesión y el token CSRF para las solicitudes que cambian datos. También transforma errores para que los componentes puedan entregar mensajes comprensibles. Esta separación evita mezclar el diseño de pantalla con la construcción de cada petición.
>
> [CAMBIAR AL NAVEGADOR; ABRIR **Network** Y RECARGAR] En la lista aparece `GET /api/products`. Al seleccionar esa petición podemos observar el método, el estado de respuesta y los productos que devuelve el servidor. Abriremos una tarjeta y relacionaremos el id de la dirección con la solicitud del detalle. El contenido viene de la API y no de una lista fija escrita dentro del componente. El carrito, en cambio, se conserva en el almacenamiento local del navegador; no se debe confundir con el catálogo persistido en SQLite.
>
> [ABRIR DEVTOOLS EN MODO DE DISPOSITIVO] Revisaremos el diseño en un ancho móvil y luego en uno de escritorio. Los componentes y estilos responsivos de React-Bootstrap permiten reorganizar la presentación para que las tarjetas sigan siendo legibles. No basta con afirmar que la página es adaptable: mostraremos el cambio de tamaño en vivo y comprobaremos que se puede seguir navegando.
>
> Para cerrar esta parte, ejecutaremos las pruebas de frontend desde `codigo\frontend`. [EJECUTAR `npm.cmd test` Y ESPERAR] La salida de Jest nos dará el número real de pruebas y su resultado. [MOSTRAR `LoginPage.test.jsx`] Explicaremos una prueba de formulario o de navegación según el rol; después, [MOSTRAR `productValidation.test.js` Y `dataService.test.js`] relacionaremos una prueba de validación y otra de servicio con los casos correctos y los errores. La rúbrica solicita al menos veinte pruebas unitarias funcionales: mostraremos el conteo obtenido en esta ejecución, sin inventar ni reutilizar una cifra antigua.”

**Pasos de quien muestra la pantalla:**

1. Abrir `App.jsx` y señalar una ruta dinámica; luego mostrar los estados y el efecto de carga en `ProductList.jsx`.
2. Recorrer `dataService.js` y `axiosConfig.js`; en **Network**, recargar, abrir `GET /api/products` y consultar un detalle.
3. En DevTools, mostrar la vista móvil y la de escritorio para evidenciar responsividad.
4. Desde `codigo\frontend`, ejecutar `npm.cmd test`, esperar el resultado y explicar dos o tres pruebas representativas.

## 7:30–11:15 — Integrante 3: API, capas del backend y CRUD

**En pantalla:** archivos del backend; después, el panel de administración, **Network** y el catálogo.

**Árbol para llegar a los archivos:**

```text
Fullstack_2
├── codigo
│   └── backend
│       └── src
│           └── main
│               ├── java/cl/nomadico/api
│               │   ├── controller/ProductController.java
│               │   ├── service/ProductService.java
│               │   ├── repository/ProductRepository.java
│               │   ├── model/Product.java
│               │   └── dto/ProductRequest.java
│               └── resources/application.properties
└── docker-compose.yml
```

**Narración para leer:**

> “Ahora seguimos el recorrido por el servidor. La API REST recibe solicitudes HTTP para recursos como `/api/products`. En lugar de que la interfaz conozca cómo funciona la base de datos, envía una petición con el método y los datos necesarios. El backend interpreta esa petición, aplica sus reglas y responde con un estado HTTP y, cuando corresponde, con información en formato JSON.
>
> [MOSTRAR `ProductController.java`] El controlador declara las rutas y los métodos disponibles. `GET` lee la lista o un producto; `POST` solicita una creación; `PUT` actualiza un producto existente; y `DELETE` solicita eliminarlo. Cada método tiene un propósito concreto. El controlador recibe la entrada y entrega el trabajo a la capa de servicio, en vez de concentrar toda la lógica en una sola clase.
>
> [MOSTRAR `ProductService.java`] El servicio coordina las operaciones y contiene el flujo de negocio. Por ejemplo, antes de actualizar o eliminar busca el producto correspondiente; si el identificador no existe, comunica el caso de no encontrado. También transforma la solicitud recibida en una entidad que pueda guardar el repositorio. Separar controlador y servicio facilita mantener y probar el backend.
>
> [MOSTRAR `ProductRepository.java` Y `Product.java`] El repositorio extiende `JpaRepository` y ofrece operaciones comunes de consulta y persistencia. `Product` representa una entidad con campos como nombre, categoría, precio, stock, oferta y descripción. JPA enlaza esa clase con la estructura de datos, para que el servicio no tenga que construir manualmente las instrucciones de cada consulta.
>
> [MOSTRAR `application.properties` Y `docker-compose.yml`] La aplicación usa SQLite y Docker Compose monta un volumen para los datos. El volumen permite conservar la base cuando el contenedor se reinicia; contenedor y almacenamiento son conceptos distintos. Esta es la razón por la que un producto guardado no debería desaparecer simplemente porque se detenga y vuelva a iniciar el servicio.
>
> [ABRIR EL PANEL COMO ADMINISTRADOR] Ahora haremos un ciclo de mantenimiento con un producto de prueba. En **Network** mostraremos la creación mediante `POST`, la modificación mediante `PUT` y la eliminación mediante `DELETE`. Revisaremos la respuesta de cada operación: normalmente `201 Created` al crear, `200 OK` al actualizar y `204 No Content` al eliminar. La lectura `GET` ya la vimos en el catálogo; después de guardar volveremos a consultar o actualizar la lista para comprobar el resultado que devuelve el servidor. Usaremos un nombre claramente identificable y no borraremos productos reales. Así conectamos la acción de la interfaz, el método HTTP, la capa que la procesa y la persistencia.”

**Pasos de quien muestra la pantalla:**

1. Abrir `ProductController.java` y relacionar las rutas con `GET`, `POST`, `PUT` y `DELETE`.
2. Seguir la delegación a `ProductService`, `ProductRepository` y `Product`; mostrar la configuración SQLite/volumen.
3. En el panel, crear un “Producto demo” y mostrar el `POST` y su estado HTTP en **Network**.
4. Cambiar un dato, mostrar el `PUT`, y luego eliminar únicamente ese producto de prueba con `DELETE`.
5. Actualizar el catálogo y confirmar el resultado; cerrar explicando que la respuesta proviene del backend y que SQLite conserva los datos.

## 11:15–15:00 — Integrante 4: seguridad, validación y pruebas de backend

**En pantalla:** `ProtectedRoute.jsx`, `AuthContext.jsx`, `SecurityConfig.java`, `productValidation.js`, `ProductRequest.java` y `ProductApiIntegrationTest.java`; luego, el navegador y la salida real de `mvn verify`.

**Árbol para llegar a los archivos:**

```text
Fullstack_2
├── codigo/frontend/src
│   ├── auth/AuthContext.jsx
│   ├── components/ProtectedRoute.jsx
│   └── services/productValidation.js
└── codigo/backend/src
    ├── main/java/cl/nomadico/api/config/SecurityConfig.java
    ├── main/java/cl/nomadico/api/dto/ProductRequest.java
    └── test/java/cl/nomadico/api/ProductApiIntegrationTest.java
```

**Narración para leer:**

> “La última parte reúne autenticación, permisos y validación. [MOSTRAR `ProtectedRoute.jsx`] En el frontend, una ruta protegida comprueba el estado de sesión antes de presentar la vista privada. Mientras verifica la sesión puede mostrar una espera; si no hay una persona autenticada, envía al inicio de sesión; y si el rol no corresponde, impide entrar al panel. Esta protección mejora la navegación, pero por sí sola no protege los datos del servidor.
>
> [MOSTRAR `AuthContext.jsx`] El contexto comparte el estado de la cuenta y las acciones de iniciar y cerrar sesión entre los componentes. Al cargar la aplicación consulta si el backend reconoce una sesión. El navegador conserva la cookie de sesión y la envía con las solicitudes correspondientes, así que no tenemos que volver a escribir las credenciales en cada pantalla.
>
> [MOSTRAR `SecurityConfig.java`] La decisión de autorización importante ocurre en Spring Security. La lectura del catálogo es pública, mientras que las operaciones que modifican productos requieren el rol `ADMIN`. El backend también protege las rutas de sesión y las solicitudes de cambio de datos usan protección CSRF. Por eso una persona no debería poder saltarse los permisos llamando directamente a la API, aunque manipule la dirección o la interfaz.
>
> Las cuentas `admin` y `usuario` representan roles distintos y se preparan solo para QA local. Las contraseñas se codifican con BCrypt y no se guardan en el guion ni se muestran durante la grabación. Una sesión de navegador mantiene una identidad activa; si queremos observar ambas cuentas al mismo tiempo, abriremos un perfil normal para una y una ventana privada u otro navegador para la otra. Esto conserva cookies separadas. La rúbrica pide demostrar autenticación y restricción por rol, no mantener dos cuentas abiertas simultáneamente.
>
> [MOSTRAR `productValidation.js` Y `ProductRequest.java`] La validación también se aplica en dos niveles. La interfaz comprueba que el nombre y la categoría tengan contenido, que el precio no sea negativo y que el stock sea un entero no negativo. El backend vuelve a validar los datos recibidos, porque una solicitud puede llegar sin pasar por el formulario de React. La validación del cliente ayuda a corregir errores pronto; la del servidor protege la integridad de la aplicación.
>
> [MOSTRAR `ProductApiIntegrationTest.java`] Estas pruebas de integración ejercitan la API de Spring: lectura pública, producto inexistente, intentos de escritura sin sesión o con rol `USER`, operaciones permitidas a `ADMIN`, validación y autenticación/CSRF. La evidencia de ejecución se prepara con `docker compose build backend`, que ejecuta `mvn verify` durante la construcción. Mostraremos la salida real obtenida, no una captura antigua. Con esto confirmamos que el acceso se controla en el servidor además de la ruta visual. Hemos recorrido el catálogo, las peticiones, el CRUD, las pruebas y los permisos. Gracias por acompañarnos; con esto cerramos la presentación.”

**Pasos de quien muestra la pantalla:**

1. Abrir `ProtectedRoute.jsx`, `AuthContext.jsx` y `SecurityConfig.java`; explicar la diferencia entre redirección de interfaz y autorización del backend.
2. Si se demuestra el usuario normal, cerrar la sesión de `admin`, iniciar como `usuario` e intentar acceder a `/admin`. Para cuentas activas a la vez, usar perfiles separados; no mostrar las contraseñas.
3. Contrastar las validaciones de `productValidation.js` y `ProductRequest.java`.
4. Mostrar en `ProductApiIntegrationTest.java` un rechazo de escritura para `USER` y un caso permitido para `ADMIN`; presentar la salida real de `docker compose build backend`, ejecutada previamente desde la raíz.
5. Cerrar la exposición a las 15:00; terminar la narración y la pantalla sin extender el tiempo.

## Lista de control final

- Mantener cuatro bloques consecutivos de 3:45, uno por integrante; ensayar con cronómetro para equilibrar el ritmo y las pausas.
- Iniciar backend y frontend antes de grabar; confirmar que carga `http://localhost:5173`.
- Mantener visible **Network** durante la consulta y el CRUD; usar solo un producto de prueba.
- No grabar `.env` ni mostrar contraseñas. Las cuentas indicadas son únicamente para QA local.
- Ejecutar `npm.cmd test` durante el bloque del Integrante 2 y mostrar el número real de pruebas aprobadas; la rúbrica exige al menos 20.
- Ejecutar `docker compose build backend` antes de grabar y mostrar la salida real de `mvn verify` en el bloque del Integrante 4.
- No incluir silencios prolongados mientras se cargan servicios; preparar el entorno y las terminales antes de grabar.
- El guion apoya la presentación, pero no sustituye los demás entregables que solicite la pauta.