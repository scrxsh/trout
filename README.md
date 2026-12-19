# Trout

Plataforma web de **Vigilancia Epidemiológica y Salud Comunitaria** (orientada al municipio de Chiquinquirá), desarrollada para el **semillero SISLA** de la Fundación Universitaria de San Gil (UNISANGIL), sede Chiquinquirá.

---

## Stack tecnológico

| Capa | Tecnologías principales |
| :--- | :--- |
| **Frontend** | Angular `22.1+` con SSR (`@angular/ssr` + Express 5), TypeScript 6, Tailwind CSS v4, sistema de diseño Material Design 3 ([`design.md`](design.md)), Chart.js (`ng2-charts`, `chartjs-plugin-annotation`), Leaflet + `leaflet.heat`, `driver.js`, Vitest |
| **Backend** | Spring Boot `4.2.0`, Java `25`, Spring Security (JWT `RS256` con `nimbus-jose-jwt`), Spring Data JPA, Spring WebFlux, Springdoc OpenAPI / Swagger UI |
| **Base de datos e infraestructura** | MySQL 8+, Docker y Docker Compose |

---

## Funcionalidades principales

- **Autenticación y control de acceso (RBAC):** registro e inicio de sesión mediante JWT firmado asimétricamente con `RS256` y jerarquía de roles (`ADMIN` > `DOCTOR` > `CITIZEN`).
- **Inicio y Dashboard epidemiológico:** indicadores KPI y visualizaciones interactivas con Chart.js.
- **Geovigilancia (`/geo`):** mapa de calor y búsqueda de ubicaciones sobre Leaflet.
- **Alertas sanitarias (`/alertas`) y Noticias / Feed (`/noticias`):** gestión y consulta de boletines y alertas vía API REST.
- **Clima en tiempo real:** integración en backend con **Open-Meteo** y caché configurable (por defecto Chiquinquirá, Colombia).
- **Módulos complementarios:** Tendencias (`/tendencias`), Social (`/social`), Notificaciones, tour guiado y soporte de accesibilidad WCAG 2.2 AA con temas claro, oscuro y alto contraste.

---

## Estructura del proyecto

```text
trout/
├── backend/          # API REST en Spring Boot 4.2.0 (Java 25)
├── frontend/         # Aplicación Angular 22+ con SSR y Tailwind CSS v4
├── infrastructure/   # Plantilla .env.example y configuración de despliegue
├── docs/             # Documentación de frontend e infraestructura Docker
├── design.md         # Sistema de diseño unificado (Material Design 3 / WCAG 2.2 AA)
└── README.md
```

---

## Requisitos previos

- **Java JDK 25** y Maven (o usar el wrapper incluido `./mvnw` / `mvnw.cmd`).
- **Node.js 24+** y **npm**.
- **MySQL 8+**.
- **OpenSSL** (para generar el par de llaves RSA de JWT).
- **Docker** y **Docker Compose** (opcional, para ejecución en contenedores).

---

## Configuración de entorno y llaves JWT

> **Seguridad:** Nunca subas archivos `.env`, llaves privadas (`.pem`, `.key`) ni credenciales reales al repositorio, ni compartas secretos mediante enlaces públicos. Usa siempre [`infrastructure/.env.example`](infrastructure/.env.example) como plantilla.

### 1. Variables de entorno

Copia la plantilla base y reemplaza los valores por tus credenciales locales:

```bash
cp infrastructure/.env.example infrastructure/.env
```

Variables configurables (ver [`infrastructure/.env.example`](infrastructure/.env.example) y [`backend/src/main/resources/application.yml`](backend/src/main/resources/application.yml)):

| Variable | Descripción | Ejemplo / Valor por defecto |
| :--- | :--- | :--- |
| `DB_URL` | Cadena JDBC de conexión a MySQL | `jdbc:mysql://localhost:3306/auth?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` (en Docker: `db:3306`) |
| `DB_USER` | Usuario de base de datos para el backend | `admin-salud` |
| `DB_PASS` | Contraseña de base de datos (definir una propia) | — |
| `MYSQL_RANDOM_ROOT_PASSWORD` | Genera contraseña aleatoria para `root` en MySQL Docker | `yes` |
| `MYSQL_DATABASE` | Base de datos inicial en contenedor MySQL | `trout_db` |
| `MYSQL_USER` / `MYSQL_PASSWORD` | Usuario y contraseña creados por MySQL Docker | — |
| `URL_API` | Prefijo base de los controladores REST | `api/v1/` |
| `PRIVATE_KEY` | Ruta a la llave privada RSA (`PKCS#8`) | `classpath:jwtKeys/private_key.pem` (Docker: `file:/keys/private_key.pem`) |
| `PUBLIC_KEY` | Ruta a la llave pública RSA (`X.509`) | `classpath:jwtKeys/public_key.pem` (Docker: `file:/keys/public_key.pem`) |
| `CORS_ALLOWED_ORIGINS` | Orígenes permitidos por CORS (separados por coma) | `http://localhost:4200` |
| `JWT_ISSUER` | Emisor esperado en los tokens JWT (`iss`) | `trout-backend` |
| `JWT_EXPIRATION_MS` | Tiempo de expiración del JWT en milisegundos | `604800000` (7 días) |
| `WEATHER_API_URL` | URL base del proveedor meteorológico (opcional) | `https://api.open-meteo.com` |
| `WEATHER_LATITUDE` / `WEATHER_LONGITUDE` | Coordenadas para consulta del clima (opcional) | `5.6186` / `-73.8164` |
| `WEATHER_TIMEZONE` | Zona horaria para datos climáticos (opcional) | `America/Bogota` |
| `WEATHER_LOCATION_NAME` | Nombre visible de la ubicación (opcional) | `Chiquinquirá, Colombia` |
| `WEATHER_CACHE_TTL_MS` | Duración de caché del clima en ms (opcional) | `600000` |
| `PORT` | Puerto del servidor SSR de Angular (opcional) | `4000` |
| `API_BASE_URL` | URL del backend usada por Angular SSR (opcional) | `http://backend:8080/api/v1` |
| `NG_ALLOWED_HOSTS` | Hosts permitidos por Angular SSR (opcional) | `localhost,127.0.0.1,frontend,trout-frontend` |

### 2. Generación de llaves RSA (PKCS#8 / X.509) para JWT

El backend carga las llaves en formato **PKCS#8** (`-----BEGIN PRIVATE KEY-----`) y **X.509** (`-----BEGIN PUBLIC KEY-----`). Para generarlas en desarrollo local dentro de `backend/src/main/resources/jwtKeys` (carpeta ignorada por Git):

```bash
mkdir -p backend/src/main/resources/jwtKeys
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -out backend/src/main/resources/jwtKeys/private_key.pem
openssl pkey -in backend/src/main/resources/jwtKeys/private_key.pem -pubout -out backend/src/main/resources/jwtKeys/public_key.pem
chmod 600 backend/src/main/resources/jwtKeys/private_key.pem
```

> **Nota en Windows:** instala [OpenSSL](https://slproweb.com/products/Win32OpenSSL.html), agrégalo al `PATH` y ejecuta los comandos `openssl` equivalentes desde PowerShell o Git Bash.

---

## Ejecución local y con Docker

### 1. Base de datos MySQL

Crea los esquemas requeridos (`auth`, `eventos`, `feed`, según [`docs/infrastructure-docs.md`](docs/infrastructure-docs.md)) y otorga privilegios al usuario definido en `DB_USER`:

```sql
CREATE DATABASE IF NOT EXISTS auth;
CREATE DATABASE IF NOT EXISTS eventos;
CREATE DATABASE IF NOT EXISTS feed;

GRANT ALL PRIVILEGES ON auth.* TO 'admin-salud'@'%';
GRANT ALL PRIVILEGES ON eventos.* TO 'admin-salud'@'%';
GRANT ALL PRIVILEGES ON feed.* TO 'admin-salud'@'%';
```

### 2. Backend (Spring Boot)

Desde `backend/`, exporta las variables de entorno definidas (o configúralas en IntelliJ IDEA / tu IDE) y ejecuta:

```bash
cd backend
./mvnw spring-boot:run
```

En Windows:

```cmd
cd backend
mvnw.cmd spring-boot:run
```

La API quedará disponible en `http://localhost:8080`.

### 3. Frontend (Angular)

Desde `frontend/`, instala las dependencias e inicia el servidor de desarrollo:

```bash
cd frontend
npm ci
npm start
```

Abre `http://localhost:4200/` en el navegador.

### 4. Docker Compose (opcional)

Para levantar base de datos, backend y frontend SSR en contenedores, consulta la guía paso a paso en [`docs/infrastructure-docs.md`](docs/infrastructure-docs.md) junto con la plantilla [`infrastructure/.env.example`](infrastructure/.env.example).

---

## Endpoints principales de la API

- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Especificación OpenAPI:** `http://localhost:8080/v3/api-docs`

Bajo el prefijo base configurado en `URL_API` (`/api/v1/`):

| Módulo | Endpoints | Acceso |
| :--- | :--- | :--- |
| **Autenticación** | `POST /auth/register`, `POST /auth/login` | Público |
| **Usuarios** | `GET /users/all` | Rol `ADMIN` |
| **Alertas** | `GET /alertas/all`, `GET /alertas/alerta/{id}`, `POST /alertas/crear`, `POST /alertas/crear/lista`, `PUT /alertas/actualizar/{id}`, `DELETE /alertas/borrar/{id}` | Autenticado |
| **Feed / Noticias** | `GET /feed/all`, `GET /feed/noticia/{id}`, `POST /feed/crear`, `POST /feed/crear/lista`, `DELETE /feed/{id}` | Autenticado |
| **Geovigilancia** | `GET /geolocation/buscar?query=...`, `GET /geolocation/heatmap` | Autenticado |
| **Clima** | `GET /weather/current?refresh=false` | Autenticado |

---

## Compilación y pruebas

### Frontend (`frontend/`)

```bash
npm run build   # Compila el proyecto (salida SSR en frontend/dist/)
npm test        # Ejecuta pruebas unitarias con Vitest
```

### Backend (`backend/`)

```bash
./mvnw clean package   # Genera el JAR ejecutable en backend/target/
./mvnw test            # Ejecuta la suite de pruebas del backend
```

---

## Documentación adicional y buenas prácticas

- [Sistema de diseño (`design.md`)](design.md)
- [Documentación de Frontend](docs/frontend-docs.md)
- [Documentación de Infraestructura y Docker](docs/infrastructure-docs.md)
- [Plantilla de variables de entorno](infrastructure/.env.example)

### Reglas para contribuidores

- No incluyas secretos, tokens, contraseñas, archivos `.env` ni llaves `.pem` en commits o documentación.
- Actualiza [`infrastructure/.env.example`](infrastructure/.env.example) con valores ficticios cuando agregues nuevas variables de entorno.
- Trabaja mediante Pull Requests hacia `master` y firma tus commits con clave SSH o GPG.
