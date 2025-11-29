// backend/modelos/ServicioModel.js

const { pool: db } = require('../config/db');

class ServicioModel {

    /**
     * Obtiene todos los servicios disponibles.
     * @returns {Promise<Array>} Lista de servicios.
     */
    static async getAll() {
        try {
            const [rows] = await db.query('SELECT * FROM Servicios');
            return rows;
        } catch (error) {
            console.error("Error al obtener servicios:", error);
            throw new Error("Error en la capa de datos al obtener servicios.");
        }
    }

    /**
     * Obtiene un servicio por su ID.
     * @param {number} id_servicio - ID del servicio.
     * @returns {Promise<Object>} El objeto servicio.
     */
    static async getById(id_servicio) {
        try {
            const [rows] = await db.query('SELECT * FROM Servicios WHERE id_servicio = ?', [id_servicio]);
            return rows[0];
        } catch (error) {
            console.error(`Error al obtener servicio ${id_servicio}:`, error);
            throw new Error("Error en la capa de datos al obtener servicio.");
        }
    }
    
    // Aquí irían métodos para crear, actualizar y eliminar servicios (CRUD) si fuera necesario.
}

module.exports = ServicioModel;