/**
 * BakeFlow - UI Module
 * Maneja toda la renderización de la interfaz y las interacciones del usuario
 */

// Estado global de la UI
let currentRecipe = null;
let currentProductionRecipe = null;
let currentStepIndex = 0;
let currentTimer = null;
let productionStartTime = null;

// Elementos DOM
const screens = {
    home: document.getElementById('home-screen'),
    editor: document.getElementById('recipe-editor-screen'),
    production: document.getElementById('production-screen')
};

// ===== Navegación entre pantallas =====

/**
 * Muestra una pantalla específica
 * @param {string} screenName - Nombre de la pantalla ('home', 'editor', 'production')
 */
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.add('hidden'));
    screens[screenName].classList.remove('hidden');
}

// ===== Pantalla de inicio =====

/**
 * Renderiza la lista de recetas en la pantalla de inicio
 */
function renderRecipeList() {
    const recipeList = document.getElementById('recipe-list');
    const recipes = getAllRecipes();
    
    if (recipes.length === 0) {
        recipeList.innerHTML = `
            <div class="empty-state">
                <p style="color: var(--text-tertiary); text-align: center; padding: 40px;">
                    No tienes recetas aún.<br>Crea tu primera receta para comenzar.
                </p>
            </div>
        `;
        return;
    }
    
    recipeList.innerHTML = recipes.map(recipe => `
        <div class="recipe-card" data-recipe-id="${recipe.id}">
            <h3 class="recipe-card-name">${escapeHtml(recipe.name)}</h3>
            <p class="recipe-card-meta">${recipe.basePortions} ${escapeHtml(recipe.portionUnit || 'porciones')}</p>
            <p class="recipe-card-time">${recipe.estimatedTime} min</p>
            <button class="start-recipe-btn" data-recipe-id="${recipe.id}">Comenzar</button>
        </div>
    `).join('');
    
    // Agregar event listeners
    recipeList.querySelectorAll('.recipe-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('start-recipe-btn')) {
                const recipeId = card.dataset.recipeId;
                openRecipeEditor(recipeId);
            }
        });
    });
    
    recipeList.querySelectorAll('.start-recipe-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const recipeId = btn.dataset.recipeId;
            startProduction(recipeId);
        });
    });
}

// ===== Editor de recetas =====

/**
 * Abre el editor de recetas (nueva o existente)
 * @param {string|null} recipeId - ID de la receta a editar, o null para nueva
 */
function openRecipeEditor(recipeId = null) {
    if (recipeId) {
        currentRecipe = getRecipeById(recipeId);
        document.getElementById('editor-title').textContent = 'Editar receta';
    } else {
        currentRecipe = createEmptyRecipe();
        document.getElementById('editor-title').textContent = 'Nueva receta';
    }
    
    populateEditorForm();
    showScreen('editor');
}

/**
 * Llena el formulario del editor con los datos de la receta
 */
function populateEditorForm() {
    document.getElementById('recipe-name').value = currentRecipe.name || '';
    document.getElementById('recipe-description').value = currentRecipe.description || '';
    document.getElementById('recipe-category').value = currentRecipe.category || '';
    document.getElementById('recipe-notes').value = currentRecipe.notes || '';
    document.getElementById('base-portions').value = currentRecipe.basePortions || 4;
    document.getElementById('portion-unit').value = currentRecipe.portionUnit || 'porciones';
    document.getElementById('estimated-time').value = currentRecipe.estimatedTime || 60;
    
    renderIngredientsList();
    renderStepsList();
}

/**
 * Renderiza la lista de ingredientes en el editor
 */
function renderIngredientsList() {
    const ingredientsList = document.getElementById('ingredients-list');
    
    if (!currentRecipe.ingredients || currentRecipe.ingredients.length === 0) {
        ingredientsList.innerHTML = '';
        return;
    }
    
    ingredientsList.innerHTML = currentRecipe.ingredients.map((ingredient, index) => `
        <div class="ingredient-item" data-ingredient-index="${index}">
            <input type="text" class="form-input" placeholder="Nombre" value="${escapeHtml(ingredient.name)}" data-field="name">
            <input type="number" class="form-input" placeholder="Cantidad" value="${ingredient.amount}" min="0" step="0.1" data-field="amount">
            <input type="text" class="form-input" placeholder="Unidad" value="${escapeHtml(ingredient.unit)}" data-field="unit">
            <button class="remove-btn" data-index="${index}">×</button>
        </div>
    `).join('');
    
    // Agregar event listeners para actualización automática
    ingredientsList.querySelectorAll('.ingredient-item input').forEach(input => {
        input.addEventListener('input', (e) => {
            const index = parseInt(e.target.closest('.ingredient-item').dataset.ingredientIndex);
            const field = e.target.dataset.field;
            currentRecipe.ingredients[index][field] = e.target.value;
            autoSave();
        });
    });
    
    // Event listeners para eliminar
    ingredientsList.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(btn.dataset.index);
            currentRecipe.ingredients.splice(index, 1);
            renderIngredientsList();
            autoSave();
        });
    });
}

/**
 * Renderiza la lista de pasos en el editor
 */
function renderStepsList() {
    const stepsList = document.getElementById('steps-list');
    
    if (!currentRecipe.steps || currentRecipe.steps.length === 0) {
        stepsList.innerHTML = '';
        return;
    }
    
    stepsList.innerHTML = currentRecipe.steps.map((step, index) => `
        <div class="step-item" data-step-index="${index}">
            <div class="step-item-header">
                <span class="step-number">Paso ${index + 1}</span>
                <button class="remove-btn" data-index="${index}">×</button>
            </div>
            <input type="text" class="form-input" placeholder="Título" value="${escapeHtml(step.title)}" data-field="title">
            <textarea class="form-textarea" placeholder="Descripción" data-field="description">${escapeHtml(step.description)}</textarea>
            <div class="step-timer-input">
                <label>Cronómetro (minutos):</label>
                <input type="number" class="form-input" value="${step.timerMinutes || 0}" min="0" data-field="timerMinutes">
            </div>
        </div>
    `).join('');
    
    // Agregar event listeners para actualización automática
    stepsList.querySelectorAll('.step-item input, .step-item textarea').forEach(input => {
        input.addEventListener('input', (e) => {
            const index = parseInt(e.target.closest('.step-item').dataset.stepIndex);
            const field = e.target.dataset.field;
            let value = e.target.value;
            
            if (field === 'timerMinutes') {
                value = parseFloat(value) || 0;
            }
            
            currentRecipe.steps[index][field] = value;
            autoSave();
        });
    });
    
    // Event listeners para eliminar
    stepsList.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(btn.dataset.index);
            currentRecipe.steps.splice(index, 1);
            renderStepsList();
            autoSave();
        });
    });
}

/**
 * Agrega un nuevo ingrediente
 */
function addIngredient() {
    if (!currentRecipe.ingredients) {
        currentRecipe.ingredients = [];
    }
    currentRecipe.ingredients.push(createEmptyIngredient());
    renderIngredientsList();
    autoSave();
}

/**
 * Agrega un nuevo paso
 */
function addStep() {
    if (!currentRecipe.steps) {
        currentRecipe.steps = [];
    }
    const newStep = createEmptyStep();
    newStep.order = currentRecipe.steps.length;
    currentRecipe.steps.push(newStep);
    renderStepsList();
    autoSave();
}

/**
 * Guarda automáticamente la receta actual
 */
function autoSave() {
    if (currentRecipe) {
        currentRecipe = updateTimestamp(currentRecipe);
        saveRecipe(currentRecipe);
    }
}

/**
 * Guarda la receta manualmente (con validación)
 */
function saveRecipeManual() {
    // Recopilar datos del formulario
    currentRecipe.name = document.getElementById('recipe-name').value;
    currentRecipe.description = document.getElementById('recipe-description').value;
    currentRecipe.category = document.getElementById('recipe-category').value;
    currentRecipe.notes = document.getElementById('recipe-notes').value;
    currentRecipe.basePortions = parseFloat(document.getElementById('base-portions').value) || 4;
    currentRecipe.portionUnit = document.getElementById('portion-unit').value;
    currentRecipe.estimatedTime = parseInt(document.getElementById('estimated-time').value) || 60;
    
    // Validar
    const validation = validateRecipe(currentRecipe);
    
    if (!validation.valid) {
        alert('Por favor corrige los siguientes errores:\n\n' + validation.errors.join('\n'));
        return;
    }
    
    // Guardar
    currentRecipe = updateTimestamp(currentRecipe);
    saveRecipe(currentRecipe);
    
    // Volver al inicio
    showScreen('home');
    renderRecipeList();
}

// ===== Producción =====

/**
 * Inicia el modo de producción para una receta
 * @param {string} recipeId - ID de la receta
 */
function startProduction(recipeId) {
    const recipe = getRecipeById(recipeId);
    if (!recipe) return;
    
    currentRecipe = recipe;
    currentStepIndex = 0;
    productionStartTime = null;
    
    // Mostrar selección de porciones
    document.getElementById('base-portion-display').textContent = 
        `${recipe.basePortions} ${recipe.portionUnit || 'porciones'}`;
    document.getElementById('desired-portions').value = recipe.basePortions;
    
    // Mostrar pantalla correcta
    document.getElementById('portion-selection').classList.remove('hidden');
    document.getElementById('production-flow').classList.add('hidden');
    document.getElementById('completion-screen').classList.add('hidden');
    
    showScreen('production');
}

/**
 * Comienza la producción con las porciones seleccionadas
 */
function beginProduction() {
    const desiredPortions = parseInt(document.getElementById('desired-portions').value);
    
    if (!desiredPortions || desiredPortions <= 0) {
        alert('Por favor ingresa una cantidad válida');
        return;
    }
    
    currentProductionRecipe = prepareRecipeForProduction(currentRecipe, desiredPortions);
    currentStepIndex = 0;
    productionStartTime = Date.now();
    
    // Mostrar flujo de producción
    document.getElementById('portion-selection').classList.add('hidden');
    document.getElementById('production-flow').classList.remove('hidden');
    
    renderCurrentStep();
}

/**
 * Renderiza el paso actual en el modo de producción
 */
function renderCurrentStep() {
    const step = currentProductionRecipe.steps[currentStepIndex];
    
    // Actualizar barra de progreso
    const progress = ((currentStepIndex + 1) / currentProductionRecipe.steps.length) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
    document.getElementById('current-step').textContent = currentStepIndex + 1;
    document.getElementById('total-steps').textContent = currentProductionRecipe.steps.length;
    
    // Actualizar contenido del paso
    document.getElementById('step-title').textContent = step.title;
    document.getElementById('step-description').textContent = step.description;
    
    // Manejar cronómetro
    const timerContainer = document.getElementById('step-timer');
    if (step.timerMinutes && step.timerMinutes > 0) {
        timerContainer.classList.remove('hidden');
        
        // Detener timer anterior si existe
        if (currentTimer) {
            currentTimer.stop();
        }
        
        // Crear nuevo timer
        currentTimer = createTimer(step.timerMinutes, () => {
            // Callback cuando termina el timer
            document.getElementById('timer-start').classList.add('hidden');
            document.getElementById('timer-pause').classList.add('hidden');
        });
        
        document.getElementById('timer-time').textContent = currentTimer.getTotalFormattedTime();
        document.getElementById('timer-start').classList.remove('hidden');
        document.getElementById('timer-pause').classList.add('hidden');
    } else {
        timerContainer.classList.add('hidden');
    }
    
    // Actualizar checkbox
    document.getElementById('step-checkbox').checked = step.completed || false;
    
    // Actualizar botones de navegación
    document.getElementById('prev-step').disabled = currentStepIndex === 0;
    document.getElementById('next-step').textContent = 
        currentStepIndex === currentProductionRecipe.steps.length - 1 ? 'Finalizar' : 'Siguiente';
}

/**
 * Avanza al siguiente paso
 */
function nextStep() {
    // Marcar paso actual como completado
    currentProductionRecipe.steps[currentStepIndex].completed = 
        document.getElementById('step-checkbox').checked;
    
    // Detener timer si está corriendo
    if (currentTimer) {
        currentTimer.stop();
        currentTimer = null;
    }
    
    if (currentStepIndex < currentProductionRecipe.steps.length - 1) {
        currentStepIndex++;
        renderCurrentStep();
    } else {
        // Finalizar producción
        finishProduction();
    }
}

/**
 * Retrocede al paso anterior
 */
function prevStep() {
    if (currentStepIndex > 0) {
        // Detener timer si está corriendo
        if (currentTimer) {
            currentTimer.stop();
            currentTimer = null;
        }
        
        currentStepIndex--;
        renderCurrentStep();
    }
}

/**
 * Finaliza la producción y muestra el resumen
 */
function finishProduction() {
    const totalTime = Math.round((Date.now() - productionStartTime) / 1000 / 60); // en minutos
    
    document.getElementById('production-flow').classList.add('hidden');
    document.getElementById('completion-screen').classList.remove('hidden');
    
    document.getElementById('total-time').textContent = `${totalTime} minutos`;
    document.getElementById('produced-amount').textContent = 
        `${currentProductionRecipe.production.desiredPortions} ${currentRecipe.portionUnit || 'porciones'}`;
}

/**
 * Inicia el cronómetro del paso actual
 */
function startTimer() {
    if (currentTimer) {
        currentTimer.start();
        document.getElementById('timer-start').classList.add('hidden');
        document.getElementById('timer-pause').classList.remove('hidden');
        
        // Actualizar display cada segundo
        const interval = setInterval(() => {
            if (!currentTimer || !currentTimer.isActive()) {
                clearInterval(interval);
                return;
            }
            document.getElementById('timer-time').textContent = currentTimer.getFormattedTime();
        }, 1000);
    }
}

/**
 * Pausa el cronómetro del paso actual
 */
function pauseTimer() {
    if (currentTimer) {
        currentTimer.pause();
        document.getElementById('timer-start').classList.remove('hidden');
        document.getElementById('timer-pause').classList.add('hidden');
    }
}

/**
 * Reinicia el cronómetro del paso actual
 */
function resetTimer() {
    if (currentTimer) {
        currentTimer.reset();
        document.getElementById('timer-time').textContent = currentTimer.getTotalFormattedTime();
        document.getElementById('timer-start').classList.remove('hidden');
        document.getElementById('timer-pause').classList.add('hidden');
    }
}

// ===== Modal de cambio de unidades =====

/**
 * Muestra el modal para seleccionar unidades
 */
function showUnitModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal">
            <h3 class="modal-title">Seleccionar unidad de destino</h3>
            <div class="unit-options">
                ${getAvailableUnits().map(unit => `
                    <div class="unit-option" data-unit="${unit}">${getUnitName(unit)}</div>
                `).join('')}
            </div>
            <div class="modal-actions">
                <button class="secondary-btn cancel-unit">Cancelar</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.classList.add('active');
    
    // Event listeners
    modal.querySelectorAll('.unit-option').forEach(option => {
        option.addEventListener('click', () => {
            const targetUnit = option.dataset.unit;
            convertAllIngredients(targetUnit);
            modal.remove();
        });
    });
    
    modal.querySelector('.cancel-unit').addEventListener('click', () => {
        modal.remove();
    });
}

/**
 * Convierte todos los ingredientes a una nueva unidad
 * @param {string} targetUnit - Unidad de destino
 */
function convertAllIngredients(targetUnit) {
    if (!currentRecipe.ingredients || currentRecipe.ingredients.length === 0) {
        alert('No hay ingredientes para convertir');
        return;
    }
    
    currentRecipe.ingredients = convertRecipeIngredients(currentRecipe.ingredients, targetUnit);
    renderIngredientsList();
    autoSave();
}

// ===== Utilidades =====

/**
 * Escapa HTML para prevenir XSS
 * @param {string} text - Texto a escapar
 * @returns {string} - Texto escapado
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Inicialización =====

/**
 * Inicializa todos los event listeners de la UI
 */
function initializeUI() {
    // Botón agregar receta
    document.getElementById('add-recipe-btn').addEventListener('click', () => {
        openRecipeEditor(null);
    });
    
    // Botón volver al inicio desde editor
    document.getElementById('back-to-home').addEventListener('click', () => {
        showScreen('home');
        renderRecipeList();
    });
    
    // Botones agregar ingrediente y paso
    document.getElementById('add-ingredient-btn').addEventListener('click', addIngredient);
    document.getElementById('add-step-btn').addEventListener('click', addStep);
    
    // Botón guardar receta
    document.getElementById('save-recipe-btn').addEventListener('click', saveRecipeManual);
    
    // Botón cambiar unidades
    document.getElementById('change-units-btn').addEventListener('click', showUnitModal);
    
    // Botón salir de producción
    document.getElementById('exit-production').addEventListener('click', () => {
        if (currentTimer) {
            currentTimer.stop();
            currentTimer = null;
        }
        showScreen('home');
        renderRecipeList();
    });
    
    // Botón comenzar producción
    document.getElementById('start-production-btn').addEventListener('click', beginProduction);
    
    // Botones de navegación en producción
    document.getElementById('prev-step').addEventListener('click', prevStep);
    document.getElementById('next-step').addEventListener('click', nextStep);
    
    // Botones del cronómetro
    document.getElementById('timer-start').addEventListener('click', startTimer);
    document.getElementById('timer-pause').addEventListener('click', pauseTimer);
    document.getElementById('timer-reset').addEventListener('click', resetTimer);
    
    // Botón volver al inicio desde finalización
    document.getElementById('back-to-home-final').addEventListener('click', () => {
        showScreen('home');
        renderRecipeList();
    });
    
    // Solicitar permiso de notificaciones al cargar
    requestNotificationPermission();
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeUI);
} else {
    initializeUI();
}
