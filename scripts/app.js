/**
 * BakeFlow - Main Application Entry Point
 * Inicializa la aplicación y coordina todos los módulos
 */

// ===== Inicialización de la aplicación =====

/**
 * Inicializa BakeFlow
 */
function initApp() {
    console.log('🧁 BakeFlow iniciando...');
    
    // Verificar soporte de LocalStorage
    if (!checkStorageSupport()) {
        console.error('LocalStorage no está disponible');
        alert('Tu navegador no soporta almacenamiento local. La aplicación no funcionará correctamente.');
        return;
    }
    
    // Renderizar la lista de recetas inicial
    renderRecipeList();
    
    // Solicitar permiso para notificaciones
    requestNotificationPermission();
    
    console.log('✅ BakeFlow iniciado correctamente');
}

/**
 * Verifica si LocalStorage está disponible
 * @returns {boolean}
 */
function checkStorageSupport() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

// ===== Manejo de errores globales =====

/**
 * Manejador de errores global
 */
window.addEventListener('error', (event) => {
    console.error('Error global:', event.error);
});

/**
 * Manejador de promesas rechazadas no manejadas
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa rechazada no manejada:', event.reason);
});

// ===== Eventos del ciclo de vida =====

/**
 * Se ejecuta cuando la página está completamente cargada
 */
window.addEventListener('load', () => {
    initApp();
});

/**
 * Se ejecuta antes de cerrar la página
 * Advertencia si hay cambios sin guardar
 */
window.addEventListener('beforeunload', (event) => {
    // Nota: Los cambios se guardan automáticamente, pero podemos agregar
    // lógica adicional aquí si es necesario
});

// ===== Información de la aplicación =====

const APP_INFO = {
    name: 'BakeFlow',
    version: '1.0.0',
    description: 'Tu asistente de cocina personal'
};

// Exportar información de la aplicación (para debugging)
if (typeof window !== 'undefined') {
    window.BakeFlow = {
        info: APP_INFO,
        // Funciones útiles para debugging
        storage: {
            getAllRecipes,
            getRecipeById,
            deleteRecipe,
            clearAllRecipes,
            exportRecipes,
            importRecipes
        },
        converter: {
            convertUnit,
            convertRecipeIngredients,
            scaleIngredients,
            getAvailableUnits
        }
    };
}
