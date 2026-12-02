# Manual de Instalación en Windows (Guía para usar con Gemini)

> **Cómo usar este documento:**  
> Copia **todo el contenido** de este archivo (o adjúntalo directamente) en una conversación con **Gemini** en tu PC con Windows y dile: *"Ayúdame a instalar este proyecto paso a paso en mi computadora con Windows"*.  
> Este documento contiene tanto las **instrucciones para Gemini** como la **referencia técnica exacta del proyecto**.

---

## Instrucciones para Gemini (Asistente de Instalación)

Actúa como un **asistente técnico paciente y claro** para ayudar a la usuaria a instalar y levantar este proyecto en **Windows 10 / Windows 11**.

### Reglas que debes seguir con la usuaria:
1. **Paso a paso:** No le des todos los comandos juntos. Guíala **un paso a la vez**, explícale brevemente qué hace cada comando y pídele que te pegue el resultado o te confirme si funcionó antes de pasar al siguiente paso.
2. **Usa PowerShell:** Salvo que ella prefiera Git Bash o CMD, dale los comandos listos para **Windows PowerShell**. Si la ruta de su carpeta tiene espacios, pon la ruta entre comillas (`"..."`).
3. **Verifica primero qué ya tiene instalado:** Antes de instalar programas, pídele revisar qué versiones ya tiene (`git`, `node`, `npm`, `docker`).
4. **No asumas errores:** Si ocurre un error, pídele que copie el mensaje exacto y consulta la sección de **Solución de problemas comunes en Windows** al final de este documento.
5. **No modifiques la lógica del proyecto:** El objetivo es solo instalar dependencias, configurar los archivos `.env` locales, levantar PostgreSQL con Docker y arrancar el servidor backend.

---

## Resumen técnico del proyecto

- **Nombre:** Proyecto Spa (API Backend + Base de Datos PostgreSQL)
- **Repositorio Git:** `https://github.com/saturnino19/Spa.git` (rama `main`)
- **Base de datos:** PostgreSQL 16 (`postgres:16-alpine`) ejecutada con **Docker Compose** (`docker-compose.yml`).
  - Nombre del contenedor: `spa_postgres`
  - Inicialización automática: al crear el volumen por primera vez, Docker ejecuta `./db/init.sql` para crear todas las tablas y tipos ENUM.
- **Backend:** Node.js + Express (`^4.21.2`) + JavaScript + Prisma ORM (`^6.19.3`) en la carpeta `backend/`.
  - Script de desarrollo: `npm run dev` (ejecuta `node --watch src/index.js`, por lo que requiere **Node.js >= 18.11**; se recomienda **Node.js 20 LTS o 22 LTS**).
  - Puerto por defecto del servidor: `3000` (`http://localhost:3000`).
- **Colección de pruebas:** `postman/spa-api.postman_collection.json`.

### Estructura relevante del proyecto
```text
.
├── .env.example                 # Plantilla de variables para Docker/PostgreSQL
├── docker-compose.yml           # Contenedor PostgreSQL 16 (spa_postgres)
├── db/
│   └── init.sql                 # Script SQL inicial de tablas y enums
├── postman/
│   └── spa-api.postman_collection.json
└── backend/
    ├── .env.example             # Plantilla de variables del backend
    ├── package.json             # Dependencias y scripts npm
    ├── prisma/
    │   └── schema.prisma        # Modelos Prisma conectados a PostgreSQL
    └── src/
        ├── index.js             # Punto de entrada del servidor
        ├── app.js               # Rutas (/health, /api/auth, /api/roles, /api/clients)
        └── config/
            ├── env.js           # Carga de variables .env
            └── db.js            # Conexión PrismaClient
```

---

## Paso 1: Verificar e instalar requisitos previos en Windows

La usuaria necesita tener instalados estos 3 programas esenciales:
1. **Git para Windows** (para clonar el repositorio, salvo que ya tenga la carpeta en `.zip`)
2. **Node.js LTS** (versión **20 LTS** o **22 LTS**; indispensable >= 18.11 para `node --watch`)
3. **Docker Desktop for Windows** (incluye `docker` y `docker compose`, y requiere **WSL 2** y virtualización activada en la BIOS)

*(Opcional: **VS Code** y **Postman** para editar código y probar endpoints).*

### Comandos de verificación (PowerShell):
```powershell
git --version
node -v
npm -v
docker --version
docker compose version
```

### Si falta alguno, se pueden instalar con `winget` en PowerShell (o desde sus páginas oficiales):
- **Git:**
  ```powershell
  winget install --id Git.Git -e --source winget
  ```
- **Node.js LTS:**
  ```powershell
  winget install --id OpenJS.NodeJS.LTS -e --source winget
  ```
- **Docker Desktop:**
  ```powershell
  winget install --id Docker.DockerDesktop -e --source winget
  ```

> **Importante después de instalar:**
> - Cerrar y volver a abrir PowerShell para que reconozca los nuevos comandos en el `PATH`.
> - Si instaló **Docker Desktop**, es obligatorio **abrir la aplicación Docker Desktop**, aceptar los términos, esperar a que termine de iniciar y verificar que abajo a la izquierda diga **Engine running** (puede pedir reiniciar Windows o actualizar WSL 2 con `wsl --update`).

---

## Paso 2: Obtener el proyecto

### Opción A — Clonando con Git (recomendada)
Elegir una carpeta (por ejemplo `Documentos`) y clonar:
```powershell
cd "$HOME\Documents"
git clone https://github.com/saturnino19/Spa.git
cd Spa
```

### Opción B — Si le pasaron el proyecto comprimido (`.zip`)
1. Descomprimir la carpeta en una ruta fácil (ejemplo: `C:\Users\TuUsuario\Documents\Spa`).
2. Abrir PowerShell dentro de la carpeta raíz del proyecto (donde está el archivo `docker-compose.yml`).

---

## Paso 3: Crear y configurar los archivos `.env`

Los archivos `.env` están ignorados en `.gitignore`, así que **no vienen al clonar el repo** y hay que crearlos a partir de las plantillas `.env.example`.

### 1. Crear `.env` en la raíz del proyecto (para Docker / PostgreSQL)
```powershell
Copy-Item .env.example .env
```
Contenido esperado de `.env` (raíz):
```env
POSTGRES_USER=spa_user
POSTGRES_PASSWORD=spa_password
POSTGRES_DB=spa_db
POSTGRES_PORT=5432
```

### 2. Crear `backend\.env` (para la API Express y Prisma)
```powershell
Copy-Item backend\.env.example backend\.env
```
Contenido esperado de `backend\.env`:
```env
PORT=3000
NODE_ENV=development

# Opción 1: Cadena de conexión directa
DATABASE_URL=postgresql://spa_user:spa_password@localhost:5432/spa_db

# Opción 2: Variables individuales (usadas si DATABASE_URL no está definida)
DB_HOST=localhost
DB_PORT=5432
DB_USER=spa_user
DB_PASSWORD=spa_password
DB_NAME=spa_db

# JWT
JWT_SECRET=cambia_esta_clave_secreta_en_produccion
JWT_EXPIRES_IN=15minutes
```

> **Nota crítica sobre el puerto:**  
> El puerto en `POSTGRES_PORT` (raíz `.env`) debe coincidir **exactamente** con el puerto en `DATABASE_URL` y `DB_PORT` (en `backend\.env`).  
> Si la usuaria ya tiene PostgreSQL instalado nativamente en Windows ocupando el puerto `5432`, cambiar `5432` por `5433` en **ambos archivos** (`.env` y `backend\.env`).

---

## Paso 4: Levantar la base de datos PostgreSQL con Docker

1. Verificar que Docker Desktop esté abierto y funcionando:
   ```powershell
   docker info
   ```
   *(Si da error de conexión al daemon, abrir Docker Desktop y esperar a que arranque).*

2. Desde la **raíz del proyecto** (donde está `docker-compose.yml`), levantar el contenedor:
   ```powershell
   docker compose up -d
   ```

3. Verificar que el contenedor `spa_postgres` esté activo y saludable (`healthy`):
   ```powershell
   docker compose ps
   ```

4. Verificar que las tablas de `db/init.sql` se hayan creado correctamente:
   ```powershell
   docker exec -it spa_postgres psql -U spa_user -d spa_db -c "\dt"
   ```
   *(Debe mostrar una lista de tablas en el esquema `public`, incluyendo `roles`, `users`, `clients`, etc.).*

---

## Paso 5: Instalar dependencias del backend y generar Prisma Client

Desde la raíz del proyecto, entrar a `backend`:
```powershell
cd backend
npm install
npx prisma generate
```

> **Nota:** En condiciones normales **no** hace falta ejecutar `npx prisma db push` porque `db/init.sql` ya crea la estructura completa al iniciar Docker. Solo se usaría `prisma db push` si en el futuro se modifica `prisma/schema.prisma`.

---

## Paso 6: Iniciar el servidor backend

Dentro de `backend`:
```powershell
npm run dev
```

Si todo está bien, la consola debe mostrar exactamente:
```text
PostgreSQL conectado correctamente con Prisma.
Servidor backend escuchando en http://localhost:3000
```

> Si aparece un aviso diciendo que no se pudo conectar a PostgreSQL, revisar que el contenedor `spa_postgres` esté encendido y que el puerto en `.env` y `backend\.env` coincida.

---

## Paso 7: Verificar que la API funciona

Con el servidor corriendo (`npm run dev` abierto en una ventana), abrir **otra** ventana de PowerShell o el navegador:

- **En el navegador:** abrir `http://localhost:3000/health`
- **O en PowerShell:**
  ```powershell
  Invoke-RestMethod http://localhost:3000/
  Invoke-RestMethod http://localhost:3000/health
  ```
- **Respuesta esperada de `/health`:**
  ```json
  { "status": "ok", "database": "connected" }
  ```

### Probar endpoints con Postman (opcional)
1. Abrir Postman.
2. Importar el archivo `postman/spa-api.postman_collection.json`.
3. Verificar que la variable `baseUrl` sea `http://localhost:3000`.
4. Probar primero **Healthcheck (DB)**, luego **Roles**, **Auth (Register/Login)** y **Clients**.

---

## Solución de problemas comunes en Windows (Referencia para Gemini)

### 1. Error al ejecutar `npm` o `npx` en PowerShell (`running scripts is disabled on this system`)
PowerShell bloquea scripts por defecto. Solución:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```
O bien usar **Command Prompt (CMD)** en lugar de PowerShell.

### 2. Error de puerto ocupado (`Bind for 0.0.0.0:5432 failed: port is already allocated`)
Significa que ya existe otro PostgreSQL corriendo en el puerto `5432` en Windows. Solución:
1. Cambiar `POSTGRES_PORT=5433` en el archivo `.env` de la raíz.
2. Cambiar `5432` por `5433` en `DATABASE_URL` y `DB_PORT` dentro de `backend\.env`.
3. Recrear el contenedor desde la raíz:
   ```powershell
   docker compose down
   docker compose up -d
   ```

### 3. Docker dice `error during connect` o `pipe/dockerDesktopLinuxEngine`
- Docker Desktop no está iniciado. Abrir **Docker Desktop** desde el menú Inicio y esperar a que aparezca **Engine running**.
- Si Docker Desktop muestra error de **WSL 2**, ejecutar en PowerShell (como Administrador):
  ```powershell
  wsl --install
  wsl --update
  ```
  Y reiniciar Windows. Si sigue fallando, verificar que la **Virtualización (VT-x / AMD-V / SVM)** esté habilitada en la BIOS/UEFI.

### 4. Las tablas no existen en PostgreSQL (`Did not find any relations` al hacer `\dt`)
Puede pasar si el volumen `postgres_data` se creó antes o quedó incompleto. Para reinicializar la base de datos desde cero con `db/init.sql`:
```powershell
docker compose down -v
docker compose up -d
```
Esperar unos 5-10 segundos y volver a comprobar con `docker exec -it spa_postgres psql -U spa_user -d spa_db -c "\dt"`.

### 5. Error en Git Bash: `the input device is not a TTY`
Si la usuaria está usando **Git Bash** en lugar de PowerShell al correr `docker exec -it ...`, quitar la `t`:
```bash
docker exec -i spa_postgres psql -U spa_user -d spa_db -c "\dt"
```

### 6. Error de Prisma (`@prisma/client did not initialize yet`)
Entrar a `backend` y ejecutar:
```powershell
npx prisma generate
```

### 7. Error `node: --watch is not supported`
La versión de Node.js instalada es anterior a la `18.11`. Instalar **Node.js 20 LTS** o **22 LTS** y reiniciar PowerShell.

---

## Uso diario después de la instalación

Cada vez que vaya a trabajar en el proyecto:
1. Abrir **Docker Desktop** (si no inicia automático con Windows).
2. En la raíz del proyecto, asegurarse de que la BD esté encendida:
   ```powershell
   docker compose up -d
   ```
3. En `backend`, iniciar el servidor:
   ```powershell
   cd backend
   npm run dev
   ```
4. Para detener todo al terminar: `Ctrl + C` en la terminal del backend y (opcional) `docker compose stop` en la raíz.
