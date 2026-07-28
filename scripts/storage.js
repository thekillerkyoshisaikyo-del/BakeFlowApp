/**
 * BakeFlow - Storage Module
 * Maneja el almacenamiento local de recetas usando LocalStorage
 * Todos los cambios se guardan automáticamente
 */

const STORAGE_KEY = 'bakeflow_recipes';

/**
 * Guarda una receta en el almacenamiento local
 * @param {Object} recipe - Objeto de receta a guardar
 * @returns {Promise<boolean>} - true si se guardó correctamente
 */
function saveRecipe(recipe) {
    try {
        const recipes = getAllRecipes();
        
        // Buscar si la receta ya existe
        const existingIndex = recipes.findIndex(r => r.id === recipe.id);
        
        if (existingIndex !== -1) {
            // Actualizar receta existente
            recipes[existingIndex] = recipe;
        } else {
            // Agregar nueva receta
            recipes.push(recipe);
        }
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
        return true;
    } catch (error) {
        console.error('Error al guardar receta:', error);
        return false;
    }
}

/**
 * Obtiene todas las recetas del almacenamiento local
 * @returns {Array} - Array de recetas
 */
function getAllRecipes() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error al obtener recetas:', error);
        return [];
    }
}

/**
 * Obtiene una receta específica por su ID
 * @param {string} id - ID de la receta
 * @returns {Object|null} - Objeto de receta o null si no existe
 */
function getRecipeById(id) {
    try {
        const recipes = getAllRecipes();
        return recipes.find(r => r.id === id) || null;
    } catch (error) {
        console.error('Error al obtener receta:', error);
        return null;
    }
}

/**
 * Elimina una receta del almacenamiento local
 * @param {string} id - ID de la receta a eliminar
 * @returns {Promise<boolean>} - true si se eliminó correctamente
 */
function deleteRecipe(id) {
    try {
        const recipes = getAllRecipes();
        const filteredRecipes = recipes.filter(r => r.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredRecipes));
        return true;
    } catch (error) {
        console.error('Error al eliminar receta:', error);
        return false;
    }
}

/**
 * Genera un ID único para una nueva receta
 * @returns {string} - ID único
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Limpia todas las recetas del almacenamiento local
 * @returns {Promise<boolean>} - true si se limpió correctamente
 */
function clearAllRecipes() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    } catch (error) {
        console.error('Error al limpiar recetas:', error);
        return false;
    }
}

/**
 * Exporta todas las recetas como JSON
 * @returns {string} - JSON string de todas las recetas
 */
function exportRecipes() {
    try {
        const recipes = getAllRecipes();
        return JSON.stringify(recipes, null, 2);
    } catch (error) {
        console.error('Error al exportar recetas:', error);
        return '[]';
    }
}

/**
 * Importa recetas desde un JSON string
 * @param {string} jsonString - JSON string de recetas
 * @returns {Promise<boolean>} - true si se importó correctamente
 */
function importRecipes(jsonString) {
    try {
        const recipes = JSON.parse(jsonString);
        if (Array.isArray(recipes)) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error al importar recetas:', error);
        return false;
    }
}
