// backend/modelos/UsuarioModel.js

const { pool } = require('../config/db'); 
const Usuario = require('../entidades/Usuario');

class UsuarioModel {
    
    // ... (findById sin cambios) ...

    /**
     * Busca un usuario por su dirección de email.
     * Retorna la instancia de Usuario, incluyendo el password_hash.
     */
    static async findByEmail(email) {
        const [rows] = await pool.execute('SELECT * FROM Usuarios WHERE email = ?', [email]);
        
        if (rows.length === 0) {
            return null;
        }

        const userData = rows[0];
        // CRÍTICO: El constructor de Usuario debe recibir password_hash
        return new Usuario(
            userData.id_usuario,
            userData.id_rol,
            userData.nombre,
            userData.email,
            userData.password_hash, 
            userData.intentos_fallidos,
            userData.bloqueado
        );
    }

    /**
     * Crea un nuevo usuario en la base de datos.
     */
    static async create(userData) {
        const insertQuery = `
            INSERT INTO Usuarios 
            (id_rol, nombre, email, password_hash, intentos_fallidos, bloqueado) 
            VALUES (?, ?, ?, ?, 0, FALSE)
        `;
        
        const [result] = await pool.execute(insertQuery, [
            userData.id_rol,
            userData.nombre,
            userData.email,
            userData.password_hash // Ya sea hash o texto plano
        ]);

        return { insertId: result.insertId };
    }

    // --- FUNCIONES DE INTENTOS DE LOGIN ---

    static async updateLoginAttempts(userId, isFailure) {
        if (isFailure) {
            const updateQuery = `
                UPDATE Usuarios
                SET intentos_fallidos = intentos_fallidos + 1,
                    bloqueado = CASE 
                        WHEN intentos_fallidos >= 2 THEN TRUE   
                        ELSE bloqueado 
                    END
                WHERE id_usuario = ?
            `;
            await pool.execute(updateQuery, [userId]);
        } else {
            const resetQuery = 'UPDATE Usuarios SET intentos_fallidos = 0, bloqueado = FALSE WHERE id_usuario = ?';
            await pool.execute(resetQuery, [userId]);
        }
    }
    
    // ALIASES para AuthService.js
    static async incrementarIntentosFallidos(userId) {
        await this.updateLoginAttempts(userId, true);
    }

    static async resetearIntentosFallidos(userId) {
        await this.updateLoginAttempts(userId, false);
    }
    // --- FIN FUNCIONES DE INTENTOS DE LOGIN ---

    // ... (updatePassword y otras funciones sin cambios) ...
}

module.exports = UsuarioModel;