/**
 * BakeFlow - Unit Converter Module
 * Maneja la conversión entre diferentes unidades de medida
 * Convierte automáticamente entre: gramos, kilogramos, mililitros, litros, cucharadas, cucharaditas, tazas
 */

// Factores de conversión a gramos (para ingredientes secos) o mililitros (para líquidos)
const CONVERSION_FACTORS = {
    // Peso (base: gramos)
    g: 1,
    kg: 1000,
    
    // Volumen (base: mililitros)
    ml: 1,
    l: 1000,
    cucharada: 15,      // cucharada sopera
    cucharadita: 5,     // cucharadita
    taza: 240           // taza métrica
};

// Unidades disponibles para conversión
const AVAILABLE_UNITS = [
    'g',
    'kg',
    'ml',
    'l',
    'cucharada',
    'cucharadita',
    'taza'
];

// Nombres legibles para las unidades
const UNIT_NAMES = {
    g: 'gramos',
    kg: 'kilogramos',
    ml: 'mililitros',
    l: 'litros',
    cucharada: 'cucharadas',
    cucharadita: 'cucharaditas',
    taza: 'tazas'
};

/**
 * Normaliza el nombre de la unidad
 * @param {string} unit - Nombre de la unidad a normalizar
 * @returns {string} - Unidad normalizada
 */
function normalizeUnit(unit) {
    if (!unit) return 'g';
    
    const normalized = unit.toLowerCase().trim();
    
    // Mapeo de variaciones comunes
    const unitMap = {
        'gramo': 'g',
        'gramos': 'g',
        'gr': 'g',
        'kilo': 'kg',
        'kilogramo': 'kg',
        'kilogramos': 'kg',
        'mililitro': 'ml',
        'mililitros': 'ml',
        'litro': 'l',
        'litros': 'l',
        'cucharadas': 'cucharada',
        'cucharada sopera': 'cucharada',
        'cucharaditas': 'cucharadita',
        'cucharadita': 'cucharadita',
        'tazas': 'taza',
        'taza': 'taza'
    };
    
    return unitMap[normalized] || normalized;
}

/**
 * Convierte una cantidad de una unidad a otra
 * @param {number} amount - Cantidad a convertir
 * @param {string} fromUnit - Unidad de origen
 * @param {string} toUnit - Unidad de destino
 * @returns {number} - Cantidad convertida
 */
function convertUnit(amount, fromUnit, toUnit) {
    if (!amount || amount <= 0) return amount;
    
    const from = normalizeUnit(fromUnit);
    const to = normalizeUnit(toUnit);
    
    // Si son la misma unidad, no hay conversión
    if (from === to) return amount;
    
    // Verificar que ambas unidades estén disponibles
    if (!CONVERSION_FACTORS[from] || !CONVERSION_FACTORS[to]) {
        console.warn(`Conversión no soportada: ${from} a ${to}`);
        return amount;
    }
    
    // Convertir a la unidad base (gramos o mililitros)
    const baseAmount = amount * CONVERSION_FACTORS[from];
    
    // Convertir de la unidad base a la unidad destino
    const convertedAmount = baseAmount / CONVERSION_FACTORS[to];
    
    // Redondear a 2 decimales para evitar números muy largos
    return Math.round(convertedAmount * 100) / 100;
}

/**
 * Convierte todos los ingredientes de una receta a una nueva unidad
 * @param {Array} ingredients - Array de ingredientes
 * @param {string} targetUnit - Unidad de destino
 * @returns {Array} - Array de ingredientes con unidades convertidas
 */
function convertRecipeIngredients(ingredients, targetUnit) {
    if (!ingredients || !Array.isArray(ingredients)) return ingredients;
    
    return ingredients.map(ingredient => {
        const convertedAmount = convertUnit(
            ingredient.amount,
            ingredient.unit,
            targetUnit
        );
        
        return {
            ...ingredient,
            amount: convertedAmount,
            unit: targetUnit
        };
    });
}

/**
 * Recalcula las cantidades de ingredientes basándose en el factor de escala
 * @param {Array} ingredients - Array de ingredientes
 * @param {number} scaleFactor - Factor de escala (ej: 2.5 para duplicar y medio)
 * @returns {Array} - Array de ingredientes con cantidades recalculadas
 */
function scaleIngredients(ingredients, scaleFactor) {
    if (!ingredients || !Array.isArray(ingredients)) return ingredients;
    if (!scaleFactor || scaleFactor <= 0) return ingredients;
    
    return ingredients.map(ingredient => {
        const scaledAmount = ingredient.amount * scaleFactor;
        // Redondear a 2 decimales
        const roundedAmount = Math.round(scaledAmount * 100) / 100;
        
        return {
            ...ingredient,
            amount: roundedAmount
        };
    });
}

/**
 * Formatea una cantidad para mostrarla de manera legible
 * @param {number} amount - Cantidad a formatear
 * @returns {string} - Cantidad formateada
 */
function formatAmount(amount) {
    if (!amount) return '0';
    
    // Si es un número entero, mostrar sin decimales
    if (Number.isInteger(amount)) {
        return amount.toString();
    }
    
    // Si tiene decimales, mostrar máximo 2
    return amount.toFixed(2).replace(/\.00$/, '');
}

/**
 * Obtiene el nombre legible de una unidad
 * @param {string} unit - Unidad
 * @returns {string} - Nombre legible
 */
function getUnitName(unit) {
    const normalized = normalizeUnit(unit);
    return UNIT_NAMES[normalized] || unit;
}

/**
 * Verifica si una conversión es posible entre dos unidades
 * @param {string} fromUnit - Unidad de origen
 * @param {string} toUnit - Unidad de destino
 * @returns {boolean} - true si la conversión es posible
 */
function canConvert(fromUnit, toUnit) {
    const from = normalizeUnit(fromUnit);
    const to = normalizeUnit(toUnit);
    
    return CONVERSION_FACTORS[from] && CONVERSION_FACTORS[to];
}

/**
 * Obtiene todas las unidades disponibles
 * @returns {Array} - Array de unidades disponibles
 */
function getAvailableUnits() {
    return [...AVAILABLE_UNITS];
}
