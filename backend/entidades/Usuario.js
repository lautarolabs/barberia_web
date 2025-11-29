class Usuario {
    constructor(id, rolId, nombre, email, passwordHash, intentosFallidos, bloqueado) {
        this.id = id;
        this.rolId = rolId;
        this.nombre = nombre;
        this.email = email;
        this.passwordHash = passwordHash;
        this.intentosFallidos = intentosFallidos || 0;
        this.bloqueado = bloqueado || false;
    }
}

module.exports = Usuario;