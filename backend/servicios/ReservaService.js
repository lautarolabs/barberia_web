// backend/servicios/ReservaService.js

const TurnoModel = require('../modelos/TurnoModel');
const BarberoModel = require('../modelos/BarberoModel');
const ServicioModel = require('../modelos/ServicioModel');
const moment = require('moment'); // Necesitas instalar 'moment' (npm install moment)

class ReservaService {

    /**
     * Obtiene la lista de todos los servicios disponibles.
     */
    static async obtenerServicios() {
        return ServicioModel.getAll();
    }

    /**
     * Obtiene la lista de todos los barberos activos.
     */
    static async obtenerBarberos() {
        return BarberoModel.getAll();
    }
    
    /**
     * Calcula los slots de tiempo disponibles para un barbero y una fecha dada.
     * Esto incluye verificar conflictos con turnos ya reservados.
     */
    static async obtenerDisponibilidad(idBarbero, fecha) {
        // --- 1. Definición de Horario de Trabajo y Parámetros ---
        // Parámetros de ejemplo: Asumimos jornada de 9:00 a 18:00
        const horaInicioJornada = 9;
        const horaFinJornada = 18;
        const duracionSlot = 30; // Slots de 30 minutos

        const fechaBase = moment(fecha).startOf('day');
        let slotsDisponibles = [];
        
        // --- 2. Simulación de la Jornada Laboral ---
        let currentSlot = fechaBase.clone().hour(horaInicioJornada).minute(0);
        const endOfWork = fechaBase.clone().hour(horaFinJornada).minute(0);

        while (currentSlot.isBefore(endOfWork)) {
            const slotInicio = currentSlot.clone();
            const slotFin = currentSlot.clone().add(duracionSlot, 'minutes');

            // Excluir el último slot si termina después del final de la jornada
            if (slotFin.isAfter(endOfWork)) break;

            // --- 3. Verificar Conflicto en la DB ---
            const isConflicted = await TurnoModel.checkAvailability({
                id_barbero: idBarbero,
                fecha_inicio: slotInicio.toDate(),
                fecha_fin: slotFin.toDate()
            });

            if (!isConflicted) {
                slotsDisponibles.push({
                    hora: slotInicio.format('HH:mm'),
                    fecha_inicio: slotInicio.toISOString(),
                    fecha_fin: slotFin.toISOString(),
                    disponible: true
                });
            }
            
            // Avanzar al siguiente slot
            currentSlot.add(duracionSlot, 'minutes');
        }

        return slotsDisponibles;
    }

    /**
     * Crea una nueva reserva (turno).
     */
    static async crearReserva(idUsuario, idBarbero, idServicio, fechaHora) {
        // --- 1. Obtener información esencial ---
        const servicio = await ServicioModel.getById(idServicio);
        if (!servicio) {
            throw new Error("Servicio no válido.");
        }
        
        const duracionMinutos = servicio.duracion_minutos;

        // --- 2. Calcular los tiempos de inicio y fin ---
        const fechaInicio = moment(fechaHora);
        const fechaFin = fechaInicio.clone().add(duracionMinutos, 'minutes');

        // --- 3. Doble chequeo de disponibilidad (Para evitar carreras) ---
        const isConflicted = await TurnoModel.checkAvailability({
            id_barbero: idBarbero,
            fecha_inicio: fechaInicio.toDate(),
            fecha_fin: fechaFin.toDate()
        });

        if (isConflicted) {
            throw new Error("El turno ya no está disponible. Por favor, seleccione otra hora.");
        }

        // --- 4. Registrar el Turno ---
        const newTurnoId = await TurnoModel.create({
            id_usuario: idUsuario,
            id_barbero: idBarbero,
            id_servicio: idServicio,
            fecha_inicio: fechaInicio.toDate(),
            fecha_fin: fechaFin.toDate(),
            estado: 'CONFIRMADO' // Podría ser 'PENDIENTE' si se requiere pago
        });

        return { success: true, id: newTurnoId, fecha: fechaInicio.format('DD/MM HH:mm') };
    }

    /**
     * Obtiene todas las reservas de un usuario (cliente).
     */
    static async obtenerMisReservas(idUsuario) {
        return TurnoModel.getByUserId(idUsuario);
    }
}

module.exports = ReservaService;