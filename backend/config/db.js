const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    ...(process.env.DB_PASSWORD && { password: process.env.DB_PASSWORD }),
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function connectDB() {
    try {
        const connection = await pool.getConnection();
        console.log('🔌 Conexión a MySQL exitosa.');
        connection.release();
    } catch (error) {
        console.error('❌ Error al conectar a la base de datos MySQL:', error.message);
        throw error;
    }
}

module.exports = {
    connectDB,
    pool
    
};