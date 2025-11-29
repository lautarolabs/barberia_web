// backend/rutas/reservaRutas.js

const router = require('express').Router();
const ReservaService = require('../servicios/ReservaService'); 
// ⬆️ Aquí importamos directamente el Service, ya que no hay Controller.

// ------------------------------------------------------------------
// GET /api/reservas/servicios
// ------------------------------------------------------------------
router.get('/servicios', async (req, res) => {
    try {
        const servicios = await ReservaService.obtenerServicios();
        return res.status(200).json(servicios);
    } catch (error) {
        console.error('Error al obtener servicios:', error);
        res.status(500).json({ message: 'Error interno del servidor al obtener servicios.' });
    }
});

// ------------------------------------------------------------------
// GET /api/reservas/barberos
// ------------------------------------------------------------------
router.get('/barberos', async (req, res) => {
    try {
        const barberos = await ReservaService.obtenerBarberos();
        return res.status(200).json(barberos);
    } catch (error) {
        console.error('Error al obtener barberos:', error);
        res.status(500).json({ message: 'Error interno del servidor al obtener barberos.' });
    }
});

// ------------------------------------------------------------------
// GET /api/reservas/disponibilidad/:idBarbero/:fecha
// ------------------------------------------------------------------
router.get('/disponibilidad/:idBarbero/:fecha', async (req, res) => {
    const { idBarbero, fecha } = req.params;
    
    if (!idBarbero || !fecha) {
        return res.status(400).json({ message: 'Faltan parámetros (idBarbero o fecha).' });
    }

    try {
        const disponibilidad = await ReservaService.obtenerDisponibilidad(idBarbero, fecha);
        return res.status(200).json(disponibilidad);
    } catch (error) {
        console.error('Error al obtener disponibilidad:', error);
        res.status(500).json({ message: 'Error interno del servidor al obtener disponibilidad.' });
    }
});

// ------------------------------------------------------------------
// POST /api/reservas/turno
// ------------------------------------------------------------------
router.post('/turno', async (req, res) => {
    const { idUsuario, idBarbero, idServicio, fechaHora } = req.body; 

    if (!idUsuario || !idBarbero || !idServicio || !fechaHora) {
        return res.status(400).json({ message: 'Faltan datos requeridos para la reserva.' });
    }

    try {
        const result = await ReservaService.crearReserva(idUsuario, idBarbero, idServicio, fechaHora);
        return res.status(201).json({ 
            success: true, 
            message: `Turno confirmado para el ${result.fecha}.`,
            turnoId: result.id
        });
    } catch (error) {
        console.error('Error al crear reserva:', error.message);
        if (error.message.includes("turno ya no está disponible") || error.message.includes("Servicio no válido")) {
             return res.status(409).json({ message: error.message });
        }
        res.status(500).json({ message: 'Error interno del servidor al procesar la reserva.' });
    }
});

// ------------------------------------------------------------------
// GET /api/reservas/mis-reservas/:idUsuario
// ------------------------------------------------------------------
router.get('/mis-reservas/:idUsuario', async (req, res) => {
    try {
        const { idUsuario } = req.params;
        const reservas = await ReservaService.obtenerMisReservas(idUsuario);
        return res.status(200).json(reservas);
    } catch (error) {
        console.error('Error al obtener reservas del usuario:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

module.exports = router;