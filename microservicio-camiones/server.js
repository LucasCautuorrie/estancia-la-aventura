const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { initializeDatabase } = require('./config/database');
const camionesRoutes = require('./routes/camionesRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Rutas
app.use('/api', camionesRoutes);

// Ruta de salud
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        service: 'Microservicio Camiones',
        database: 'PostgreSQL',
        timestamp: new Date().toISOString()
    });
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: err.message
    });
});

// Inicializar base de datos y arrancar servidor
async function startServer() {
    try {
        await initializeDatabase();
        app.listen(PORT, () => {
            console.log('═══════════════════════════════════════════════════════');
            console.log('  🚚 Microservicio Camiones - Estancia La Aventura');
            console.log('═══════════════════════════════════════════════════════');
            console.log(`  ✅ Servidor escuchando en: http://localhost:${PORT}`);
            console.log(`  📊 Base de datos: PostgreSQL`);
            console.log(`  📡 API disponible en: http://localhost:${PORT}/api`);
            console.log('═══════════════════════════════════════════════════════');
        });
    } catch (error) {
        console.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

startServer();