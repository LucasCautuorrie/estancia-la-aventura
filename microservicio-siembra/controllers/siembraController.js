const { pool } = require('../config/database');
const PDFDocument = require('pdfkit');

// ============ LOTES ============

// Obtener todos los lotes
async function obtenerLotes(req, res) {
    try {
        const result = await pool.query(`
            SELECT l.*, 
                   COUNT(s.id) as total_siembras,
                   COALESCE(SUM(s.cantidad_semilla), 0) as total_semilla_usada
            FROM lotes l
            LEFT JOIN siembras s ON l.id = s.lote_id
            GROUP BY l.id
            ORDER BY l.nombre
        `);
        
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error obteniendo lotes:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo lotes',
            error: error.message
        });
    }
}

// Obtener un lote por ID
async function obtenerLotePorId(req, res) {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM lotes WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Lote no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error obteniendo lote:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo lote',
            error: error.message
        });
    }
}

// Crear nuevo lote
async function crearLote(req, res) {
    try {
        const { nombre, hectareas, ubicacion, tipo_suelo, observaciones } = req.body;
        
        if (!nombre || !hectareas) {
            return res.status(400).json({
                success: false,
                message: 'Nombre y hectáreas son obligatorios'
            });
        }
        
        const result = await pool.query(
            `INSERT INTO lotes (nombre, hectareas, ubicacion, tipo_suelo, observaciones)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [nombre, hectareas, ubicacion, tipo_suelo, observaciones]
        );
        
        res.status(201).json({
            success: true,
            message: 'Lote creado exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') { // Unique violation
            return res.status(400).json({
                success: false,
                message: 'Ya existe un lote con ese nombre'
            });
        }
        console.error('Error creando lote:', error);
        res.status(500).json({
            success: false,
            message: 'Error creando lote',
            error: error.message
        });
    }
}

// Actualizar lote
async function actualizarLote(req, res) {
    try {
        const { id } = req.params;
        const { nombre, hectareas, ubicacion, tipo_suelo, observaciones } = req.body;
        
        const result = await pool.query(
            `UPDATE lotes 
             SET nombre = $1, hectareas = $2, ubicacion = $3, tipo_suelo = $4, observaciones = $5
             WHERE id = $6 RETURNING *`,
            [nombre, hectareas, ubicacion, tipo_suelo, observaciones, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Lote no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Lote actualizado exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error actualizando lote:', error);
        res.status(500).json({
            success: false,
            message: 'Error actualizando lote',
            error: error.message
        });
    }
}

// Eliminar lote
async function eliminarLote(req, res) {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM lotes WHERE id = $1 RETURNING *', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Lote no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Lote eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error eliminando lote:', error);
        res.status(500).json({
            success: false,
            message: 'Error eliminando lote',
            error: error.message
        });
    }
}

// ============ SIEMBRAS ============

// Obtener todas las siembras
async function obtenerSiembras(req, res) {
    try {
        const result = await pool.query(`
            SELECT s.*, l.nombre as nombre_lote, l.hectareas as hectareas_lote
            FROM siembras s
            JOIN lotes l ON s.lote_id = l.id
            ORDER BY s.fecha_siembra DESC
        `);
        
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error obteniendo siembras:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo siembras',
            error: error.message
        });
    }
}

// Obtener siembras por lote
async function obtenerSiembrasPorLote(req, res) {
    try {
        const { loteId } = req.params;
        const result = await pool.query(`
            SELECT s.*, l.nombre as nombre_lote
            FROM siembras s
            JOIN lotes l ON s.lote_id = l.id
            WHERE s.lote_id = $1
            ORDER BY s.fecha_siembra DESC
        `, [loteId]);
        
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error obteniendo siembras del lote:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo siembras del lote',
            error: error.message
        });
    }
}

// Crear nueva siembra
async function crearSiembra(req, res) {
    try {
        const {
            lote_id, fecha_siembra, tipo_semilla, variedad_semilla,
            cantidad_semilla, unidad_medida, densidad_siembra,
            metodo_siembra, costo_semilla, fecha_cosecha_estimada,
            estado, observaciones
        } = req.body;
        
        if (!lote_id || !fecha_siembra || !tipo_semilla || !variedad_semilla) {
            return res.status(400).json({
                success: false,
                message: 'Faltan campos obligatorios'
            });
        }
        
        const result = await pool.query(
            `INSERT INTO siembras 
             (lote_id, fecha_siembra, tipo_semilla, variedad_semilla, cantidad_semilla,
              unidad_medida, densidad_siembra, metodo_siembra, costo_semilla,
              fecha_cosecha_estimada, estado, observaciones)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
            [lote_id, fecha_siembra, tipo_semilla, variedad_semilla, cantidad_semilla,
             unidad_medida, densidad_siembra, metodo_siembra, costo_semilla,
             fecha_cosecha_estimada, estado || 'sembrado', observaciones]
        );
        
        res.status(201).json({
            success: true,
            message: 'Siembra registrada exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error creando siembra:', error);
        res.status(500).json({
            success: false,
            message: 'Error creando siembra',
            error: error.message
        });
    }
}

// Actualizar siembra
async function actualizarSiembra(req, res) {
    try {
        const { id } = req.params;
        const {
            lote_id, fecha_siembra, tipo_semilla, variedad_semilla,
            cantidad_semilla, unidad_medida, densidad_siembra,
            metodo_siembra, costo_semilla, fecha_cosecha_estimada,
            estado, observaciones
        } = req.body;
        
        const result = await pool.query(
            `UPDATE siembras 
             SET lote_id = $1, fecha_siembra = $2, tipo_semilla = $3, variedad_semilla = $4,
                 cantidad_semilla = $5, unidad_medida = $6, densidad_siembra = $7,
                 metodo_siembra = $8, costo_semilla = $9, fecha_cosecha_estimada = $10,
                 estado = $11, observaciones = $12
             WHERE id = $13 RETURNING *`,
            [lote_id, fecha_siembra, tipo_semilla, variedad_semilla, cantidad_semilla,
             unidad_medida, densidad_siembra, metodo_siembra, costo_semilla,
             fecha_cosecha_estimada, estado, observaciones, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Siembra no encontrada'
            });
        }
        
        res.json({
            success: true,
            message: 'Siembra actualizada exitosamente',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error actualizando siembra:', error);
        res.status(500).json({
            success: false,
            message: 'Error actualizando siembra',
            error: error.message
        });
    }
}

// Eliminar siembra
async function eliminarSiembra(req, res) {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM siembras WHERE id = $1 RETURNING *', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Siembra no encontrada'
            });
        }
        
        res.json({
            success: true,
            message: 'Siembra eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error eliminando siembra:', error);
        res.status(500).json({
            success: false,
            message: 'Error eliminando siembra',
            error: error.message
        });
    }
}

// Generar PDF de siembras seleccionadas
async function generarPDFSiembras(req, res) {
    try {
        const { ids } = req.body;
        
        if (!ids || ids.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Debe seleccionar al menos una siembra'
            });
        }
        
        const placeholders = ids.map((_, i) => `$${i + 1}`).join(',');
        const result = await pool.query(
            `SELECT s.*, l.nombre as nombre_lote, l.hectareas as hectareas_lote
             FROM siembras s
             JOIN lotes l ON s.lote_id = l.id
             WHERE s.id IN (${placeholders})
             ORDER BY s.fecha_siembra DESC`,
            ids
        );
        
        const siembras = result.rows;
        
        if (siembras.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No se encontraron siembras'
            });
        }
        
        // Crear PDF
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=informe-siembras-${Date.now()}.pdf`);
        
        doc.pipe(res);
        
        // Encabezado
        doc.fontSize(20).font('Helvetica-Bold').text('Estancia La Aventura', { align: 'center' });
        doc.fontSize(16).text('Informe de Siembras', { align: 'center' });
        doc.moveDown();
        doc.fontSize(10).font('Helvetica').text(`Fecha de emisión: ${new Date().toLocaleDateString('es-AR')}`, { align: 'right' });
        doc.moveDown(2);
        
        // Resumen
        const totalHectareas = siembras.reduce((sum, s) => {
            const ha = parseFloat(s.hectareas_lote) || 0;
            return sum + ha;
        }, 0);
        const totalCosto = siembras.reduce((sum, s) => sum + (parseFloat(s.costo_semilla) || 0), 0);
        
        doc.fontSize(12).font('Helvetica-Bold').text('Resumen General:');
        doc.fontSize(10).font('Helvetica');
        doc.text(`Total de siembras: ${siembras.length}`);
        doc.text(`Total de lotes sembrados: ${new Set(siembras.map(s => s.lote_id)).size}`);
        doc.text(`Hectáreas totales: ${totalHectareas.toFixed(2)} ha`);
        if (totalCosto > 0) {
            doc.text(`Costo total en semillas: $${totalCosto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`);
        }
        doc.moveDown(2);
        
        // Detalle de siembras
        doc.fontSize(12).font('Helvetica-Bold').text('Detalle de Siembras:');
        doc.moveDown();
        
        siembras.forEach((siembra, index) => {
            if (index > 0) doc.moveDown();
            
            doc.fontSize(11).font('Helvetica-Bold').text(`Siembra #${siembra.id} - Lote: ${siembra.nombre_lote}`);
            doc.fontSize(9).font('Helvetica');
            doc.text(`Fecha de siembra: ${new Date(siembra.fecha_siembra).toLocaleDateString('es-AR')}`);
            doc.text(`Tipo de semilla: ${siembra.tipo_semilla}`);
            doc.text(`Variedad: ${siembra.variedad_semilla}`);
            doc.text(`Hectáreas del lote: ${parseFloat(siembra.hectareas_lote).toFixed(2)} ha`);
            
            if (siembra.cantidad_semilla) {
                doc.text(`Cantidad de semilla: ${parseFloat(siembra.cantidad_semilla).toFixed(2)} ${siembra.unidad_medida || 'kg'}`);
            }
            if (siembra.densidad_siembra) {
                doc.text(`Densidad de siembra: ${parseFloat(siembra.densidad_siembra).toFixed(2)}`);
            }
            if (siembra.metodo_siembra) {
                doc.text(`Método: ${siembra.metodo_siembra}`);
            }
            if (siembra.costo_semilla) {
                doc.text(`Costo semilla: $${parseFloat(siembra.costo_semilla).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`);
            }
            if (siembra.fecha_cosecha_estimada) {
                doc.text(`Cosecha estimada: ${new Date(siembra.fecha_cosecha_estimada).toLocaleDateString('es-AR')}`);
            }
            doc.text(`Estado: ${siembra.estado}`);
            
            if (siembra.observaciones) {
                doc.text(`Observaciones: ${siembra.observaciones}`);
            }
            
            if (index < siembras.length - 1) {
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
                COUNT(DISTINCT l.id) as total_lotes,
                COALESCE(SUM(l.hectareas), 0) as total_hectareas,
                COUNT(s.id) as total_siembras,
                COUNT(DISTINCT s.tipo_semilla) as tipos_semilla_diferentes
            FROM lotes l
            LEFT JOIN siembras s ON l.id = s.lote_id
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
    // Lotes
    obtenerLotes,
    obtenerLotePorId,
    crearLote,
    actualizarLote,
    eliminarLote,
    // Siembras
    obtenerSiembras,
    obtenerSiembrasPorLote,
    crearSiembra,
    actualizarSiembra,
    eliminarSiembra,
    generarPDFSiembras,
    obtenerEstadisticas
};
