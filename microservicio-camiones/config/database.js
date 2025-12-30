const { Pool } = require('pg');
require('dotenv').config();

let pool;

// Detectar si estamos en Render (usa DATABASE_URL) o local (usa variables individuales)
if (process.env.DATABASE_URL) {
    // Configuración para RENDER/SUPABASE (en la nube)
    console.log('🌐 Usando configuración en la nube (DATABASE_URL)');
    pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false
        },
        // Usar esquema camiones
        options: '-c search_path=camiones,public'
    });
} else {
    // Configuración para LOCAL (localhost)
    console.log('💻 Usando configuración local (localhost)');
    pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_DATABASE || 'estancia_camiones',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    });
}

pool.on('connect', (client) => {
    console.log('✅ Conectado a PostgreSQL (Camiones)');
    if (process.env.DATABASE_URL) {
        // Configurar search_path para Supabase
        client.query('SET search_path TO camiones, public');
    }
});

pool.on('error', (err) => {
    console.error('❌ Error inesperado en PostgreSQL:', err);
});

async function initializeDatabase() {
    const client = await pool.connect();
    try {
        if (process.env.DATABASE_URL) {
            // En Supabase, usar esquema camiones
            await client.query('SET search_path TO camiones, public');
            
            // Verificar/crear esquema
            await client.query('CREATE SCHEMA IF NOT EXISTS camiones');
            
            console.log('✅ Usando esquema camiones en Supabase');
        }
        
        // Crear tabla (funciona tanto local como Supabase)
        await client.query(`
            CREATE TABLE IF NOT EXISTS cargas_camiones (
                id SERIAL PRIMARY KEY,
                fecha DATE NOT NULL,
                numero_ticket VARCHAR(50) NOT NULL,
                patente_camion VARCHAR(20) NOT NULL,
                kilos DECIMAL(10,2) NOT NULL CHECK (kilos > 0),
                precio_total DECIMAL(12,2) NOT NULL CHECK (precio_total >= 0),
                precio_por_kilo DECIMAL(10,2) NOT NULL CHECK (precio_por_kilo >= 0),
                chofer VARCHAR(100),
                producto VARCHAR(100),
                observaciones TEXT,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_cargas_fecha ON cargas_camiones(fecha);
            CREATE INDEX IF NOT EXISTS idx_cargas_patente ON cargas_camiones(patente_camion);
            CREATE INDEX IF NOT EXISTS idx_cargas_ticket ON cargas_camiones(numero_ticket);
        `);
        
        console.log('✅ Tabla cargas_camiones verificada/creada');
    } catch (error) {
        console.error('❌ Error inicializando base de datos:', error);
        throw error;
    } finally {
        client.release();
    }
}

module.exports = {
    pool,
    initializeDatabase
};