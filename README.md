# Cars Belén

Sitio web de una agencia de autos usados: catálogo público con filtros, detalle de cada vehículo y páginas informativas.

| Parte | Carpeta | Tecnología | Puerto |
|---|---|---|---|
| Base de datos | `docker-compose.yml` | PostgreSQL 16 en Docker | 5432 |
| Back End (API) | `server/` | Node, Express 5, Prisma 6, Zod | 4000 |
| Front End | `client/` | Next.js (App Router), React, TypeScript | 3000 |

El front le pide los datos al back, y el back los lee de la base de datos. **Se necesitan las tres partes encendidas** para ver el sitio completo.

---

## 1. Requisitos (se instalan una sola vez)

| Programa | Para qué sirve | Cómo comprobar que está instalado |
|---|---|---|
| Node.js 20 o superior | Ejecuta el back y el front | `node -v` |
| npm (viene con Node) | Instala las librerías | `npm -v` |
| Docker Desktop | Levanta la base de datos sin instalar PostgreSQL | `docker -v` |
| Git (opcional) | Control de versiones | `git --version` |

Las diferencias entre sistemas están en la sección 2 (**Windows** y **Mac**). Léela antes de empezar.

## 2. Notas por sistema operativo

Los comandos del proyecto (`npm`, `npx prisma`, `docker compose`) son iguales en Windows y en Mac. Estas son las únicas diferencias.

### Windows

- **Terminal:** usa PowerShell o Git Bash. En PowerShell, copiar un archivo es `copy`; en Git Bash es `cp`. El README muestra los dos.
- **Docker Desktop:** debe estar **abierto y encendido** (ícono de la ballena en la barra) antes de correr `docker compose up -d`. Necesita WSL2; el instalador lo ofrece activar.
- **PowerShell bloquea npm:** si aparece `la ejecución de scripts está deshabilitada en este sistema` al correr `npm` o `npx`, ejecuta esto una sola vez y cierra y abre la terminal:

  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
  ```

  (Otra opción es usar CMD o Git Bash, que no tienen esa restricción.)
- **`curl` en PowerShell:** `curl` es un alias de otro comando y la respuesta se ve distinta. Usa `curl.exe http://localhost:4000/health`, o abre la dirección en el navegador.
- **Error `ENOENT ... AppData\Roaming\npm`:** falta una carpeta de npm. Créala con `mkdir $env:APPDATA\npm` en PowerShell y vuelve a correr el comando.
- **Archivos `.env`:** si el Explorador no muestra la extensión, al guardar con el Bloc de notas puede quedar como `.env.txt`. Es mejor crearlos con el comando `copy` del paso correspondiente.

### Mac

- **Terminal:** usa la app Terminal (o iTerm). Copiar un archivo es `cp`.
- **Docker Desktop:** debe estar abierto antes de `docker compose up -d`. Funciona igual en Macs con chip Intel y con chip Apple (M1 o posterior).
- **Archivos ocultos:** los archivos que empiezan con punto (`.env`, `.env.local`) no se ven en Finder. Para mostrarlos pulsa `Cmd + Shift + .`. En VS Code sí aparecen siempre.
- **`curl`:** viene instalado y funciona tal como está en el README.
- **Node.js:** si no lo tienes, instálalo desde nodejs.org, o con Homebrew: `brew install node`.

---

## 3. Primer arranque (paso a paso)

Todo se hace desde la terminal, en la carpeta del proyecto (`CarsBelen/`). Necesitas **dos terminales abiertas a la vez**: una para el back (paso 3) y otra para el front (paso 5). Los pasos 1, 2 y 4 se hacen una sola vez; después solo se repiten los pasos 3 y 5.

### Paso 1. Levantar la base de datos

```bash
docker compose up -d
```

- `docker compose up` crea y arranca los servicios definidos en `docker-compose.yml` (aquí, PostgreSQL).
- `-d` (detached) lo deja corriendo en segundo plano para poder seguir usando la terminal.
- Los datos quedan guardados en un volumen de Docker (`pgdata`), así que **no se pierden al apagar la computadora**.

Comprobar que está encendida:

```bash
docker compose ps
```

Debe aparecer el servicio `db` con estado `running`. Las credenciales de desarrollo están en `docker-compose.yml`.

### Paso 2. Configurar y preparar el Back End

```bash
cd server
```

Crea el archivo de variables de entorno copiando el ejemplo:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
copy .env.example .env
```

El `.env` dice a qué puerto escucha el back, desde qué dirección se permite que lo llame el front (`CLIENT_URL`) y cómo conectarse a la base de datos (`DATABASE_URL`). El ejemplo ya viene con los datos de `docker-compose.yml`, así que no hay que cambiar nada para conectarse en desarrollo (para el panel de administración sí conviene poner tu propio `JWT_SECRET`, ver sección 4). El archivo `.env` nunca se sube a git porque puede tener contraseñas.

Instala las librerías:

```bash
npm install
```

Lee `package.json` y descarga todo lo que el back necesita en la carpeta `node_modules/`. Se hace una vez (y otra vez solo si alguien agrega librerías).

Genera el cliente de Prisma:

```bash
npx prisma generate
```

Prisma lee `prisma/schema.prisma` y crea el código TypeScript con el que el back consulta la base (por ejemplo `prisma.vehicle.findMany`). Si cambia el schema, hay que volver a correrlo.

Crea las tablas en la base de datos:

```bash
npx prisma migrate deploy
```

Aplica, en orden, los archivos de `prisma/migrations/`. Cada migración es una modificación de la base de datos (crear tablas, agregar columnas). `deploy` solo **aplica** las que ya existen; no inventa cambios nuevos.

Carga datos de prueba:

```bash
npx prisma db seed
```

Ejecuta `prisma/seed.ts`: crea marcas, modelos, extras y unos 19 autos de ejemplo con fotos de prueba (algunos vendidos o reservados, y algunos con oferta). **Cuidado:** el seed borra los vehículos, marcas y extras antes de crearlos de nuevo, por lo que correrlo otra vez deja el catálogo como al principio. Los usuarios no se borran.

### Paso 3. Encender el Back End

Dentro de `server/`:

```bash
npm run dev
```

Corre `tsx watch src/index.ts`: arranca la API y la **reinicia sola cada vez que guardas un archivo**. Debe aparecer:

```
API listening on http://localhost:4000
```

Comprobar que responde (en otra terminal o en el navegador):

```bash
curl http://localhost:4000/health
```

(En PowerShell de Windows usa `curl.exe` en vez de `curl`, o abre la dirección en el navegador.)

Debe devolver `{"status":"ok"}`. Deja esta terminal abierta.

### Paso 4. Preparar el Front End

En una **terminal nueva**, desde `CarsBelen/`:

```bash
cd client
npm install
```

Instala Next.js, React y el resto de librerías del front.

Crea el archivo de variables de entorno:

```bash
# macOS / Linux / Git Bash
cp .env.example .env.local

# Windows PowerShell
copy .env.example .env.local
```

Contiene una sola línea, `API_URL=http://localhost:4000`: la dirección del back. Si cambias el puerto del back, cámbialo también aquí.

### Paso 5. Encender el Front End

Dentro de `client/`:

```bash
npm run dev
```

Corre `next dev`: arranca el sitio y actualiza el navegador al guardar cambios. Abre **http://localhost:3000**.

Con eso el sitio ya funciona: Home, Catálogo con filtros, Detalle de cada auto, Nosotros y Contacto.

---

## 4. Panel de administración

El panel está en **http://localhost:3000/admin**. Ahí el personal inicia sesión con correo y contraseña para agregar vehículos, editar sus datos, marcarlos como reservados o vendidos y aplicarles promociones. El sitio público se actualiza al instante.

### Preparación (una sola vez)

**1. Clave de sesión.** El back firma las sesiones con una clave secreta, `JWT_SECRET`, que va en `server/.env`. Si copiaste `.env.example`, ya trae una de ejemplo; para uso real genera una propia:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copia el resultado como valor de `JWT_SECRET` en `server/.env` y **reinicia el back** (`Ctrl + C` y `npm run dev`). Si cambias esta clave, las sesiones abiertas se cierran.

**2. Crear el primer usuario.** Dentro de `server/`, con la base de datos encendida:

```bash
npm run create-admin -- correo@ejemplo.com ClaveSegura123 ADMIN
```

- `npm run create-admin` ejecuta `prisma/create-admin.ts`.
- Lo que va después de `--` son los datos: **correo**, **contraseña** (mínimo 8 caracteres) y **rol** (`ADMIN` o `EDITOR`; si no lo pones, queda `EDITOR`).
- La contraseña nunca se guarda tal cual: se guarda cifrada.
- Si el correo ya existe, el mismo comando le **cambia la contraseña y el rol**. Sirve para recuperar el acceso.
- Si la contraseña tiene símbolos como `$`, `&` o `!`, escríbela entre comillas simples: `'Clave$egura1'`.

**3.** Abre http://localhost:3000/admin e inicia sesión. La sesión dura 8 horas.

### Roles

| Rol | Puede |
|---|---|
| `ADMIN` | Todo: agregar, editar, cambiar estado, aplicar promociones y **eliminar** vehículos |
| `EDITOR` | Agregar, editar, cambiar estado y aplicar promociones. **No** puede eliminar |

### Qué se hace en el panel

| Quiero... | Dónde |
|---|---|
| Ver todos los vehículos (también reservados y vendidos) y buscar por marca, modelo o matrícula | `/admin` |
| Marcar un auto como vendido, reservarlo o dejarlo disponible | Botones en cada fila del listado, o la sección **Estado** de la ficha |
| Agregar un vehículo | **+ Agregar vehículo** |
| Aplicar o quitar una promoción | Ficha del vehículo, sección **Promoción** (precio y fecha de fin) |
| Cambiar matrícula, precio, kilometraje, fotos, equipamiento, etc. | Ficha del vehículo, sección **Datos del vehículo** |
| Agregar una marca o un equipamiento que no existe | Campos "Marca nueva" y "Equipamiento nuevo" del formulario |
| Eliminar un vehículo (solo `ADMIN`) | Final de la ficha |

Cosas que conviene saber:

- Los vehículos **reservados o vendidos dejan de salir** en el catálogo público. Si un auto solo se vendió, es mejor marcarlo como vendido que eliminarlo.
- La **promoción** necesita precio y fecha de fin, el precio debe ser menor al normal, y termina al final de ese día (hora de Costa Rica). Cuando vence, el sitio vuelve a mostrar el precio normal sin que nadie haga nada.
- La **matrícula** solo se ve en el panel; el sitio público nunca la muestra.
- Las **fotos** se agregan pegando enlaces, uno por línea; la primera es la portada. Solo se aceptan enlaces de `res.cloudinary.com` (fotos reales) y `picsum.photos` (fotos de prueba). Para permitir otro dominio, agrégalo en `client/src/lib/images.ts`.

### Seguridad: cómo está protegido

- La contraseña se guarda cifrada (`bcrypt`), nunca en texto.
- Al iniciar sesión, el back entrega un token que el front guarda en una cookie `httpOnly`: ningún script del navegador puede leerla.
- Cada acción del panel la valida el back: sin sesión válida responde `401`, y sin el rol correcto responde `403`.
- Después de 10 intentos fallidos de login en 15 minutos, el back bloquea más intentos de ese correo.
- Las páginas de `/admin` le piden a Google que no las indexe.

### Rutas nuevas de la API

Todas (menos el login) exigen el encabezado `Authorization: Bearer <token>`.

| Ruta | Qué hace |
|---|---|
| `POST /auth/login` | Recibe `{ email, password }` y devuelve `{ token, user }` |
| `GET /auth/me` | Devuelve el usuario de la sesión |
| `GET /admin/vehicles?q=&status=&page=` | Lista con todos los estados y la matrícula |
| `GET /admin/vehicles/:id` | Un vehículo con su matrícula |
| `POST /admin/vehicles` | Agrega un vehículo (con `images`: lista de URLs) |
| `PUT /admin/vehicles/:id` | Edita datos, equipamiento y fotos |
| `PATCH /admin/vehicles/:id/status` | Cambia el estado: `{ "status": "SOLD" }` |
| `PATCH /admin/vehicles/:id/offer` | Aplica `{ offerPrice, offerEndsAt }` o quita con `null` en ambos |
| `DELETE /admin/vehicles/:id` | Elimina (solo `ADMIN`) |
| `GET /admin/extras`, `POST /admin/extras` | Lista y crea equipamiento |
| `POST /admin/brands` | Crea una marca (si ya existe, devuelve la existente) |

Probarlo a mano (en Windows PowerShell usa `curl.exe`):

```bash
curl -X POST http://localhost:4000/auth/login -H "Content-Type: application/json" -d '{"email":"correo@ejemplo.com","password":"ClaveSegura123"}'
# copia el "token" de la respuesta y úsalo así:
curl http://localhost:4000/admin/vehicles -H "Authorization: Bearer <token>"
```

---

## 5. Uso diario (cuando ya está instalado)

Cada vez que vayas a trabajar solo necesitas:

| Terminal | Carpeta | Comando |
|---|---|---|
| 1 | raíz (`CarsBelen/`) | `docker compose up -d` (si Docker no la encendió solo) |
| 2 | `server/` | `npm run dev` |
| 3 | `client/` | `npm run dev` |

Para apagar: `Ctrl + C` en las terminales del back y del front, y `docker compose stop` para detener la base de datos (los datos se conservan).

---

## 6. Referencia de comandos

### Raíz (base de datos)

| Comando | Qué hace |
|---|---|
| `docker compose up -d` | Enciende la base de datos en segundo plano |
| `docker compose stop` | La apaga **sin** borrar datos |
| `docker compose down` | Apaga y elimina el contenedor (los datos siguen en el volumen) |
| `docker compose down -v` | Apaga y **borra también todos los datos** |
| `docker compose logs db` | Muestra los mensajes de la base, útil si algo falla |

### `server/`

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las librerías |
| `npm run dev` | Back en modo desarrollo (se reinicia al guardar) |
| `npm run build` | Compila TypeScript a JavaScript en `dist/` |
| `npm start` | Ejecuta la versión compilada (`dist/index.js`); primero hay que correr `build` |
| `npx tsc --noEmit` | Revisa errores de tipos sin generar archivos |
| `npx prisma generate` | Regenera el cliente de Prisma tras cambiar el schema |
| `npx prisma migrate deploy` | Aplica las migraciones existentes |
| `npx prisma migrate dev --name <nombre>` | **Para desarrollar:** crea y aplica una migración nueva después de editar `schema.prisma` |
| `npx prisma db seed` | Recarga los datos de prueba |
| `npx prisma studio` | Abre una página web para ver y editar las tablas |
| `npm run create-admin -- <correo> <clave> [ADMIN\|EDITOR]` | Crea (o actualiza) un usuario del panel de administración |

### `client/`

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las librerías |
| `npm run dev` | Sitio en modo desarrollo (http://localhost:3000) |
| `npm run build` | Genera la versión optimizada para producción. **Necesita el back encendido**, porque algunas páginas piden datos al construirse |
| `npm start` | Sirve la versión construida con `build` |
| `npm run lint` | Revisa el estilo del código |
| `npx tsc --noEmit` | Revisa errores de tipos |

---

## 7. Probar la API a mano

Con el back encendido (el navegador sirve igual que `curl`):

| Dirección | Qué devuelve |
|---|---|
| `http://localhost:4000/health` | `{"status":"ok"}` |
| `http://localhost:4000/vehicles` | Autos disponibles, 12 por página |
| `http://localhost:4000/vehicles?brand=Toyota,Kia&sort=price_asc` | Filtra por marcas y ordena por precio ascendente |
| `http://localhost:4000/vehicles?bodyType=SUV&fuel=DIESEL` | Filtra por carrocería y combustible |
| `http://localhost:4000/vehicles?onOffer=true` | Solo autos con oferta vigente |
| `http://localhost:4000/vehicles?page=2&limit=6` | Paginación |
| `http://localhost:4000/vehicles/filters` | Opciones disponibles para los filtros |
| `http://localhost:4000/vehicles/<id>` | Detalle de un auto (copia un `id` de la lista) |
| `http://localhost:4000/brands` | Marcas con la cantidad de autos disponibles |

Los filtros aceptan varios valores separados por coma, y se pueden combinar.

---

## 8. Estructura del proyecto

```
CarsBelen/
  docker-compose.yml        Base de datos PostgreSQL
  server/
    prisma/
      schema.prisma         Tablas y relaciones
      migrations/           Historial de cambios de la base
      seed.ts               Datos de prueba
    src/
      index.ts              Arranca el servidor
      app.ts                Configura Express (CORS, JSON, rutas)
      routes/               Qué URL existe
      controllers/          Lee la petición y valida con Zod
      services/             Consulta la base con Prisma
      schemas/              Reglas de validación (Zod)
      middleware/           Manejo de errores y sesión (auth, roles, límite de intentos)
      lib/                  Prisma y utilidades de sesión (JWT y contraseñas)
    prisma/create-admin.ts  Crea usuarios del panel
  client/
    src/
      app/
        (site)/             Sitio público (Home, Catálogo, Nosotros, Contacto) con Navbar y Footer
        admin/              Panel de administración: login, listado, agregar y editar
        admin/actions.ts    Acciones del servidor (login, guardar, estado, promoción, eliminar)
      components/           Piezas reutilizables (Navbar, VehicleCard...)
      components/admin/     Piezas del panel (formularios, filas, botones)
      lib/                  Tipos, llamadas a la API, formato, datos de contacto y sesión del panel
      proxy.ts              Manda al login a quien entre a /admin sin sesión
    public/                 Imágenes estáticas (logo.png)
```

El flujo de una petición: **navegador → Next.js (`client`) → Express (`server`) → Prisma → PostgreSQL**, y la respuesta vuelve por el mismo camino.

---

## 9. Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| El sitio muestra la pantalla de error al abrir el Catálogo o el Home | El back no está encendido o `API_URL` está mal | Comprueba `http://localhost:4000/health` y revisa `client/.env.local`. Reinicia `npm run dev` del front después de cambiar el `.env.local` |
| `Can't reach database server at localhost:5432` | La base de datos está apagada | `docker compose up -d` y `docker compose ps` |
| `Authentication failed` al migrar | `DATABASE_URL` no coincide con `docker-compose.yml` | Copia de nuevo `.env.example` a `.env` |
| `EADDRINUSE: address already in use :::4000` (o `:3000`) | Ya hay otro programa usando ese puerto | Cierra la terminal que lo está usando, o cambia `PORT` en `server/.env` (y `API_URL` en el client) |
| Error de CORS en la consola del navegador | `CLIENT_URL` del back no es la dirección del front | En `server/.env` debe ser `http://localhost:3000`; reinicia el back |
| Las fotos no cargan | El front solo permite imágenes de `picsum.photos`, `fastly.picsum.photos` y `res.cloudinary.com` | Agrega el dominio en `client/next.config.ts` (`remotePatterns`) y reinicia el front |
| `Property 'vehicle' does not exist on type 'PrismaClient'` | Falta generar el cliente de Prisma | `npx prisma generate` dentro de `server/` |
| El catálogo está vacío | No se corrió el seed | `npx prisma db seed` dentro de `server/` |
| Cambié `schema.prisma` y nada cambia | Falta crear la migración | `npx prisma migrate dev --name <descripcion>` |
| `Falta JWT_SECRET en server/.env` | El `.env` del back no tiene la clave de sesión | Agrega `JWT_SECRET` (ver sección 4) y reinicia el back |
| "Correo o contraseña incorrectos" con datos correctos | El usuario no existe o la contraseña es otra | Corre de nuevo `npm run create-admin -- correo clave ADMIN` |
| "Demasiados intentos" | Más de 10 intentos fallidos en 15 minutos | Espera unos minutos o reinicia el back |
| "Foto no permitida" al guardar un vehículo | El enlace no es de un dominio autorizado | Usa Cloudinary o agrega el dominio en `client/src/lib/images.ts` |
| `ENOENT ... AppData\Roaming\npm` (Windows) | Falta una carpeta de npm | `mkdir $env:APPDATA\npm` en PowerShell |

---

## 10. Notas

- `public/logo.png` es un marcador de posición: reemplázalo por el logo real.
- Los teléfonos, el WhatsApp, las redes sociales y los testimonios son datos de ejemplo. Se editan en `client/src/lib/contact.ts` y `client/src/lib/content.ts`, sin tocar los componentes.
- Los precios se muestran en dólares (`USD`); la moneda se cambia en `client/src/lib/format.ts`.
- Los archivos `.env` y `.env.local` tienen datos de configuración: **no se suben a git**. Lo que sí se comparte son los `.env.example`.

## 11. Publicar en internet

La lista paso a paso (qué variables agregar y en qué servicio) está en el documento «Cars Belén — Checklist para publicar». En resumen: base de datos PostgreSQL en la nube → API (`server`) → sitio (`client`), y al final crear el primer administrador con `npm run create-admin`.
