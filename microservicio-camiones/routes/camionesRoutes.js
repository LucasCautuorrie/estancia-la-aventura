const express = require('express');
const router = express.Router();
const controller = require('../controllers/camionesController');

// Rutas de cargas
router.get('/cargas', controller.obtenerCargas);
router.get('/cargas/:id', controller.obtenerCargaPorId);
router.post('/cargas', controller.crearCarga);
router.put('/cargas/:id', controller.actualizarCarga);
router.delete('/cargas/:id', controller.eliminarCarga);

// Ruta para generar PDF
router.post('/cargas/pdf/generar', controller.generarPDFCargas);

// Ruta de estadísticas
router.get('/estadisticas', controller.obtenerEstadisticas);

module.exports = router;