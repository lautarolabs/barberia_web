// js/dashboard.js (COMPLETO CON RESERVAS, HISTORIAL Y CAMBIO DE CONTRASENA)

const API_BASE = 'http://127.0.0.1:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('userToken');
    const userName = localStorage.getItem('userName');
    const userId = localStorage.getItem('userId');
    
    // Si no hay token o userId, forzamos el logout.
    if (!token || !userId) {
        localStorage.clear();
        window.location.href = 'index.html'; 
        return;
    }

    document.getElementById('userName').textContent = userName || 'Cliente';

    // --- Carga Inicial y Funcionalidades de Usuario ---
    fetchUserProfile(token); 
    fetchHistorial(userId); 
    fetchMisReservas(userId); 

    // Event Listener: Cerrar Sesión
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.clear();
        alert('Sesión cerrada con éxito.');
        window.location.href = 'index.html';
    });
    
    // Event Listener: Cambiar Contraseña
    document.getElementById('changePasswordForm').addEventListener('submit', function(e) {
        e.preventDefault();
        handleChangePassword(userId, token);
    });

    // --- Funcionalidades de Reserva ---
    
    // Cargar Servicios y Barberos al iniciar la página
    loadReservaFormInitialData();

    const selectBarbero = document.getElementById('selectBarbero');
    const selectDate = document.getElementById('selectDate');
    
    // Event listeners para actualizar disponibilidad al cambiar Barbero o Fecha
    selectBarbero.addEventListener('change', () => fetchDisponibilidad());
    selectDate.addEventListener('change', () => fetchDisponibilidad());
    
    // Manejar el submit del formulario de reserva
    document.getElementById('reservaForm').addEventListener('submit', function(e) {
        e.preventDefault();
        handleCrearReserva(userId);
    });
});


// =================================================================
// === PARTE 1: FUNCIONALIDADES DE RESERVA ===
// =================================================================

/**
 * Carga inicial de servicios y barberos al iniciar la página.
 */
async function loadReservaFormInitialData() {
    try {
        const [serviciosRes, barberosRes] = await Promise.all([
            fetch(`${API_BASE}/reservas/servicios`),
            fetch(`${API_BASE}/reservas/barberos`)
        ]);

        const serviciosData = await serviciosRes.json();
        const barberosData = await barberosRes.json();

        // 1. Cargar Servicios
        const selectService = document.getElementById('selectService');
        selectService.innerHTML = '<option value="">Seleccione un servicio</option>';
        serviciosData.forEach(s => {
            selectService.innerHTML += `<option value="${s.id_servicio}">${s.nombre} (${s.duracion_minutos} min)</option>`;
        });
        selectService.disabled = false;

        // 2. Cargar Barberos
        const selectBarbero = document.getElementById('selectBarbero');
        selectBarbero.innerHTML = '<option value="">Seleccione un barbero</option>';
        barberosData.forEach(b => {
            selectBarbero.innerHTML += `<option value="${b.id_usuario}">${b.nombre}</option>`;
        });
        selectBarbero.disabled = false;
        
        // 3. Habilitar y establecer la fecha mínima a hoy
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('selectDate').setAttribute('min', today);
        document.getElementById('selectDate').disabled = false;

    } catch (error) {
        console.error('Error cargando data inicial:', error);
        document.getElementById('reservaMessage').textContent = 'Error al cargar servicios o barberos.';
    }
}

/**
 * Busca y renderiza los slots de disponibilidad.
 */
async function fetchDisponibilidad() {
    const idBarbero = document.getElementById('selectBarbero').value;
    const fecha = document.getElementById('selectDate').value;
    const slotsDiv = document.getElementById('disponibilidadSlots');
    slotsDiv.innerHTML = '<p>Cargando disponibilidad...</p>';
    document.getElementById('confirmReservaBtn').disabled = true;

    if (!idBarbero || !fecha) {
        slotsDiv.innerHTML = '<p>Seleccione un barbero y una fecha.</p>';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/reservas/disponibilidad/${idBarbero}/${fecha}`);
        const slots = await response.json();
        
        slotsDiv.innerHTML = '';
        if (slots.length === 0) {
            slotsDiv.innerHTML = '<p>No hay horarios disponibles para esta fecha.</p>';
            return;
        }

        slots.forEach(slot => {
            const isAvailable = slot.disponible;
            const className = isAvailable ? 'time-slot' : 'time-slot disabled';
            const html = `<div class="${className}" data-time="${slot.fecha_inicio}">${slot.hora}</div>`;
            slotsDiv.innerHTML += html;
        });
        
        // Añadir evento para seleccionar slot
        document.querySelectorAll('.time-slot:not(.disabled)').forEach(slotElement => {
            slotElement.addEventListener('click', () => selectSlot(slotElement));
        });

    } catch (error) {
        console.error('Error al obtener slots:', error);
        slotsDiv.innerHTML = '<p>Error al contactar con el servidor de disponibilidad.</p>';
    }
}

/**
 * Marca el slot seleccionado y guarda la hora para la reserva.
 */
function selectSlot(selectedElement) {
    // 1. Deseleccionar todos
    document.querySelectorAll('.time-slot').forEach(el => el.classList.remove('selected'));
    
    // 2. Seleccionar el elemento actual
    selectedElement.classList.add('selected');

    // 3. Guardar el valor completo (ISO) en el campo oculto
    const selectedTime = selectedElement.dataset.time;
    document.getElementById('selectedTimeSlot').value = selectedTime;
    
    // 4. Habilitar botón de reserva
    document.getElementById('confirmReservaBtn').disabled = false;
}

/**
 * Procesa la creación de la reserva.
 */
async function handleCrearReserva(userId) {
    const idBarbero = document.getElementById('selectBarbero').value;
    const idServicio = document.getElementById('selectService').value;
    const fechaHora = document.getElementById('selectedTimeSlot').value; // Formato ISO
    const reservaMessageDiv = document.getElementById('reservaMessage');
    reservaMessageDiv.innerHTML = '';

    if (!idBarbero || !idServicio || !fechaHora) {
        reservaMessageDiv.textContent = 'Por favor, complete todos los pasos de la reserva.';
        reservaMessageDiv.style.color = 'red';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/reservas/turno`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                idUsuario: userId, 
                idBarbero: idBarbero,
                idServicio: idServicio,
                fechaHora: fechaHora
            })
        });

        const data = await response.json();

        if (response.ok) {
            reservaMessageDiv.textContent = data.message;
            reservaMessageDiv.style.color = 'lightgreen';
            // Limpiar formulario y deshabilitar botón
            document.getElementById('reservaForm').reset();
            document.getElementById('confirmReservaBtn').disabled = true;
            document.getElementById('disponibilidadSlots').innerHTML = '<p>¡Reserva exitosa! Puede hacer otra.</p>';
            fetchMisReservas(userId); // Recargar la lista de reservas
        } else {
            reservaMessageDiv.textContent = data.message || 'Error desconocido al crear reserva.';
            reservaMessageDiv.style.color = 'red';
        }
    } catch (error) {
        console.error('Error de red al crear reserva:', error);
        reservaMessageDiv.textContent = 'Error de conexión con el servidor.';
        reservaMessageDiv.style.color = 'red';
    }
}

/**
 * Carga la tabla de "Mis Reservas Activas".
 */
async function fetchMisReservas(userId) {
    const tableBody = document.querySelector('#reservasTable tbody');
    const messageDiv = document.getElementById('reservasMessage');
    tableBody.innerHTML = '';
    messageDiv.textContent = 'Cargando...';

    try {
        const response = await fetch(`${API_BASE}/reservas/mis-reservas/${userId}`);
        const reservas = await response.json();

        if (response.ok && reservas.length > 0) {
            messageDiv.textContent = '';
            reservas.forEach(reserva => {
                const row = tableBody.insertRow();
                const date = new Date(reserva.fecha_inicio);
                
                row.insertCell().textContent = reserva.barbero_nombre;
                row.insertCell().textContent = reserva.servicio_nombre;
                row.insertCell().textContent = date.toLocaleString();
                row.insertCell().textContent = reserva.estado;
            });
        } else if (response.ok && reservas.length === 0) {
            messageDiv.textContent = 'No tienes reservas activas.';
        } else {
            messageDiv.textContent = reservas.message || 'Error al cargar reservas.';
        }

    } catch (error) {
        console.error('Error al cargar mis reservas:', error);
        messageDiv.textContent = 'Error de conexión con el servidor.';
    }
}


// =================================================================
// === PARTE 2: FUNCIONALIDADES DE USUARIO (EXISTENTES) ===
// =================================================================

async function fetchUserProfile(token) {
    // Simulación, se usaría una ruta protegida con el token
    document.getElementById('userEmail').textContent = "user@app.com"; 
    document.getElementById('userRole').textContent = "Cliente (Rol 3)"; 
}

async function fetchHistorial(userId) {
    const tableBody = document.querySelector('#historialTable tbody');
    const messageDiv = document.getElementById('historialMessage');
    tableBody.innerHTML = ''; 
    messageDiv.textContent = '';

    try {
        const response = await fetch(`${API_BASE}/usuario/historial/${userId}`); 
        const data = await response.json();

        if (response.ok && data.length > 0) {
            data.forEach(sesion => {
                const row = tableBody.insertRow();
                const date = new Date(sesion.fecha_sesion);
                row.insertCell().textContent = date.toLocaleString(); 
                row.insertCell().textContent = sesion.ip_address || 'Desconocida';
            });
        } else if (response.ok && data.length === 0) {
            messageDiv.textContent = 'No hay registros de sesiones.';
        } else {
            messageDiv.textContent = data.message || 'Error al cargar el historial.';
        }
    } catch (error) {
        console.error('Error de red al cargar historial:', error);
        messageDiv.textContent = 'Error de conexión con el servidor.';
    }
}

async function handleChangePassword(userId, token) {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;
    const passwordMessageDiv = document.getElementById('passwordMessage');
    passwordMessageDiv.innerHTML = '';

    if (newPassword !== confirmNewPassword) {
        passwordMessageDiv.textContent = 'Las nuevas contraseñas no coinciden.';
        passwordMessageDiv.style.color = 'red';
        return;
    }
    
    if (newPassword.length < 8) {
        passwordMessageDiv.textContent = 'La nueva contraseña debe tener al menos 8 caracteres.';
        passwordMessageDiv.style.color = 'red';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/usuario/cambiar-contrasena`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                idUsuario: userId, 
                passwordActual: currentPassword,
                passwordNueva: newPassword
            })
        });

        const data = await response.json();
        
        if (response.ok) {
            passwordMessageDiv.textContent = data.message;
            passwordMessageDiv.style.color = 'lightgreen';
            document.getElementById('changePasswordForm').reset();
            setTimeout(() => {
                alert("Su contraseña ha sido cambiada. Por favor, inicie sesión de nuevo.");
                localStorage.clear();
                window.location.href = 'index.html';
            }, 2000);
        } else {
            passwordMessageDiv.textContent = data.message || 'Error desconocido al cambiar contraseña.';
            passwordMessageDiv.style.color = 'red';
        }
    } catch (error) {
        console.error('Error de red:', error);
        passwordMessageDiv.textContent = 'Error de conexión con el servidor.';
        passwordMessageDiv.style.color = 'red';
    }
}