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

export async function listarPedidos(token) {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: obtenerHeadersAuth(false, token),
  });

  return procesarRespuesta(
    response,
    "No se pudieron cargar los pedidos."
  );
}

export async function buscarPedidoPorId(id, token) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    headers: obtenerHeadersAuth(false, token),
  });

  return procesarRespuesta(
    response,
    "No se pudo cargar el detalle del pedido."
  );
}

export async function actualizarEstadoPedido(id, estado, token) {
  const response = await fetch(`${API_URL}/${id}/estado`, {
    method: "PUT",
    headers: obtenerHeadersAuth(true, token),
    body: JSON.stringify({ estado }),
  });

  return procesarRespuesta(
    response,
    "No se pudo actualizar el estado del pedido."
  );
}

export async function listarMisPedidos(token) {
  const response = await fetch(`${API_URL}/mis-pedidos`, {
    method: "GET",
    headers: obtenerHeadersAuth(false, token),
  });

  return procesarRespuesta(
    response,
    "No se pudieron cargar tus pedidos."
  );
}