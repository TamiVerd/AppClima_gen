const { getCurrentWeather } = require("./AppClima");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || "Assertion failed");
  }
}

function createMockFetch(responses) {
  const queue = Array.from(responses);
  return async function mockFetch() {
    const next = queue.shift();
    if (!next) {
      throw new Error("Mock fetch no tiene más respuestas configuradas.");
    }
    if (next instanceof Error) {
      throw next;
    }
    return next;
  };
}

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}`);
  } catch (error) {
    console.error(`❌ ${name}`);
    console.error(error);
    process.exitCode = 1;
  }
}

async function testValidCityReturnsWeather() {
  const { clearWeatherCache } = require("./AppClima");
  clearWeatherCache();
  
  globalThis.fetch = createMockFetch([
    {
      ok: true,
      status: 200,
      json: async () => ({
        results: [
          { latitude: 40.4168, longitude: -3.7038, name: "Madrid" },
        ],
      }),
    },
    {
      ok: true,
      status: 200,
      json: async () => ({
        current_weather: { temperature: 20.5, weathercode: 0 },
      }),
    },
  ]);

  const result = await getCurrentWeather("Madrid");
  assert(result.city === "Madrid", "La ciudad debe ser Madrid.");
  assert(result.temperature === 20.5, "La temperatura debe coincidir.");
  assert(result.description === "Cielo despejado", "La descripción debe ser correcta.");
}

async function testNonexistentCityReturnsError() {
  const { clearWeatherCache } = require("./AppClima");
  clearWeatherCache();
  
  globalThis.fetch = createMockFetch([
    {
      ok: true,
      status: 200,
      json: async () => ({ results: [] }),
    },
  ]);

  const result = await getCurrentWeather("CiudadQueNoExiste");
  assert(result.error, "Debe devolver un objeto con error.");
  assert(result.error.includes("Ciudad no encontrada"), "El mensaje debe indicar ciudad no encontrada.");
}

async function testEmptyInputReturnsError() {
  const { clearWeatherCache } = require("./AppClima");
  clearWeatherCache();
  
  const result = await getCurrentWeather("");
  assert(result.error === "El nombre de la ciudad no puede estar vacío.", "Debe devolver el mensaje de entrada vacía.");
}

async function testApiServerErrorReturnsError() {
  const { clearWeatherCache } = require("./AppClima");
  clearWeatherCache();
  
  globalThis.fetch = createMockFetch([
    {
      ok: false,
      status: 500,
      json: async () => ({ error: "Server error" }),
    },
  ]);

  const result = await getCurrentWeather("Madrid");
  assert(result.error, "Debe devolver un objeto con error.");
  assert(result.error.includes("Error en la API de geocodificación: 500"), "El mensaje debe reflejar el error del servidor.");
}

async function testApiTimeoutReturnsError() {
  const { clearWeatherCache } = require("./AppClima");
  clearWeatherCache();
  
  globalThis.fetch = createMockFetch([
    new Error("request timed out"),
  ]);

  const result = await getCurrentWeather("Madrid");
  assert(result.error, "Debe devolver un objeto con error cuando hay timeout.");
  assert(result.error.includes("request timed out"), "El mensaje debe incluir el error de timeout.");
}

(async () => {
  await runTest("Nombre de ciudad válido devuelve correctamente los datos del clima", testValidCityReturnsWeather);
  await runTest("Ciudad inexistente genera un error", testNonexistentCityReturnsError);
  await runTest("Entrada vacía muestra un mensaje de error", testEmptyInputReturnsError);
  await runTest("Falla en la API del servidor devuelve error", testApiServerErrorReturnsError);
  await runTest("Demora/timeout en la API devuelve error", testApiTimeoutReturnsError);
})();
