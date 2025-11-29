
function validarComplejidadPassword(password) {
    // 1. Longitud (Revisión de seguridad)
    if (password.length < 8) {
        console.log('[VALIDADOR] FALLO: Longitud menor a 8.');
        return false;
    }

    // 2. Mayúscula
    if (!/[A-Z]/.test(password)) {
        console.log('[VALIDADOR] FALLO: Falta Mayúscula.');
        return false; 
    }
    
    // 3. Minúscula
    if (!/[a-z]/.test(password)) {
        console.log('[VALIDADOR] FALLO: Falta minúscula.');
        return false;
    }

    // 4. Número
    if (!/[0-9]/.test(password)) {
        console.log('[VALIDADOR] FALLO: Falta número.');
        return false;
    }

    // 5. Carácter Especial )
    if (!/[^A-Za-z0-9\s]/.test(password)) {
        console.log('[VALIDADOR] FALLO: Falta carácter especial.');
        return false; 
    }

    console.log('[VALIDADOR] ÉXITO: Complejidad aprobada.');
    return true;
}

module.exports = {
    validarComplejidadPassword
};