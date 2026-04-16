// ============================================
// CONSTANTES
// ============================================
const API_CONFIG = {
  GEOCODING_BASE_URL: "https://geocoding-api.open-meteo.com/v1/search",
  WEATHER_BASE_URL: "https://api.open-meteo.com/v1/forecast",
  TIMEOUT_MS: 5000,
};

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hora
const weatherCache = new Map();

function normalizeCacheKey(cityName) {
  return cityName.trim().toLowerCase();
}

function getCachedWeather(cityName) {
  const key = normalizeCacheKey(cityName);
  const entry = weatherCache.get(key);
  if (!entry) {
    return null;
  }

  const elapsed = Date.now() - entry.timestamp;
  if (elapsed > CACHE_TTL_MS) {
    weatherCache.delete(key);
    return null;
  }

  return entry.data;
}

function setCachedWeather(cityName, data) {
  const key = normalizeCacheKey(cityName);
  weatherCache.set(key, { data, timestamp: Date.now() });
}

function clearWeatherCache() {
  weatherCache.clear();
}

const WEATHER_DESCRIPTIONS = {
  0: "Cielo despejado",
  1: "Principalmente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Neblina",
  48: "Escarcha",
  51: "Llovizna ligera",
  53: "Llovizna moderada",
  55: "Llovizna densa",
  56: "Llovizna helada ligera",
  57: "Llovizna helada densa",
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia intensa",
  66: "Lluvia helada ligera",
  67: "Lluvia helada intensa",
  71: "Nieve ligera",
  73: "Nieve moderada",
  75: "Nieve intensa",
  77: "Granizo",
  80: "Chubascos ligeros",
  81: "Chubascos moderados",
  82: "Chubascos fuertes",
  85: "Aguacero de nieve ligero",
  86: "Aguacero de nieve intenso",
  95: "Tormenta eléctrica",
  96: "Tormenta eléctrica con granizo ligero",
  99: "Tormenta eléctrica con granizo fuerte",
};

// ============================================
// FUNCIONES HELPER
// ============================================

/**
 * Realiza una solicitud fetch con timeout configurado.
 * @param {string} url - URL a consultar
 * @param {number} timeoutMs - Timeout en milisegundos
 * @returns {Promise<Response>}
 * @throws {Error} Si la solicitud excede el timeout o falla
 */
async function fetchWithTimeout(url, timeoutMs = API_CONFIG.TIMEOUT_MS) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Valida y maneja la respuesta de una solicitud HTTP.
 * @param {Response} response - Respuesta del servidor
 * @param {string} contextName - Nombre del contexto (para mensajes de error)
 * @throws {Error} Si la respuesta no es OK o contiene datos inválidos
 */
async function validateHttpResponse(response, contextName) {
  if (!response.ok) {
    // Distinguir entre diferentes tipos de error HTTP
    if (response.status === 404) {
      throw new Error(`Error en la API de ${contextName}: 404`);
    } else if (response.status >= 500) {
      throw new Error(`Error en la API de ${contextName}: ${response.status}`);
    } else if (response.status >= 400) {
      throw new Error(`Error en la API de ${contextName}: ${response.status}`);
    } else {
      throw new Error(`Error en la API de ${contextName}: ${response.status}`);
    }
  }

  try {
    return await response.json();
  } catch (error) {
    throw new Error(`${contextName}: No se pudo parsear la respuesta JSON.`);
  }
}

/**
 * Obtiene el clima actual para una ciudad usando Open-Meteo.
 *
 * @param {string} cityName - Nombre de la ciudad, por ejemplo "Madrid"
 * @returns {Promise<{city: string, temperature: number, description: string} | {error: string}>}
 *   En caso de éxito: { city, temperature, description }
 *   En caso de error: { error }
 *
 * @example
 *   const result = await getCurrentWeather("Madrid");
 *   if (result.error) {
 *     console.error("Error:", result.error);
 *   } else {
 *     console.log(`${result.city}: ${result.temperature}°C - ${result.description}`);
 *   }
 */
async function getCurrentWeather(cityName) {
  // Validación inicial: el nombre de la ciudad es obligatorio y debe ser string
  if (typeof cityName !== "string" || !cityName.trim()) {
    return { error: "El nombre de la ciudad no puede estar vacío." };
  }

  cityName = cityName.trim();

  const cachedResult = getCachedWeather(cityName);
  if (cachedResult) {
    return cachedResult;
  }

  try {
    // PASO 1: Obtener latitud y longitud desde la API de geocodificación
    const geocodeUrl = `${API_CONFIG.GEOCODING_BASE_URL}?name=${encodeURIComponent(cityName)}&count=1`;
    const geoResponse = await fetchWithTimeout(geocodeUrl);
    const geoData = await validateHttpResponse(geoResponse, "geocodificación");

    const location = geoData.results?.[0];
    if (!location) {
      return { error: `Ciudad no encontrada: "${cityName}". Verifica la ortografía.` };
    }

    const { latitude, longitude, name } = location;

    // Validar que las coordenadas sean números válidos
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      throw new Error("Coordenadas inválidas recibidas de la API de geocodificación.");
    }

    // PASO 2: Usar las coordenadas para obtener el clima actual
    const weatherUrl = `${API_CONFIG.WEATHER_BASE_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`;
    const weatherResponse = await fetchWithTimeout(weatherUrl);
    const weatherData = await validateHttpResponse(weatherResponse, "Pronóstico del clima");

    const current = weatherData.current_weather;
    if (!current) {
      throw new Error("No se encontraron datos meteorológicos actuales.");
    }

    // Validar que los datos esenciales sean válidos
    if (typeof current.temperature !== "number" || typeof current.weathercode !== "number") {
      throw new Error("Datos meteorológicos inválidos recibidos de la API.");
    }

    // PASO 3: Devolver resultado con ciudad, temperatura y descripción legible
    const result = {
      city: name,
      temperature: current.temperature,
      description: getWeatherDescription(current.weathercode),
    };

    setCachedWeather(cityName, result);
    return result;
  } catch (error) {
    // Manejo diferenciado de tipos de error
    let errorMessage = "Error desconocido al obtener el clima.";

    if (error.name === "AbortError") {
      errorMessage = "La solicitud tardó demasiado (timeout). Verifica tu conexión.";
    } else if (error instanceof TypeError) {
      errorMessage = `Error de red: ${error.message}`;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return { error: errorMessage };
  }
}

/**
 * Convierte el código de clima de Open-Meteo en una descripción legible en español.
 * 
 * @param {number} weatherCode - Código de clima de Open-Meteo
 * @returns {string} Descripción legible del estado meteorológico
 * 
 * @example
 *   getWeatherDescription(0)  // "Cielo despejado"
 *   getWeatherDescription(95) // "Tormenta eléctrica"
 *   getWeatherDescription(999) // "Clima desconocido" (código no definido)
 */
function getWeatherDescription(weatherCode) {
  return WEATHER_DESCRIPTIONS[weatherCode] || "Clima desconocido";
}

// Ejemplo de uso cuando el archivo se ejecuta directamente:
//   node pruebas.js
if (typeof require !== "undefined" && require.main === module) {
  //getCurrentWeather("Madrid").then(result => console.log(result));
  //getCurrentWeather("Santiago").then(result => console.log(result));
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    getCurrentWeather,
    getWeatherDescription,
    clearWeatherCache,
  };
}





// ============================================
// INTERFAZ DE TERMINAL
// ============================================

const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * Muestra el resultado de forma agradable en la terminal
 */
function displayWeather(result) {
  console.log("\n" + "=".repeat(30));
  if (result.error) {
    console.log("❌ ERROR:", result.error);
  } else {
    console.log(`🌍 CIUDAD:      ${result.city}`);
    console.log(`🌡️  TEMP:        ${result.temperature}°C`);
    console.log(`☁️  ESTADO:      ${result.description}`);
  }
  console.log("=".repeat(30) + "\n");
}

/**
 * Función principal para iniciar la interacción
 */
function startApp() {
  rl.question("👉 Ingresa el nombre de una ciudad (o escribe 'salir'): ", async (input) => {
    if (input.toLowerCase() === "salir") {
      console.log("👋 ¡Hasta luego!");
      rl.close();
      return;
    }

    console.log("⏳ Consultando...");
    const result = await getCurrentWeather(input);
    displayWeather(result);
    
    // Volver a preguntar para que la app no se cierre
    startApp();
  });
}

// Reemplazamos tu antiguo bloque de ejecución por este:
if (require.main === module) {
  console.log("✨ BIENVENIDO A LA WEATHER APP ✨");
  startApp();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    getCurrentWeather,
    getWeatherDescription,
    clearWeatherCache,
  };
}