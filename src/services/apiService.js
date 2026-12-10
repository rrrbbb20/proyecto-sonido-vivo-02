// Procesar las respuestas de los microservicios
export async function procesarRespuesta(response, mensajePorDefecto) {
  const texto = await response.text();
  let result = null;

  // Convertir la respuesta a JSON cuando el cuerpo no está vacío
  if (texto.trim()) {
    try {
      result = JSON.parse(texto);
    } catch {
      throw new Error(
        response.ok
          ? "El servidor devolvió una respuesta con formato no válido."
          : `Error del servidor (${response.status}).`
      );
    }
  }

  // Comprobar si ocurrió un error en la respuesta HTTP o en el formato de la API
  if (!response.ok || result?.success === false) {
    const mensajeBackend =
      result?.message ||
      (typeof result?.error === "string" ? result.error : null);

    if (response.status === 401) {
      throw new Error(
        mensajeBackend || "Credenciales inválidas o sesión expirada."
      );
    }

    if (response.status === 403) {
      throw new Error(
        mensajeBackend || "No tienes permisos para realizar esta acción."
      );
    }

    throw new Error(mensajeBackend || mensajePorDefecto);
  }

  // Devolver "data" si la API usa un envoltorio;
  // de lo contrario, devolver la respuesta directa.
  if (result && Object.prototype.hasOwnProperty.call(result, "data")) {
    return result.data;
  }

  return result;
}

// Obtener encabezados de autenticación
export function obtenerHeadersAuth(conJson = true, token = null) {
  // Si la sesión no se puede leer, "sesion" conserva el valor null inicial
  let sesion = null;

  try {
    sesion = JSON.parse(
      sessionStorage.getItem("sesionSonidoVivo") || "null"
    );
  } catch {
    // No hace falta asignar null aquí: ya es el valor inicial de "sesion"
  }

  const headers = {};

  // Agregar Content-Type cuando se envía JSON
  if (conJson) {
    headers["Content-Type"] = "application/json";
  }

  // Usar el token recibido o, si no se recibió, el token guardado en la sesión
  const tokenFinal = token || sesion?.token;

  if (tokenFinal) {
    headers.Authorization = `Bearer ${tokenFinal}`;
  }

  return headers;
}