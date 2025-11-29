

require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const { connectDB, pool } = require('./config/db');


const authRutas = require('./rutas/authRutas');
const usuarioRutas = require('./rutas/usuarioRutas');
const reservaRutas = require('./rutas/reservaRutas');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(express.json()); 


app.use(cors({
    
    origin: 'http://127.0.0.1:5500', 
    methods: 'GET,POST,PUT,DELETE',
    credentials: true,
}));


app.use('/api/auth', authRutas);
app.use('/api/usuario', usuarioRutas);
app.use('/api/reservas', reservaRutas);


app.get('/', (req, res) => {
    res.json({ message: 'Servidor de Barbería API funcionando correctamente.' });
});


async function startServer() {
    try {
        await connectDB(); 
        console.log('✅ Conexión exitosa a la base de datos.');

        await pool.query('SELECT 1');
        console.log('✅ Base de datos verificada y lista.');

        app.listen(PORT, () => {
            console.log(`✅ Servidor Express corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Error fatal al iniciar la aplicación:', error.message);
     
        process.exit(1); 
    }
}

startServer();

const db = require('./config/db');

app.get('/test-servicios', async (req, res) => {
    try {
        const [rows] = await db.pool.query('SELECT * FROM Servicios');
        return res.status(200).json(rows);
    } catch (error) {
        console.error('ERROR EN RUTA DE PRUEBA:', error);
        res.status(500).json({ message: 'Error en DB de prueba', details: error.message });
    }
});