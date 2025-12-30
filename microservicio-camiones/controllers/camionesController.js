const { pool } = require('../config/database');
const PDFDocument = require('pdfkit');

// Obtener todas las cargas
async function obtenerCargas(req, res) {
    try {
        const result = await pool.query(`
            SELECT * FROM cargas_camiones 
            ORDER BY fecha DESC, fecha_creacion DESC
        `);
        
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error obteniendo cargas:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo cargas',
            error: error.message
        });
    }
}

// Obtener una carga por ID
async function obtenerCargaPorId(req, res) {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM cargas_camiones WHERE id = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Carga no encontrada'
            });
        }
        
        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error obteniendo carga:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo carga',
            error: error.message
        });
    }
}

// Crear nueva carga
async function crearCarga(req, res) {
    try {
        const { 
            fecha, numero_ticket, patente_camion, kilos, precio_total,
            chofer, producto, observaciones 
        } = req.body;
        
        // Validaciones
        if (!fecha || !numero_ticket || !patente_camion || !kilos || !precio_total) {
            return res.status(400).json({
                success: false,
                message: 'Faltan campos obligatorios'
            });
        }
        
        const precio_por_kilo = precio_total / kilos;
        
        const result = await pool.query(
            `INSERT INTO cargas_camiones 
             (fecha, numero_ticket, patente_camion, kilos, precio_total, 
              precio_por_kilo, chofer, producto, observaciones)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
             RETURNING *`,
            [fecha, numero_ticket, patente_camion, kilos, precio_total,
             precio_por_kilo, chofer, producto, observaciones]
        );
        
        res.status(201).json({
            success: true,
            message: 'Carga registrada exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error creando carga:', error);
        res.status(500).json({
            success: false,
            message: 'Error creando carga',
            error: error.message
        });
    }
}

// Actualizar carga
async function actualizarCarga(req, res) {
    try {
        const { id } = req.params;
        const { 
            fecha, numero_ticket, patente_camion, kilos, precio_total,
            chofer, producto, observaciones 
        } = req.body;
        
        const precio_por_kilo = precio_total / kilos;
        
        const result = await pool.query(
            `UPDATE cargas_camiones 
             SET fecha = $1, numero_ticket = $2, patente_camion = $3,
                 kilos = $4, precio_total = $5, precio_por_kilo = $6,
                 chofer = $7, producto = $8, observaciones = $9
             WHERE id = $10
             RETURNING *`,
            [fecha, numero_ticket, patente_camion, kilos, precio_total,
             precio_por_kilo, chofer, producto, observaciones, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Carga no encontrada'
            });
        }
        
        res.json({
            success: true,
            message: 'Carga actualizada exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error actualizando carga:', error);
        res.status(500).json({
            success: false,
            message: 'Error actualizando carga',
            error: error.message
        });
    }
}

// Eliminar carga
async function eliminarCarga(req, res) {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM cargas_camiones WHERE id = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Carga no encontrada'
            });
        }
        
        res.json({
            success: true,
            message: 'Carga eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error eliminando carga:', error);
        res.status(500).json({
            success: false,
            message: 'Error eliminando carga',
            error: error.message
        });
    }
}

// Generar PDF de cargas seleccionadas
async function generarPDFCargas(req, res) {
    try {
        const { ids } = req.body;
        
        if (!ids || ids.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Debe seleccionar al menos una carga'
            });
        }
        
        const placeholders = ids.map((_, i) => `$${i + 1}`).join(',');
        const result = await pool.query(
            `SELECT * FROM cargas_camiones 
             WHERE id IN (${placeholders})
             ORDER BY fecha DESC`,
            ids
        );
        
        const cargas = result.rows;
        
        if (cargas.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No se encontraron cargas'
            });
        }
        
        // Crear PDF
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        
        // Configurar headers para descarga
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=informe-cargas-${Date.now()}.pdf`);
        
        doc.pipe(res);
        
        // Encabezado
        doc.fontSize(20).font('Helvetica-Bold').text('Estancia La Aventura', { align: 'center' });
        doc.fontSize(16).text('Informe de Cargas de Camiones', { align: 'center' });
        doc.moveDown();
        doc.fontSize(10).font('Helvetica').text(`Fecha de emisión: ${new Date().toLocaleDateString('es-AR')}`, { align: 'right' });
        doc.moveDown(2);
        
        // Resumen
        const totalKilos = cargas.reduce((sum, c) => sum + parseFloat(c.kilos), 0);
        const totalPrecio = cargas.reduce((sum, c) => sum + parseFloat(c.precio_total), 0);
        
        doc.fontSize(12).font('Helvetica-Bold').text('Resumen General:');
        doc.fontSize(10).font('Helvetica');
        doc.text(`Total de cargas: ${cargas.length}`);
        doc.text(`Total kilos: ${totalKilos.toLocaleString('es-AR', { minimumFractionDigits: 2 })} kg`);
        doc.text(`Monto total: $${totalPrecio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`);
        doc.moveDown(2);
        
        // Detalle de cargas
        doc.fontSize(12).font('Helvetica-Bold').text('Detalle de Cargas:');
        doc.moveDown();
        
        cargas.forEach((carga, index) => {
            if (index > 0) doc.moveDown();
            
            doc.fontSize(11).font('Helvetica-Bold').text(`Carga #${carga.id} - Ticket: ${carga.numero_ticket}`);
            doc.fontSize(9).font('Helvetica');
            doc.text(`Fecha: ${new Date(carga.fecha).toLocaleDateString('es-AR')}`);
            doc.text(`Patente: ${carga.patente_camion}`);
            doc.text(`Kilos: ${parseFloat(carga.kilos).toLocaleString('es-AR', { minimumFractionDigits: 2 })} kg`);
            doc.text(`Precio por kilo: $${parseFloat(carga.precio_por_kilo).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`);
            doc.text(`Precio total: $${parseFloat(carga.precio_total).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`);
            
            if (carga.chofer) doc.text(`Chofer: ${carga.chofer}`);
            if (carga.producto) doc.text(`Producto: ${carga.producto}`);
            if (carga.observaciones) doc.text(`Observaciones: ${carga.observaciones}`);
            
            if (index < cargas.length - 1) {
                doc.moveTo(50, doc.y + 10).lineTo(550, doc.y + 10).stroke();
            }
        });
        
        // Pie de página
        doc.moveDown(3);
        doc.fontSize(8).text('Documento generado automáticamente por el Sistema de Gestión - Estancia La Aventura', { align: 'center' });
        
        doc.end();
        
    } catch (error) {
        console.error('Error generando PDF:', error);
        res.status(500).json({
            success: false,
            message: 'Error generando PDF',
            error: error.message
        });
    }
}

// Obtener estadísticas
async function obtenerEstadisticas(req, res) {
    try {
        const result = await pool.query(`
            SELECT 
                COUNT(*) as total_cargas,
                COALESCE(SUM(kilos), 0) as total_kilos,
                COALESCE(SUM(precio_total), 0) as total_ingresos,
                COALESCE(AVG(precio_por_kilo), 0) as precio_promedio_kilo
            FROM cargas_camiones
        `);
        
        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo estadísticas',
            error: error.message
        });
    }
}

module.exports = {
    obtenerCargas,
    obtenerCargaPorId,
    crearCarga,
    actualizarCarga,
    eliminarCarga,
    generarPDFCargas,
    obtenerEstadisticas
};