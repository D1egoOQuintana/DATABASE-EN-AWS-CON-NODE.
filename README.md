# API de Gestión de Contactos

Aplicación completa en Node.js con Express, Sequelize y MySQL para gestionar contactos con soporte de carga de fotos en almacenamiento local.

## 🚀 Características

- ✅ **Frontend moderno** - Interfaz web completa y responsive
- ✅ CRUD completo de contactos
- ✅ Búsqueda por apellidos con LIKE
- ✅ Carga de fotos con preview en tiempo real
- ✅ Validación de datos con Sequelize
- ✅ Dockerizado con docker-compose
- ✅ Variables de entorno para configuración
- ✅ **Sin necesidad de AWS S3** - Perfecto para AWS Academy

## 📋 Requisitos Previos

- Node.js 18+ (para desarrollo local)
- Docker y Docker Compose (para despliegue)
- MySQL 8.0+ (si se ejecuta localmente sin Docker)

## 🔧 Instalación

### 1. Clonar e instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copiar el archivo `.env.example` a `.env` y configurar las variables:

```bash
cp .env.example .env
```

Editar el archivo `.env` con tus credenciales:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=tu_password
DB_NAME=contactos_db

# Server Configuration
PORT=3000
```

### 3. Ejecutar con Docker Compose

```bash
docker-compose up -d
```

La aplicación estará disponible en `http://localhost:80`

### 4. Ejecutar en desarrollo (local)

```bash
npm start
```

La aplicación estará disponible en `http://localhost:3000`

## 🌐 Acceso a la Aplicación

Una vez iniciada, podrás acceder a:

- **Frontend (Interfaz Web)**: `http://localhost:80` o `http://localhost:3000`
- **API REST**: `http://localhost:80/contactos` o `http://localhost:3000/contactos`

## 📚 Endpoints API

### Listar todos los contactos
```http
GET /contactos
```

**Respuesta:**
```json
{
  "success": true,
  "count": 2,
  "data": [...]
}
```

### Buscar contactos por apellido
```http
GET /contactos/search?apellido=García
```

**Respuesta:**
```json
{
  "success": true,
  "count": 1,
  "query": "García",
  "data": [...]
}
```

### Crear un contacto
```http
POST /contactos
Content-Type: multipart/form-data
```

**Body (form-data):**
- `nombre` (string, requerido)
- `apellidos` (string, requerido)
- `correo` (string, requerido)
- `fecha_nac` (date, requerido) - Formato: YYYY-MM-DD
- `foto` (file, opcional) - Imagen JPG, PNG o GIF

**Respuesta:**
```json
{
  "success": true,
  "message": "Contacto creado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Juan",
    "apellidos": "García Pérez",
    "correo": "juan@example.com",
    "fecha_nac": "1990-05-15",
    "foto_url": "/uploads/contacto-1699123456789.jpg"
  }
}
```

### Actualizar un contacto
```http
PUT /contactos/:id
Content-Type: multipart/form-data
```

**Body (form-data):**
- Mismos campos que POST (todos opcionales)

### Eliminar un contacto
```http
DELETE /contactos/:id
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Contacto eliminado exitosamente",
  "data": { "id": 1 }
}
```

## 🗄️ Modelo de Datos

### Tabla: contactos

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | INT | ID autoincremental (PK) |
| nombre | VARCHAR(100) | Nombre del contacto |
| apellidos | VARCHAR(100) | Apellidos del contacto |
| correo | VARCHAR(150) | Email único |
| fecha_nac | DATE | Fecha de nacimiento |
| foto_url | VARCHAR(500) | URL de la foto en S3 (opcional) |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Fecha de actualización |

## 🐳 Docker

### Construir la imagen
```bash
docker build -t contactos-app .
```

### Ejecutar con docker-compose
```bash
# Iniciar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

## 📦 Estructura del Proyecto

```
lab1333/
├── config/
│   └── database.js          # Configuración de Sequelize
├── models/
│   └── Contacto.js          # Modelo de Contacto
├── routes/
│   └── contactos.js         # Rutas de la API
├── utils/
│   └── fileUpload.js        # Utilidad para guardar archivos localmente
├── public/                  # Frontend
│   ├── index.html          # Página principal
│   ├── css/
│   │   └── styles.css      # Estilos
│   └── js/
│       └── app.js          # Lógica del frontend
├── uploads/                 # Carpeta para fotos (creada automáticamente)
│   ├── temp/               # Archivos temporales
│   └── .gitkeep
├── .env.example            # Ejemplo de variables de entorno
├── .gitignore              # Archivos ignorados por Git
├── docker-compose.yml      # Configuración de Docker Compose
├── Dockerfile              # Configuración de Docker
├── index.js                # Punto de entrada de la aplicación
├── package.json            # Dependencias y scripts
└── README.md               # Este archivo
```

## 🔐 Seguridad

- Las credenciales se gestionan mediante variables de entorno
- Se validan los tipos de archivo permitidos (solo imágenes)
- Límite de tamaño de archivo: 5MB
- La aplicación corre con usuario no root en Docker
- Carpeta `uploads/` con permisos controlados

## 🛠️ Tecnologías Utilizadas

- **Node.js 18** - Runtime de JavaScript
- **Express 4** - Framework web
- **Sequelize 6** - ORM para MySQL
- **MySQL 8** - Base de datos
- **Multer** - Manejo de archivos multipart
- **Docker** - Contenedores

## 📝 Notas Importantes

1. **Almacenamiento Local**: Las fotos se guardan en la carpeta `uploads/` del servidor, no en S3.

2. **Acceso a las Fotos**: Las fotos son accesibles públicamente vía:
   ```
   http://localhost:80/uploads/contacto-1699123456789.jpg
   ```

3. **Persistencia con Docker**: El volumen `uploads_data` asegura que las fotos no se pierdan al reiniciar el contenedor.

4. **Permisos**: Asegúrate de que la carpeta `uploads/` tenga permisos de escritura:
   ```bash
   chmod -R 755 uploads/
   ```

5. **Base de datos**: La primera vez que se ejecuta, Sequelize creará automáticamente la tabla `contactos`.

## 🆚 Ventajas vs S3

| Característica | Con S3 | Sin S3 (Local) |
|---------------|--------|----------------|
| Permisos IAM | ✅ Requerido | ❌ No necesario |
| Costo | 💰 Paga por uso | 💰 Gratis |
| Escalabilidad | ⚡ Alta | ⚡ Limitada por disco |
| Complejidad | 🔧 Media | 🔧 Baja |
| AWS Academy | ⚠️ Puede estar bloqueado | ✅ Funciona siempre |

**Ideal para**: Desarrollo, pruebas, AWS Academy, proyectos pequeños

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor, abre un issue primero para discutir los cambios que te gustaría hacer.

## 📄 Licencia

ISC
