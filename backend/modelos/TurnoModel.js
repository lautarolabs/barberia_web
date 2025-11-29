// backend/modelos/TurnoModel.js

const { pool: db } = require('../config/db');

class TurnoModel {

    /**
     * Registra un nuevo turno (reserva) en la base de datos.
     * @param {Object} turnoData - Datos del turno.
     * @returns {Promise<number>} ID del turno insertado.
     */
    static async create({ id_usuario, id_barbero, id_servicio, fecha_inicio, fecha_fin, estado = 'PENDIENTE' }) {
        try {
            const [result] = await db.query(
                'INSERT INTO Turnos (id_usuario, id_barbero, id_servicio, fecha_inicio, fecha_fin, estado) VALUES (?, ?, ?, ?, ?, ?)',
                [id_usuario, id_barbero, id_servicio, fecha_inicio, fecha_fin, estado]
            );
            return result.insertId;
        } catch (error) {
            console.error("Error al crear turno:", error);
            throw new Error("Error en la capa de datos al crear turno.");
        }
    }

    /**
     * Busca turnos existentes para una fecha, hora y barbero específicos.
     * Se usa para verificar la disponibilidad.
     */
    static async checkAvailability({ id_barbero, fecha_inicio, fecha_fin }) {
        try {
            const [rows] = await db.query(
                `SELECT * FROM Turnos 
                 WHERE id_barbero = ? 
                 AND estado IN ('PENDIENTE', 'CONFIRMADO') 
                 AND (
                    (fecha_inicio < ? AND fecha_fin > ?) OR
                    (fecha_inicio >= ? AND fecha_inicio < ?)
                 )`,
                [id_barbero, fecha_fin, fecha_inicio, fecha_inicio, fecha_fin]
            );
            return rows.length > 0; // Retorna true si hay un conflicto
        } catch (error) {
            console.error("Error al verificar disponibilidad:", error);
            throw new Error("Error en la capa de datos al verificar disponibilidad.");
        }
    }

    /**
     * Obtiene todas las reservas de un usuario.
     * @param {number} id_usuario - ID del cliente.
     * @returns {Promise<Array>} Lista de reservas del usuario.
     */
    static async getByUserId(id_usuario) {
        try {
            const [rows] = await db.query(
                `SELECT 
                    t.*, 
                    s.nombre AS servicio_nombre, 
                    u.nombre AS barbero_nombre 
                 FROM Turnos t
                 JOIN Servicios s ON t.id_servicio = s.id_servicio
                 JOIN Usuarios u ON t.id_barbero = u.id_usuario
                 WHERE t.id_usuario = ?
                 ORDER BY t.fecha_inicio DESC`,
                [id_usuario]
            );
            return rows;
        } catch (error) {
            console.error(`Error al obtener reservas del usuario ${id_usuario}:`, error);
            throw new Error("Error en la capa de datos al obtener mis reservas.");
        }
    }
}

module.exports = TurnoModel;