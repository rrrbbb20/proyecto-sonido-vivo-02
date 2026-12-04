import {
  obtenerHeadersAuth,
  procesarRespuesta,
} from "./apiService";

const API_URL = `${import.meta.env.VITE_PEDIDOS_API_URL}/pedidos`;

export async function crearPedido(datosPedido, token) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: obtenerHeadersAuth(true, token),
    body: JSON.stringify(datosPedido),
  });

  return procesarRespuesta(
    response,
    "No se pudo registrar el pedido."
  );
}