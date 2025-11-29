const { pool } = require('../config/db');

class HistorialSesionesModel {

    static async registrarSesion(idUsuario, ipAddress) {
        const query = `
            INSERT INTO HistorialSesiones (id_usuario, ip_address) 
            VALUES (?, ?)
        `;
        await pool.execute(query, [idUsuario, ipAddress || 'N/A']);
    }


    static async obtenerHistorial(idUsuario) {
        const query = `
            SELECT fecha_sesion, ip_address 
            FROM HistorialSesiones 
            WHERE id_usuario = ? 
            ORDER BY fecha_sesion DESC
        `;
        const [rows] = await pool.execute(query, [idUsuario]);
        return rows;
    }
}

module.exports = HistorialSesionesModel;