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
        // Usar esquema siembra
        options: '-c search_path=siembra,public'
    });
} else {
    // Configuración para LOCAL (localhost)
    console.log('💻 Usando configuración local (localhost)');
    pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_DATABASE || 'estancia_siembra',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    });
}

pool.on('connect', (client) => {
    console.log('✅ Conectado a PostgreSQL (Siembra)');
    if (process.env.DATABASE_URL) {
        // Configurar search_path para Supabase
        client.query('SET search_path TO siembra, public');
    }
});

pool.on('error', (err) => {
    console.error('❌ Error inesperado en PostgreSQL:', err);
});

async function initializeDatabase() {
    const client = await pool.connect();
    try {
        if (process.env.DATABASE_URL) {
            // En Supabase, usar esquema siembra
            await client.query('SET search_path TO siembra, public');
            
            // Verificar/crear esquema
            await client.query('CREATE SCHEMA IF NOT EXISTS siembra');
            
            console.log('✅ Usando esquema siembra en Supabase');
        }
        
        // Tabla de Lotes
        await client.query(`
            CREATE TABLE IF NOT EXISTS lotes (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL UNIQUE,
                hectareas DECIMAL(10,2) NOT NULL CHECK (hectareas > 0),
                ubicacion TEXT,
                tipo_suelo VARCHAR(50),
                observaciones TEXT,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        
        // Tabla de Siembras
        await client.query(`
            CREATE TABLE IF NOT EXISTS siembras (
                id SERIAL PRIMARY KEY,
                lote_id INTEGER REFERENCES lotes(id) ON DELETE CASCADE,
                fecha_siembra DATE NOT NULL,
                tipo_semilla VARCHAR(100) NOT NULL,
                variedad_semilla VARCHAR(100) NOT NULL,
                cantidad_semilla DECIMAL(10,2) CHECK (cantidad_semilla >= 0),
                unidad_medida VARCHAR(20),
                densidad_siembra DECIMAL(10,2),
                metodo_siembra VARCHAR(50),
                costo_semilla DECIMAL(12,2) CHECK (costo_semilla >= 0),
                fecha_cosecha_estimada DATE,
                estado VARCHAR(50) DEFAULT 'sembrado',
                observaciones TEXT,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT chk_fecha_cosecha CHECK (fecha_cosecha_estimada IS NULL OR fecha_cosecha_estimada >= fecha_siembra)
            );
        `);
        
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_siembras_lote ON siembras(lote_id);
            CREATE INDEX IF NOT EXISTS idx_siembras_fecha ON siembras(fecha_siembra);
            CREATE INDEX IF NOT EXISTS idx_siembras_estado ON siembras(estado);
            CREATE INDEX IF NOT EXISTS idx_lotes_nombre ON lotes(nombre);
        `);
        
        console.log('✅ Tablas lotes y siembras verificadas/creadas');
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