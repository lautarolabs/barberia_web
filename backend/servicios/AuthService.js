// backend/servicios/AuthService.js

// 🛑 ELIMINAR O COMENTAR: const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); 
const UsuarioModel = require('../modelos/UsuarioModel'); 
const HistorialService = require('./HistorialService'); 

const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_por_defecto'; 

class AuthService {
    
    /**
     * Registra un nuevo usuario, guardando la contraseña en texto plano.
     */
    static async registrarUsuario(nombre, email, password, idRol = 3) {
        const usuarioExistente = await UsuarioModel.findByEmail(email);
        if (usuarioExistente) {
            throw new Error('El email ya está registrado.');
        }

        // 🛑 NO USAMOS HASH: Guardamos la contraseña en texto plano
        const passwordPlano = password; 

        const nuevoUsuario = await UsuarioModel.create({
            id_rol: idRol,
            nombre,
            email,
            password_hash: passwordPlano
        });

        return nuevoUsuario;
    }

    /**
     * Intenta iniciar sesión usando comparación de texto plano.
     */
    static async login(email, password, ip) {
        // 1. Buscar usuario por email
        const usuario = await UsuarioModel.findByEmail(email);
        
        if (!usuario || usuario.bloqueado) {
            await HistorialService.registrarIntento(usuario ? usuario.id_usuario : null, email, 'Fallo', ip, 'Usuario no existe o bloqueado.');
            throw new Error('Credenciales inválidas o cuenta bloqueada.');
        }

        // 2. Verificar la contraseña con comparación simple de strings
        // Esto asume que el campo password_hash en la DB contiene el texto plano.
        // Si tienes el hash de bcrypt, esta comparación FALLARÁ.
        const match = (password === usuario.password_hash); // ⬅️ CAMBIO CRÍTICO: Comparación directa
        
        if (!match) {
            // Contraseña incorrecta: registrar fallo e incrementar intentos
            await UsuarioModel.incrementarIntentosFallidos(usuario.id_usuario); 
            await HistorialService.registrarIntento(usuario.id_usuario, email, 'Fallo', ip, 'Contraseña incorrecta.');
            
            const usuarioActualizado = await UsuarioModel.findByEmail(email);
            if (usuarioActualizado.bloqueado) {
                 throw new Error('Contraseña incorrecta. Cuenta bloqueada por múltiples intentos fallidos.');
            }

            throw new Error('Credenciales inválidas.');
        }

        // 3. Contraseña correcta: Resetear intentos fallidos
        if (usuario.intentos_fallidos > 0) {
            await UsuarioModel.resetearIntentosFallidos(usuario.id_usuario);
        }

        // 4. Crear Payload y Token JWT
        const payload = {
            id: usuario.id_usuario,
            rol: usuario.id_rol,
            nombre: usuario.nombre,
            email: usuario.email
        };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

        // 5. Registrar sesión exitosa
        await HistorialService.registrarIntento(usuario.id_usuario, email, 'Éxito', ip, 'Login exitoso.');
        
        return {
            token,
            usuario: {
                id: usuario.id_usuario,
                nombre: usuario.nombre,
                rol: usuario.id_rol
            }
        };
    }
}

module.exports = AuthService;