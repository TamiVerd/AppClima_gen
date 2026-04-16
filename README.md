# 🌤️ Aplicación de Consulta de Clima

Una aplicación Node.js que permite consultar el clima actual de cualquier ciudad del mundo utilizando la API gratuita de **Open-Meteo**.

## 📋 Tabla de Contenidos

- [📋 Resumen del Proyecto](#-resumen-del-proyecto)
- [🚀 Características Actuales](#-características-actuales)
- [📦 Requisitos](#-requisitos)
- [⚡ Inicio Rápido](#-inicio-rápido)
- [🔧 Instalación y Uso](#-instalación-y-uso)
  - [📁 Estructura del Proyecto](#-estructura-del-proyecto)
  - [🚀 Formas de Ejecutar](#-formas-de-ejecutar-la-aplicación)
- [💡 Ejemplos de Resultados](#-ejemplos-de-resultados)
- [📚 Funcionalidades Detalladas](#-funcionalidades-detalladas)
- [🌐 APIs Utilizadas](#-apis-utilizadas)
- [� Solución de Problemas](#-solución-de-problemas)
- [�🛠️ Mejoras Futuras](#️-mejoras-futuras)

## 📋 Resumen del Proyecto

Esta aplicación proporciona una forma simple y eficiente de obtener información meteorológica en tiempo real. Integra dos APIs de Open-Meteo:
- **API de Geocodificación**: Convierte nombres de ciudades en coordenadas geográficas
- **API de Pronóstico**: Obtiene datos meteorológicos actuales basados en las coordenadas

El proyecto está diseñado para ser lightweight, sin dependencias externas (excepto Node.js nativo), y con excelente manejo de errores.

## 🚀 Características Actuales

- ✅ **Búsqueda de ciudades por nombre** - Soporta cualquier idioma
- ✅ **Obtención de temperatura actual en tiempo real** - Datos frescos de Open-Meteo
- ✅ **Descripción legible del estado meteorológico** - 25+ códigos de clima en español
- ✅ **Sistema de caché inteligente** - TTL de 1 hora para optimizar rendimiento
- ✅ **Interfaz de terminal interactiva** - Fácil de usar para usuarios finales
- ✅ **Manejo robusto de errores** - Ciudades no encontradas, fallos de API, entradas inválidas
- ✅ **Respuesta consistente en formato JSON** - Ideal para integración
- ✅ **Sin dependencias externas** - Usa `fetch` nativo de Node.js 18+
- ✅ **Tests automatizados completos** - Cobertura de todos los escenarios
- ✅ **Timeout configurable** - Evita cuelgues en conexiones lentas

## 📦 Requisitos

- **Node.js**: versión 18 o superior
- **Conexión a Internet**: para acceder a las APIs de Open-Meteo

## ⚡ Inicio Rápido

¿Quieres probar la aplicación inmediatamente? Solo ejecuta:

```bash
# Para interfaz interactiva
node AppClima.js

# Para ejecutar tests
node pruebas.test.js
```

¡Eso es todo! La aplicación se ejecutará sin necesidad de instalación adicional.

## 🔧 Instalación y Uso

### 📁 Estructura del Proyecto

```
tu-proyecto/
├── AppClima.js          # 📱 Aplicación principal con interfaz interactiva
├── pruebas.test.js      # 🧪 Tests automatizados
├── weather_api.py       # 🐍 Versión Python (opcional)
└── README.md           # 📖 Este archivo
```

### 🚀 Formas de Ejecutar la Aplicación

#### 1. **Interfaz Interactiva** (Recomendado para usuarios finales)
```bash
node AppClima.js
```

**¿Qué hace?**
- Inicia una interfaz de terminal interactiva
- Te permite consultar el clima de múltiples ciudades
- Muestra resultados formateados con emojis
- Escribe "salir" para terminar

**Ejemplo de uso:**
```
✨ BIENVENIDO A LA WEATHER APP ✨
👉 Ingresa el nombre de una ciudad (o escribe 'salir'): Madrid
⏳ Consultando...

==============================
🌍 CIUDAD:      Madrid
🌡️  TEMP:        11°C
☁️  ESTADO:      Cielo despejado
==============================

👉 Ingresa el nombre de una ciudad (o escribe 'salir'): salir
👋 ¡Hasta luego!
```

#### 2. **Uso Programático** (para desarrolladores)
```javascript
const { getCurrentWeather } = require("./AppClima");

// Consultar clima de una ciudad
getCurrentWeather("Barcelona").then(result => {
  if (result.error) {
    console.error("Error:", result.error);
  } else {
    console.log(`En ${result.city} hay ${result.temperature}°C y ${result.description}`);
  }
});
```

#### 3. **Ejecutar Tests Automatizados**
```bash
node pruebas.test.js
```

**Salida esperada:**
```
✅ Nombre de ciudad válido devuelve correctamente los datos del clima
✅ Ciudad inexistente genera un error
✅ Entrada vacía muestra un mensaje de error
✅ Falla en la API del servidor devuelve error
✅ Demora/timeout en la API devuelve error
```

## 💡 Ejemplos de Resultados

### Caso de Éxito ✅

```javascript
await getCurrentWeather("París")
// Devuelve:
{
  city: "París",
  temperature: 16.8,
  description: "Parcialmente nublado"
}
```

### Entrada Vacía ❌

```javascript
await getCurrentWeather("")
// Devuelve:
{
  error: "El nombre de la ciudad no puede estar vacío."
}
```

### Ciudad No Encontrada ❌

```javascript
await getCurrentWeather("CiudadFicticia123")
// Devuelve:
{
  error: "Ciudad no encontrada: CiudadFicticia123"
}
```

### Error del Servidor ❌

```javascript
// Si la API no está disponible:
{
  error: "Error en la API de geocodificación: 503"
}
```

Las pruebas cubren los siguientes escenarios:

1. ✅ Nombre de ciudad válido devuelve correctamente los datos del clima
2. ✅ Nombre de ciudad inexistente genera un error
3. ✅ Entrada vacía muestra un mensaje de error
4. ✅ Falla en la API del servidor devuelve error
5. ✅ Demora/timeout en la API devuelve error

**Salida esperada:**
```
✅ Nombre de ciudad válido devuelve correctamente los datos del clima
✅ Ciudad inexistente genera un error
✅ Entrada vacía muestra un mensaje de error
✅ Falla en la API del servidor devuelve error
✅ Demora/timeout en la API devuelve error
```

## 📚 Funcionalidades Detalladas

### `getCurrentWeather(cityName)`

**Parámetros:**
- `cityName` (string): Nombre de la ciudad en cualquier idioma

**Devuelve:**
- **Success**: `{ city: string, temperature: number, description: string }`
- **Error**: `{ error: string }`

**Proceso Interno:**
1. Valida que la entrada sea un string no vacío
2. Consulta la API de geocodificación para obtener coordenadas
3. Consulta la API de pronóstico meteorológico
4. Convierte el código de clima a descripción legible
5. Devuelve resultado o error

### `getWeatherDescription(weatherCode)`

Convierte códigos numéricos de Open-Meteo en descripciones legibles en español:

- **0**: Cielo despejado
- **1-3**: Variantes de nubosidad (parcialmente nublado, nublado)
- **45-48**: Neblina y escarcha
- **51-67**: Tipos de lluvia y llovizna
- **71-77**: Nieve y granizo
- **80-86**: Eventos de lluvia intensos
- **95-99**: Tormentas eléctricas

## 🌐 APIs Utilizadas

### Open-Meteo Geocodificación
```
https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1
```
Respuesta:
```json
{
  "results": [{
    "name": "Madrid",
    "latitude": 40.4168,
    "longitude": -3.7038
  }]
}
```

### Open-Meteo Pronóstico
```
https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true&timezone=auto
```
Respuesta:
```json
{
  "current_weather": {
    "temperature": 20.5,
    "weathercode": 0
  }
}
```

## � Solución de Problemas

### Problemas Comunes

**❓ "El nombre de la ciudad no puede estar vacío"**
- Asegúrate de pasar un string no vacío como parámetro
- Revisa que no haya solo espacios en blanco

**❓ "Ciudad no encontrada"**
- Verifica la ortografía del nombre de la ciudad
- Prueba con el nombre en inglés si el nombre local no funciona
- Algunas ciudades pequeñas pueden no estar en la base de datos

**❓ "Error de red" o "timeout"**
- Verifica tu conexión a internet
- Las APIs pueden estar temporalmente fuera de servicio
- Intenta de nuevo en unos minutos

**❓ Tests fallan**
- Asegúrate de que `AppClima.js` existe en el mismo directorio
- Verifica que tienes Node.js 18+
- Los tests necesitan conexión a internet para funcionar

**❓ "Import "fetch" could not be resolved"**
- Necesitas Node.js 18+ donde `fetch` es nativo
- Si usas una versión anterior, considera actualizar

### Verificar Instalación

```bash
# Verificar versión de Node.js
node --version

# Verificar que fetch está disponible
node -e "console.log('✅ fetch disponible:', typeof fetch !== 'undefined')"
```

## �🛠️ Mejoras Futuras

### Corto Plazo
- [ ] Agregar soporte para múltiples idiomas en descripciones de clima
- [ ] Implementar caché de resultados para reducir llamadas a API
- [ ] Agregar información adicional: humedad, velocidad del viento, presión
- [ ] Agregar pronóstico del clima para los próximos días
- [ ] Soporte para búsqueda de ciudades ambiguas (autocompletado)

### Mediano Plazo
- [ ] Crear interfaz CLI mejorada con `inquirer` o similar
- [ ] Implementar base de datos local de ciudades para búsquedas más rápidas
- [ ] Agregar autenticación y API REST con Express.js
- [ ] Integración con múltiples proveedores de clima
- [ ] Soportar coordenadas directas (latitud, longitud)

### Largo Plazo
- [ ] Crear interfaz web con React o Vue
- [ ] Aplicación móvil nativa
- [ ] Alertas de clima severo por email/SMS
- [ ] Historial de consultas y análisis de tendencias
- [ ] Integración con aplicaciones de calendario y productividad

## 🐛 Manejo de Errores

La aplicación captura y maneja los siguientes errores:

| Error | Causa | Solución |
|-------|-------|----------|
| "El nombre de la ciudad no puede estar vacío" | Input vacío o solo espacios | Ingresa un nombre de ciudad válido |
| "Ciudad no encontrada: {name}" | Ciudad no existe o no se encuentra | Verifica la ortografía |
| "Error en la API de geocodificación: {status}" | Servidor de geocodificación no disponible | Intenta más tarde |
| "Error en la API del clima: {status}" | Servidor de clima no disponible | Intenta más tarde |
| "request timed out" | La solicitud tardó demasiado | Verifica tu conexión |

## 📄 Licencia

Este proyecto es de código abierto y puede usarse libremente para propósitos educativos y comerciales.

## 🤝 Contribuciones

Las sugerencias y mejoras son bienvenidas. Por favor, abre un issue o un pull request con tus ideas.

## 📞 Soporte

Para reportar problemas o sugerencias, contacta al equipo de desarrollo.

---

**Última actualización:** Abril 2026  
**Versión:** 1.0.0  
**Autor:** Equipo de Desarrollo
