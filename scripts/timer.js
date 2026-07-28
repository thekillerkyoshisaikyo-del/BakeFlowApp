/**
 * BakeFlow - Timer Module
 * Maneja cronómetros independientes para cada paso de la receta
 * Funcionalidades: iniciar, pausar, continuar, reiniciar
 * Notificaciones: visual, sonora, vibración
 */

class StepTimer {
    constructor(durationMinutes, onComplete) {
        this.duration = durationMinutes * 60; // Convertir a segundos
        this.remaining = this.duration;
        this.isRunning = false;
        this.isPaused = false;
        this.intervalId = null;
        this.onComplete = onComplete;
        this.startTime = null;
        this.pausedAt = null;
    }

    /**
     * Inicia el cronómetro
     */
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.isPaused = false;
        this.startTime = Date.now();
        
        this.intervalId = setInterval(() => {
            this.tick();
        }, 1000);
    }

    /**
     * Pausa el cronómetro
     */
    pause() {
        if (!this.isRunning || this.isPaused) return;
        
        this.isPaused = true;
        this.pausedAt = Date.now();
        clearInterval(this.intervalId);
    }

    /**
     * Continúa el cronómetro después de pausar
     */
    resume() {
        if (!this.isRunning || !this.isPaused) return;
        
        this.isPaused = false;
        
        // Ajustar el tiempo restando el tiempo pausado
        const pausedDuration = (Date.now() - this.pausedAt) / 1000;
        this.remaining -= pausedDuration;
        
        this.intervalId = setInterval(() => {
            this.tick();
        }, 1000);
    }

    /**
     * Reinicia el cronómetro
     */
    reset() {
        this.stop();
        this.remaining = this.duration;
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = null;
        this.pausedAt = null;
    }

    /**
     * Detiene el cronómetro completamente
     */
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
    }

    /**
     * Tick del cronómetro (se ejecuta cada segundo)
     */
    tick() {
        this.remaining--;
        
        if (this.remaining <= 0) {
            this.complete();
        }
    }

    /**
     * Se ejecuta cuando el cronómetro termina
     */
    complete() {
        this.stop();
        this.remaining = 0;
        
        // Enviar notificaciones
        this.sendNotification();
        this.playSound();
        this.vibrate();
        
        // Ejecutar callback
        if (this.onComplete) {
            this.onComplete();
        }
    }

    /**
     * Envía una notificación visual
     */
    sendNotification() {
        // Solicitar permiso si no está concedido
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
        
        // Enviar notificación si tenemos permiso
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('BakeFlow', {
                body: '¡El tiempo ha terminado!',
                icon: '/icons/icon-192.png',
                badge: '/icons/icon-192.png'
            });
        }
    }

    /**
     * Reproduce un sonido
     */
    playSound() {
        try {
            // Crear un contexto de audio
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Crear un oscilador para el sonido
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Configurar el sonido (tono suave)
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            // Configurar el volumen
            gainNode.gain.value = 0.3;
            
            // Reproducir el sonido
            oscillator.start();
            
            // Detener después de 500ms
            setTimeout(() => {
                oscillator.stop();
                audioContext.close();
            }, 500);
        } catch (error) {
            console.error('Error al reproducir sonido:', error);
        }
    }

    /**
     * Vibra el dispositivo si es compatible
     */
    vibrate() {
        if ('vibrate' in navigator) {
            // Vibrar por 200ms, pausar 100ms, vibrar 200ms
            navigator.vibrate([200, 100, 200]);
        }
    }

    /**
     * Obtiene el tiempo restante formateado como MM:SS
     * @returns {string} - Tiempo formateado
     */
    getFormattedTime() {
        const minutes = Math.floor(this.remaining / 60);
        const seconds = this.remaining % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Obtiene el tiempo total formateado como MM:SS
     * @returns {string} - Tiempo total formateado
     */
    getTotalFormattedTime() {
        const minutes = Math.floor(this.duration / 60);
        const seconds = this.duration % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Obtiene el progreso del cronómetro (0-1)
     * @returns {number} - Progreso
     */
    getProgress() {
        if (this.duration === 0) return 0;
        return 1 - (this.remaining / this.duration);
    }

    /**
     * Verifica si el cronómetro está corriendo
     * @returns {boolean}
     */
    isActive() {
        return this.isRunning && !this.isPaused;
    }

    /**
     * Verifica si el cronómetro está pausado
     * @returns {boolean}
     */
    isTimerPaused() {
        return this.isPaused;
    }

    /**
     * Verifica si el cronómetro ha terminado
     * @returns {boolean}
     */
    isComplete() {
        return this.remaining <= 0 && !this.isRunning;
    }
}

/**
 * Crea un nuevo cronómetro para un paso
 * @param {number} minutes - Duración en minutos
 * @param {Function} onComplete - Callback cuando termine
 * @returns {StepTimer} - Instancia del cronómetro
 */
function createTimer(minutes, onComplete) {
    return new StepTimer(minutes, onComplete);
}

/**
 * Formatea segundos a MM:SS
 * @param {number} seconds - Segundos a formatear
 * @returns {string} - Tiempo formateado
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Solicita permiso para notificaciones
 * @returns {Promise<boolean>} - true si se concedió el permiso
 */
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        return false;
    }
    
    if (Notification.permission === 'granted') {
        return true;
    }
    
    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }
    
    return false;
}
