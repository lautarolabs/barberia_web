const express = require('express');
const AuthService = require('../servicios/AuthService');
const router = express.Router();
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email y contraseña son requeridos.' });
    }

    try {
        const result = await AuthService.login(email, password);

        if (result.success) {
            return res.status(200).json({ 
                message: result.message, 
                user: { id: result.user.id, nombre: result.user.nombre, rolId: result.user.rolId } 
            });
        } else {
            const statusCode = result.message.includes('bloqueada') ? 403 : 401;
            return res.status(statusCode).json({ message: result.message });
        }
    } catch (error) {
        console.error('Error en el proceso de login:', error);
        return res.status(500).json({ message: 'Error interno del servidor.' });
    }
});

router.post('/register', async (req, res) => {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
        return res.status(400).json({ message: 'Nombre, email y contraseña son requeridos.' });
    }

    try {
        const result = await AuthService.register(nombre, email, password);

        if (!result.success) {

            return res.status(400).json({ message: result.message }); 
        }


        return res.status(201).json({ 
            message: result.message, 
            userId: result.userId 
        });

    } catch (error) {
        console.error('Error en el proceso de registro:', error);
        return res.status(500).json({ message: 'Error interno del servidor al intentar registrar.' });
    }
});

module.exports = router;