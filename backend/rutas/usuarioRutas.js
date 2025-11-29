const router = require('express').Router();
const AuthService = require('../servicios/AuthService');
const HistorialSesionesModel = require('../modelos/HistorialSesionesModel'); 

router.get('/historial/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const historial = await HistorialSesionesModel.obtenerHistorial(id);
        return res.status(200).json(historial);
    } catch (error) {
        console.error('Error al obtener historial de sesiones:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});


router.post('/cambiar-contrasena', async (req, res) => {

    const { idUsuario, passwordActual, passwordNueva } = req.body; 

    if (!idUsuario || !passwordActual || !passwordNueva) {
        return res.status(400).json({ message: 'Todos los campos de contraseña son requeridos.' });
    }

    try {
        const result = await AuthService.cambiarContraseña(idUsuario, passwordActual, passwordNueva);

        if (!result.success) {
            return res.status(400).json({ message: result.message });
        }

        // Éxito:
        return res.status(200).json({ message: result.message });
    } catch (error) {
        console.error('Error al cambiar contraseña:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

module.exports = router;