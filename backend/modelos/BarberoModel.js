// backend/modelos/BarberoModel.js

const { pool: db } = require('../config/db');

class BarberoModel {

    /**
     * Obtiene la lista de barberos activos.
     * Asume que los barberos son usuarios con un rol específico.
     * @returns {Promise<Array>} Lista de barberos (id y nombre).
     */
    static async getAll() {
        try {
            // Asumiendo que id_rol=2 es el rol de Barbero
            const [rows] = await db.query('SELECT id_usuario, nombre, email FROM Usuarios WHERE id_rol = 2');
            return rows;
        } catch (error) {
            console.error("Error al obtener barberos:", error);
            throw new Error("Error en la capa de datos al obtener barberos.");
        }
    }

    /**
     * Obtiene un barbero por su ID.
     * @param {number} id_barbero - ID del barbero (es el id_usuario).
     * @returns {Promise<Object>} El objeto barbero.
     */
    static async getById(id_barbero) {
        try {
            const [rows] = await db.query('SELECT id_usuario, nombre, email FROM Usuarios WHERE id_usuario = ? AND id_rol = 2', [id_barbero]);
            return rows[0];
        } catch (error) {
            console.error(`Error al obtener barbero ${id_barbero}:`, error);
            throw new Error("Error en la capa de datos al obtener barbero.");
        }
    }
}

module.exports = BarberoModel;