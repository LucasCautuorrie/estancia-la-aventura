const express = require('express');
const router = express.Router();
const controller = require('../controllers/siembraController');

// Rutas de lotes
router.get('/lotes', controller.obtenerLotes);
router.get('/lotes/:id', controller.obtenerLotePorId);
router.post('/lotes', controller.crearLote);
router.put('/lotes/:id', controller.actualizarLote);
router.delete('/lotes/:id', controller.eliminarLote);

// Rutas de siembras
router.get('/siembras', controller.obtenerSiembras);
router.get('/siembras/lote/:loteId', controller.obtenerSiembrasPorLote);
router.post('/siembras', controller.crearSiembra);
router.put('/siembras/:id', controller.actualizarSiembra);
router.delete('/siembras/:id', controller.eliminarSiembra);

// Ruta para generar PDF
router.post('/siembras/pdf/generar', controller.generarPDFSiembras);

// Ruta de estadísticas
router.get('/estadisticas', controller.obtenerEstadisticas);

module.exports = router;
