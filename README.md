
# 🌾 Sistema de Gestión - Estancia La Aventura

Sistema web de microservicios para la gestión integral de una estancia rural

##  Características Principales

###  Módulo de Cargas de Camiones
- Registro de tickets de balanza con:
  - Fecha, número de ticket, patente del camión
  - Kilos, precio total y precio por kilo (calculado automáticamente)
  - Chofer, producto y observaciones
- Listado completo de cargas con búsqueda y filtrado
- Edición y eliminación de registros
- Generación de informes PDF con cargas seleccionadas
- Estadísticas de cargas y kilos procesados

###  Módulo de Siembra
- **Gestión de Lotes:**
  - Registro de lotes con nombre, hectáreas y ubicación
  - Tipo de suelo y observaciones
  - Contador de siembras por lote
  
- **Gestión de Siembras:**
  - Fecha de siembra y lote asociado
  - Tipo de semilla y variedad utilizada
  - Cantidad de semilla, unidad de medida y densidad
  - Método de siembra y costo de semilla
  - Fecha de cosecha estimada
  - Estados: sembrado, emergencia, crecimiento, floración, maduración, cosechado
  - Observaciones detalladas

- Generación de informes PDF con siembras seleccionadas
- Estadísticas de lotes y hectáreas en producción

##  Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (HTML/CSS/JS)               │
│                      Puerto: 5500                        │
└─────────────────────────────────────────────────────────┘
                           │
                           │
           ┌───────────────┴───────────────┐
           │                               │
           ▼                               ▼
┌─────────────────────────┐   ┌─────────────────────────┐
│  Microservicio Camiones │   │  Microservicio Siembra  │
│    Node.js + Express    │   │    Node.js + Express    │
│      Puerto: 3001       │   │      Puerto: 3002       │
└─────────────────────────┘   └─────────────────────────┘
           │                               │
           ▼                               ▼
┌─────────────────────────┐   ┌─────────────────────────┐
│     SQL Server          │   │      PostgreSQL         │
│  EstanciaCamiones (DB)  │   │  estancia_siembra (DB)  │
└─────────────────────────┘   └─────────────────────────┘
```

##  Stack Tecnológico

### Backend
- **Node.js** v18+ con Express.js
- **SQL Server** para gestión de camiones
- **PostgreSQL** para gestión de siembra
- **PDFKit** para generación de informes

### Frontend
- **HTML5** con estructura semántica
- **CSS3** con diseño responsivo y estética rural
- **JavaScript** vanilla (sin frameworks pesados)
- Sin dependencias CDN (funciona offline)

##  Instalación

### Requisitos Previos
1. Node.js v18 o superior
2. SQL Server Express
3. PostgreSQL 14 o superior
4. Visual Studio Code

### Pasos de Instalación

1. **Clonar el repositorio o descargar los archivos**

2. **Instalar dependencias del Microservicio de Camiones:**
```bash
cd microservicio-camiones
npm install
```

3. **Instalar dependencias del Microservicio de Siembra:**
```bash
cd ../microservicio-siembra
npm install
```

4. **Configurar las bases de datos:**

**SQL Server:**
```sql
CREATE DATABASE EstanciaCamiones;
```

**PostgreSQL:**
```sql
CREATE DATABASE estancia_siembra;
```

5. **Configurar archivos .env:**

Copiar `.env.example` a `.env` en cada microservicio y completar con tus credenciales.

**microservicio-camiones/.env:**
```env
PORT=3001
DB_SERVER=localhost
DB_DATABASE=EstanciaCamiones
DB_USER=sa
DB_PASSWORD=TuPassword
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
```

**microservicio-siembra/.env:**
```env
PORT=3002
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=estancia_siembra
DB_USER=postgres
DB_PASSWORD=TuPassword
```

6. **Iniciar los servicios:**

Terminal 1 - Microservicio Camiones:
```bash
cd microservicio-camiones
node server.js
```

Terminal 2 - Microservicio Siembra:
```bash
cd microservicio-siembra
node server.js
```

Terminal 3 - Frontend:
```bash
cd frontend
# Abrir index.html con Live Server o directamente en el navegador
```

##  Uso del Sistema

### Inicio
Al abrir la aplicación verás el dashboard principal con acceso rápido a:
- Módulo de Cargas de Camiones
- Módulo de Gestión de Siembra
- Estadísticas generales

### Registrar una Carga de Camión
1. Ir a "🚚 Camiones"
2. Click en "+ Nueva Carga"
3. Completar los datos del formulario
4. El precio por kilo se calcula automáticamente
5. Click en "Guardar Carga"

### Gestionar Siembras
1. Ir a "🌱 Siembra"
2. **Primero crear un lote:**
   - Tab "📋 Lotes"
   - Click en "+ Nuevo Lote"
   - Completar datos (nombre, hectáreas, ubicación)
   - Guardar
3. **Luego registrar siembras:**
   - Tab "🌾 Siembras"
   - Click en "+ Nueva Siembra"
   - Seleccionar lote, fecha, tipo y variedad de semilla
   - Completar datos opcionales
   - Guardar

### Generar Informes PDF
1. En la tabla, seleccionar las cargas/siembras deseadas
2. Click en "📄 Generar PDF"
3. El archivo se descarga automáticamente

##  Optimización para Zonas Rurales

### Características de Rendimiento
- ✅ **Sin dependencias externas** (CDNs)
- ✅ **Funcionamiento local** (localhost)
- ✅ **Interfaz liviana** (<100KB)
- ✅ **Sin JavaScript pesado** (no frameworks)
- ✅ **Caché del navegador** habilitado
- ✅ **Mínimas peticiones HTTP**

### Ventajas
- Funciona sin internet una vez instalado
- Rápido incluso con poca señal
- Bajo consumo de datos
- Compatible con equipos básicos

##  Seguridad

- Validación de datos en cliente y servidor
- Prevención de inyección SQL (prepared statements)
- CORS configurado
- Sin exposición de credenciales

##  Mantenimiento

### Backup de Bases de Datos

**SQL Server:**
```sql
BACKUP DATABASE EstanciaCamiones
TO DISK = 'C:\Backups\EstanciaCamiones.bak'
```

**PostgreSQL:**
```bash
pg_dump -U postgres estancia_siembra > backup_siembra.sql
```

### Logs
Los logs se muestran en la terminal donde se ejecutan los servicios.

## Estructura de Archivos

```
estancia-la-aventura/
│
├── frontend/
│   ├── index.html              # Página principal
│   ├── css/
│   │   └── styles.css          # Estilos con tema rural
│   └── js/
│       ├── utils.js            # Utilidades generales
│       ├── camiones.js         # Lógica de camiones
│       └── siembra.js          # Lógica de siembra
│
├── microservicio-camiones/
│   ├── server.js               # Servidor principal
│   ├── package.json
│   ├── .env.example
│   ├── config/
│   │   └── database.js         # Conexión SQL Server
│   ├── controllers/
│   │   └── camionesController.js
│   └── routes/
│       └── camionesRoutes.js
│
├── microservicio-siembra/
│   ├── server.js               # Servidor principal
│   ├── package.json
│   ├── .env.example
│   ├── config/
│   │   └── database.js         # Conexión PostgreSQL
│   ├── controllers/
│   │   └── siembraController.js
│   └── routes/
│       └── siembraRoutes.js
│
├── GUIA_INSTALACION.md         # Guía detallada
└── README.md                   # Este archivo
```

##  Solución de Problemas

### Error: "Cannot connect to database"
- Verificar que los servicios de base de datos estén corriendo
- Revisar credenciales en archivos .env
- Verificar puertos (SQL Server: 1433, PostgreSQL: 5432)

### El frontend no carga datos
- Verificar que ambos microservicios estén corriendo
- Abrir la consola del navegador (F12) para ver errores
- Verificar las URLs en los archivos JavaScript

### Puerto en uso
- Cambiar el puerto en el archivo .env del microservicio
- O cerrar la aplicación que usa ese puerto

##  Soporte

Para más información o asistencia, consultar:
- `3573-466860` -
- `` -

##  Licencia

Sistema desarrollado por Sous Three para uso interno de Estancia La Aventura.

---

**Desarrollado por Sous Three para el campo argentino 🇦🇷**
