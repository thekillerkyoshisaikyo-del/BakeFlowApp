# BakeFlow

Tu asistente de cocina personal - Una PWA para guiar recetas paso a paso con cronómetros independientes.

## 📋 Descripción

BakeFlow es una aplicación web progresiva (PWA) diseñada para transformar recetas tradicionales en flujos de trabajo interactivos. Cada paso puede seguirse mediante checklists y cronómetros independientes, eliminando la necesidad de revisar constantemente recetas mientras se cocina.

## ✨ Características

- **Gestión de recetas**: Crea, edita y organiza tus recetas personales
- **Ingredientes inteligentes**: Convierte automáticamente entre unidades (gramos, kilogramos, mililitros, litros, cucharadas, cucharaditas, tazas)
- **Escalado de porciones**: Ajusta automáticamente las cantidades según las porciones deseadas
- **Pasos interactivos**: Cada paso con cronómetro opcional y checkbox de completado
- **Cronómetros independientes**: Iniciar, pausar, continuar y reiniciar cronómetros por paso
- **Notificaciones**: Alertas visuales, sonoras y de vibración cuando termina un cronómetro
- **Modo producción**: Sigue el flujo completo de preparación con barra de progreso
- **100% Offline**: Funciona completamente sin conexión a internet
- **Almacenamiento local**: Todos los datos se guardan en tu dispositivo
- **Diseño premium**: Interfaz minimalista inspirada en Notion y Apple

## 🛠 Tecnologías

- HTML5
- CSS3
- JavaScript (Vanilla)
- Service Workers (PWA)
- LocalStorage

Sin frameworks, sin dependencias externas.

## 📁 Estructura del Proyecto

```
BakeFlow/
├── index.html              # Página principal
├── manifest.json           # Manifest de la PWA
├── service-worker.js       # Service Worker para offline
├── styles/
│   └── style.css          # Estilos principales
├── scripts/
│   ├── app.js             # Punto de entrada
│   ├── storage.js         # Manejo de almacenamiento local
│   ├── converter.js       # Conversión de unidades
│   ├── timer.js           # Cronómetros
│   ├── recipes.js         # Lógica de recetas
│   └── ui.js              # Renderizado de UI
└── icons/
    ├── icon.svg           # Icono SVG base
    ├── icon-72.png        # Iconos PWA (72x72)
    ├── icon-96.png        # Iconos PWA (96x96)
    ├── icon-128.png       # Iconos PWA (128x128)
    ├── icon-144.png       # Iconos PWA (144x144)
    ├── icon-152.png       # Iconos PWA (152x152)
    ├── icon-192.png       # Iconos PWA (192x192)
    ├── icon-384.png       # Iconos PWA (384x384)
    └── icon-512.png       # Iconos PWA (512x512)
```

## 🚀 Instalación

### Desarrollo Local

1. Clona o descarga el repositorio
2. Abre `index.html` en tu navegador
3. Para probar la PWA, usa un servidor local:
   ```bash
   # Usando Python 3
   python -m http.server 8000
   
   # Usando Node.js (http-server)
   npx http-server
   ```
4. Abre `http://localhost:8000` en tu navegador

### Instalación como PWA

1. Abre la aplicación en Chrome (Android) o Safari (iOS)
2. Busca la opción "Instalar aplicación" o "Agregar a pantalla de inicio"
3. La aplicación se instalará en tu dispositivo

## 📱 Uso

### Crear una Receta

1. Toca "➕ Nueva receta"
2. Completa la información general (nombre, descripción, categoría, notas)
3. Define las porciones base (ej: 4 rollos)
4. Agrega ingredientes con nombre, cantidad y unidad
5. Agrega pasos de preparación con título, descripción y cronómetro opcional
6. Los cambios se guardan automáticamente

### Convertir Unidades

1. En el editor de recetas, toca "Cambiar unidades"
2. Selecciona la unidad de destino
3. Todos los ingredientes se convertirán automáticamente

### Iniciar Producción

1. En la pantalla principal, toca "Comenzar" en una receta
2. Ingresa la cantidad de porciones deseadas
3. Los ingredientes se recalcularán automáticamente
4. Sigue cada paso con el cronómetro y checkbox
5. Navega libremente entre pasos anterior y siguiente

### Cronómetros

- **Iniciar**: Comienza el cronómetro del paso actual
- **Pausar**: Detiene temporalmente el cronómetro
- **Reiniciar**: Vuelve el cronómetro a su tiempo original
- Al terminar: Notificación visual, sonora y vibración

## 🎨 Diseño

El diseño sigue principios minimalistas inspirados en:

- **Notion**: Espacio en blanco, tipografía limpia
- **Apple**: Bordes redondeados, sombras suaves
- **Google Material**: Interacciones discretas

Características del diseño:
- Fondo completamente blanco
- Bordes ligeramente redondeados (6-16px)
- Sombras muy suaves
- Tipografía Inter
- Animaciones discretas
- Diseño responsive para tablet
- Botones grandes para uso con una mano

## 🔧 Configuración de Iconos

Los iconos PNG actuales son placeholders. Para generar los iconos reales:

1. **Usa una herramienta online** como [RealFaviconGenerator](https://realfavicongenerator.net/)
2. **Usa ImageMagick**:
   ```bash
   magick icons/icon.svg -resize 72x72 icons/icon-72.png
   magick icons/icon.svg -resize 96x96 icons/icon-96.png
   magick icons/icon.svg -resize 128x128 icons/icon-128.png
   magick icons/icon.svg -resize 144x144 icons/icon-144.png
   magick icons/icon.svg -resize 152x152 icons/icon-152.png
   magick icons/icon.svg -resize 192x192 icons/icon-192.png
   magick icons/icon.svg -resize 384x384 icons/icon-384.png
   magick icons/icon.svg -resize 512x512 icons/icon-512.png
   ```

## 📊 Almacenamiento

Todas las recetas se guardan automáticamente en LocalStorage del navegador. No hay botón de guardar - cada cambio se persiste instantáneamente.

Para exportar/importar recetas (desde la consola del navegador):

```javascript
// Exportar
const recipes = window.BakeFlow.storage.exportRecipes();
console.log(recipes);

// Importar
const json = '[...recetas...]';
window.BakeFlow.storage.importRecipes(json);
```

## 🔒 Privacidad

- Todos los datos se almacenan localmente en tu dispositivo
- No se envían datos a servidores externos
- No se requiere conexión a internet para usar la aplicación
- Tú tienes control total de tus recetas

## 🐛 Troubleshooting

### La PWA no se instala

- Asegúrate de usar HTTPS o localhost
- Verifica que el manifest.json esté configurado correctamente
- Revisa la consola del navegador para errores

### El Service Worker no funciona

- Asegúrate de servir la aplicación a través de HTTP (no file://)
- Verifica que service-worker.js esté en la raíz del proyecto
- Limpia el cache del navegador y recarga

### Las notificaciones no funcionan

- Asegúrate de haber concedido permiso de notificaciones
- Verifica que el dispositivo soporte notificaciones
- En Android, verifica que las notificaciones estén habilitadas para Chrome

## 📝 Licencia

Este proyecto fue creado para uso personal. Siéntete libre de modificarlo y adaptarlo a tus necesidades.

## 🤝 Contribuciones

Este es un proyecto personal, pero las sugerencias son bienvenidas.

## 📞 Soporte

Para problemas o preguntas, revisa la consola del navegador (F12) para ver mensajes de error y advertencias.
