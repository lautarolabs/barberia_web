// backend/servicios/HistorialService.js

const { pool: db } = require('../config/db'); // Asume que la conexión a DB es correcta

class HistorialService {
    
    /**
     * Registra un intento de inicio de sesión (éxito o fallo) en la DB.
     * @param {number|null} idUsuario
     * @param {string} email
     * @param {'Éxito'|'Fallo'} tipo
     * @param {string} ip
     * @param {string} detalle
     */
    static async registrarIntento(idUsuario, email, tipo, ip, detalle = null) {
        try {
            const sql = `
                INSERT INTO Historial_Sesiones (id_usuario, email_ingresado, fecha_hora, tipo, ip_origen, detalle)
                VALUES (?, ?, NOW(), ?, ?, ?);
            `;
            // Nota: Usa Historial_Sesiones o HistorialSesiones, según la tabla que tengas.
            
            await db.query(sql, [idUsuario, email, tipo, ip, detalle]);
            
        } catch (error) {
            // No tiramos error, solo lo registramos, ya que el historial no debe romper el login.
            console.error('⚠️ Error al registrar intento de sesión en historial:', error.message);
        }
    }

    /**
     * Registra una sesión exitosa para el historial que se ve en el dashboard.
     * Esto asume que tienes una tabla llamada 'HistorialSesiones'
     */
    static async registrarSesionExitosa(idUsuario, ipAddress) {
        try {
            const sql = `
                INSERT INTO HistorialSesiones (id_usuario, ip_address)
                VALUES (?, ?);
            `;
            await db.query(sql, [idUsuario, ipAddress]);
        } catch (error) {
            console.error('⚠️ Error al registrar sesión exitosa:', error.message);
        }
    }
}

module.exports = HistorialService;