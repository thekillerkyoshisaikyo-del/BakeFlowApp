/**
 * BakeFlow - Recipes Module
 * Maneja la lógica de recetas: creación, edición, validación
 */

/**
 * Crea una nueva receta vacía
 * @returns {Object} - Objeto de receta vacío
 */
function createEmptyRecipe() {
    return {
        id: generateId(),
        name: '',
        description: '',
        category: '',
        notes: '',
        basePortions: 4,
        portionUnit: 'porciones',
        estimatedTime: 60,
        ingredients: [],
        steps: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

/**
 * Valida una receta
 * @param {Object} recipe - Objeto de receta a validar
 * @returns {Object} - { valid: boolean, errors: Array }
 */
function validateRecipe(recipe) {
    const errors = [];
    
    if (!recipe.name || recipe.name.trim() === '') {
        errors.push('El nombre de la receta es obligatorio');
    }
    
    if (!recipe.basePortions || recipe.basePortions <= 0) {
        errors.push('Las porciones base deben ser mayores a 0');
    }
    
    if (!recipe.estimatedTime || recipe.estimatedTime <= 0) {
        errors.push('El tiempo estimado debe ser mayor a 0');
    }
    
    if (!recipe.ingredients || recipe.ingredients.length === 0) {
        errors.push('Debe agregar al menos un ingrediente');
    }
    
    if (!recipe.steps || recipe.steps.length === 0) {
        errors.push('Debe agregar al menos un paso de preparación');
    }
    
    // Validar ingredientes
    recipe.ingredients.forEach((ingredient, index) => {
        if (!ingredient.name || ingredient.name.trim() === '') {
            errors.push(`El ingrediente ${index + 1} no tiene nombre`);
        }
        if (!ingredient.amount || ingredient.amount <= 0) {
            errors.push(`El ingrediente ${index + 1} no tiene cantidad válida`);
        }
        if (!ingredient.unit || ingredient.unit.trim() === '') {
            errors.push(`El ingrediente ${index + 1} no tiene unidad`);
        }
    });
    
    // Validar pasos
    recipe.steps.forEach((step, index) => {
        if (!step.title || step.title.trim() === '') {
            errors.push(`El paso ${index + 1} no tiene título`);
        }
        if (!step.description || step.description.trim() === '') {
            errors.push(`El paso ${index + 1} no tiene descripción`);
        }
    });
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

/**
 * Calcula el factor de escala para las porciones
 * @param {number} basePortions - Porciones base de la receta
 * @param {number} desiredPortions - Porciones deseadas
 * @returns {number} - Factor de escala
 */
function calculateScaleFactor(basePortions, desiredPortions) {
    if (!basePortions || basePortions <= 0) return 1;
    if (!desiredPortions || desiredPortions <= 0) return 1;
    return desiredPortions / basePortions;
}

/**
 * Prepara una receta para producción (recalcula ingredientes)
 * @param {Object} recipe - Receta original
 * @param {number} desiredPortions - Porciones deseadas
 * @returns {Object} - Receta preparada para producción
 */
function prepareRecipeForProduction(recipe, desiredPortions) {
    const scaleFactor = calculateScaleFactor(recipe.basePortions, desiredPortions);
    
    return {
        ...recipe,
        production: {
            desiredPortions: desiredPortions,
            scaleFactor: scaleFactor,
            ingredients: scaleIngredients(recipe.ingredients, scaleFactor)
        }
    };
}

/**
 * Calcula el tiempo total de preparación basado en los pasos con cronómetro
 * @param {Array} steps - Array de pasos
 * @returns {number} - Tiempo total en minutos
 */
function calculateTotalTime(steps) {
    if (!steps || !Array.isArray(steps)) return 0;
    
    return steps.reduce((total, step) => {
        return total + (step.timerMinutes || 0);
    }, 0);
}

/**
 * Ordena los pasos de una receta
 * @param {Array} steps - Array de pasos
 * @returns {Array} - Array de pasos ordenados
 */
function sortSteps(steps) {
    if (!steps || !Array.isArray(steps)) return [];
    
    return steps.sort((a, b) => {
        const orderA = a.order || 0;
        const orderB = b.order || 0;
        return orderA - orderB;
    });
}

/**
 * Crea un nuevo ingrediente vacío
 * @returns {Object} - Objeto de ingrediente vacío
 */
function createEmptyIngredient() {
    return {
        id: generateId(),
        name: '',
        amount: 0,
        unit: 'g'
    };
}

/**
 * Crea un nuevo paso vacío
 * @returns {Object} - Objeto de paso vacío
 */
function createEmptyStep() {
    return {
        id: generateId(),
        title: '',
        description: '',
        timerMinutes: 0,
        completed: false,
        order: 0
    };
}

/**
 * Actualiza la fecha de modificación de una receta
 * @param {Object} recipe - Receta a actualizar
 * @returns {Object} - Receta con fecha actualizada
 */
function updateTimestamp(recipe) {
    return {
        ...recipe,
        updatedAt: new Date().toISOString()
    };
}

/**
 * Busca recetas por categoría
 * @param {string} category - Categoría a buscar
 * @returns {Array} - Array de recetas de esa categoría
 */
function findRecipesByCategory(category) {
    const recipes = getAllRecipes();
    return recipes.filter(recipe => 
        recipe.category && recipe.category.toLowerCase() === category.toLowerCase()
    );
}

/**
 * Busca recetas por nombre
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Array} - Array de recetas que coinciden
 */
function searchRecipesByName(searchTerm) {
    const recipes = getAllRecipes();
    const term = searchTerm.toLowerCase();
    
    return recipes.filter(recipe => 
        recipe.name && recipe.name.toLowerCase().includes(term)
    );
}

/**
 * Obtiene estadísticas de recetas
 * @returns {Object} - Estadísticas
 */
function getRecipeStats() {
    const recipes = getAllRecipes();
    
    const stats = {
        total: recipes.length,
        byCategory: {},
        averageTime: 0,
        totalIngredients: 0
    };
    
    if (recipes.length === 0) return stats;
    
    recipes.forEach(recipe => {
        // Contar por categoría
        const category = recipe.category || 'Sin categoría';
        stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
        
        // Sumar tiempo
        stats.averageTime += recipe.estimatedTime || 0;
        
        // Sumar ingredientes
        stats.totalIngredients += recipe.ingredients ? recipe.ingredients.length : 0;
    });
    
    // Calcular promedio
    stats.averageTime = Math.round(stats.averageTime / recipes.length);
    
    return stats;
}
