# Examen Transversal — Nomadico Outdoor

Proyecto de **Fullstack II**. La versión canónica de la aplicación está en `codigo/frontend`; el backend REST se encuentra en `codigo/backend`.

El guion vigente para la exposición de 15 minutos, repartido entre cuatro integrantes, está en [`bitacora/GUION_EXAMEN_TRANSVERSAL_15_MIN.md`](bitacora/GUION_EXAMEN_TRANSVERSAL_15_MIN.md).

## Arquitectura actual

- **Frontend:** React, React Router, React Bootstrap, Axios y Webpack.
- **Backend:** Java 17, Spring Boot 4, Spring Security, Spring Data JPA y SQLite.
- **Comunicación:** Axios consume `/api`; Webpack reenvía esas solicitudes a `http://localhost:8080` durante el desarrollo.
- **Persistencia:** SQLite se guarda en el volumen Docker `nomadico-data`, fuera del ciclo de vida del contenedor.
- **Seguridad:** catálogo de lectura pública; administración protegida por sesión de servidor, rol `ADMIN` y token CSRF. Las contraseñas se codifican con BCrypt.
- **Pruebas:** Jest en frontend (49 pruebas) y pruebas de integración Spring/MVC (13 pruebas).

## Ejecutar en Windows / PowerShell

**Importante:** ejecuta la aplicación vigente desde `codigo\frontend`. La raíz no tiene `package.json` y la carpeta `frontend\` contiene el prototipo anterior; por eso `npm run dev` desde esos lugares no inicia el fullstack actualizado.

1. Inicia Docker Desktop. Abre PowerShell y sitúate en la raíz del proyecto (si guardaste esta carpeta en otra ubicación, ajusta la ruta):

```powershell
Set-Location 'C:\Users\Seba Trejo\Desktop\Endgame\fullstack\Fullstack_2'
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

`.env.example` contiene credenciales de demostración para QA. Son débiles y solo deben usarse en desarrollo local; para cualquier despliegue, cambia ambas contraseñas por valores privados. No compartas ni subas `.env`.

2. Desde la raíz, inicia el backend:

```powershell
docker compose up --build -d backend
```

3. Abre otra ventana de PowerShell y sitúate en la carpeta correcta del frontend:

```powershell
Set-Location 'C:\Users\Seba Trejo\Desktop\Endgame\fullstack\Fullstack_2'
Set-Location codigo\frontend
npm.cmd install
npm.cmd run dev
```

4. Cuando la terminal indique que Webpack está listo, visita **http://localhost:5173**. El navegador suele abrirse automáticamente; si no ocurre, copia esa dirección en Chrome o Edge. La terminal debe permanecer abierta mientras usas la aplicación; `Ctrl+C` detiene el frontend.
5. Inicia sesión desde «Iniciar sesión» con una de las cuentas de prueba listadas abajo.
6. Para cerrar, pulsa `Ctrl+C` en la terminal del frontend y ejecuta `docker compose down` desde otra terminal en la raíz. El volumen SQLite se conserva; no uses `docker compose down -v` si deseas mantener sus datos.

### Credenciales y pruebas QA

- **Administrador:** usuario `admin`, contraseña `12345678`; puede crear, editar y eliminar productos.
- **Usuario normal:** usuario `usuario`, contraseña `12345678`; puede iniciar sesión y recorrer el catálogo, pero no administrar productos.
- Estas cuentas se crean en memoria al iniciar el backend; no se guardan en SQLite. El catálogo también puede recorrerse sin iniciar sesión.
- Las credenciales compartidas son solo para desarrollo y pruebas locales; no las uses en producción. Para cambiarlas, edita `APP_ADMIN_PASSWORD` y `APP_USER_PASSWORD` en `.env` y recrea el backend con `docker compose up -d --force-recreate backend`.
- Para validar permisos, prueba el catálogo sin sesión, inicia sesión como `usuario` y comprueba que no tiene acceso al panel; luego usa `admin` para crear, editar y eliminar un producto.

### Si `npm run dev` no abre la página

- Confirma la carpeta con `Get-Location`: debe terminar en `Fullstack_2\codigo\frontend`.
- En Windows/PowerShell usa `npm.cmd run dev`; `npm run dev` puede fallar si PowerShell bloquea el script `npm.ps1`.
- El servidor muestra la dirección en la terminal, pero el navegador no siempre se abre por sí solo: escribe `http://localhost:5173` manualmente.
- Si la web carga pero no muestra productos, confirma que Docker esté iniciado y que el backend responda en `http://localhost:8080`; para comprobar el catálogo abre `http://localhost:8080/api/products`.
- Si el puerto ya está ocupado, detén la instancia anterior con `Ctrl+C` en su terminal antes de iniciar otra.

## Validación

Desde `codigo\frontend`:

```powershell
npm.cmd test
npm.cmd run build
```

Desde la raíz, `docker compose build backend` ejecuta `mvn verify`, incluidas las pruebas Java, antes de crear la imagen.

## API disponible

| Método | Ruta | Acceso |
| --- | --- | --- |
| `GET` | `/api/products` y `/api/products/{id}` | Público |
| `POST` | `/api/products` | `ADMIN` + CSRF |
| `PUT` | `/api/products/{id}` | `ADMIN` + CSRF |
| `DELETE` | `/api/products/{id}` | `ADMIN` + CSRF |
| `GET` | `/api/auth/csrf`, `/api/auth/me` | Token público / sesión autenticada |
| `POST` | `/api/auth/login`, `/api/auth/logout` | Login público con CSRF / sesión autenticada con CSRF |

Las validaciones responden `400`, los recursos inexistentes `404`, una sesión ausente `401` y un token CSRF faltante o inválido `403`.

## Requisitos y entregables del examen

La pauta reparte la evaluación entre implementación técnica (40 %), informe técnico (27 %) y exposición/demo (33 %). Solicita un ZIP de frontend/backend sin `node_modules` ni `target`, enlaces a repositorios, informe técnico PDF y video o enlace de demostración. No identifica una presentación PowerPoint como entregable obligatorio. La suite Jest supera el mínimo indicado de 20 pruebas.

Los PDF de examen y rúbrica están excluidos por `.gitignore`; tampoco se incluyen dependencias ni artefactos generados. Los ZIP separados de frontend y backend se entregan aparte y no se suben al repositorio; el informe técnico PDF y el video/enlace de demostración siguen pendientes. La ficha técnica actualizada está en `bitacora/especificacion_tecnica.md`; sirve como base para esos entregables.

## Estructura relevante

```text
codigo/
  backend/       API Spring Boot, SQLite, seguridad y pruebas de integración
  frontend/      SPA React, Axios, Jest y configuración Webpack
docker-compose.yml
.env.example
```

## Integrantes

- Luis Cifuentes Paves
- Leonard Hernandez
- Matias Pinto Barria
- Sebastián Trejo Venegas

**Docente:** Roberto Osses Vecchi
