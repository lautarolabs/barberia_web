const bcrypt = require('bcryptjs');

const passwordPlano = 'PassDemo123!';

async function hashPassword() {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(passwordPlano, salt);
    
    console.log(`Contraseña Plana: ${passwordPlano}`);
    console.log(`Hash Generado: ${hash}`);
    console.log(`\n¡Copia el HASH y actualiza la base de datos en el Paso 2!`);
}

hashPassword();