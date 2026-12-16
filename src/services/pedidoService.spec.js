import { afterEach, describe, expect, it, vi } from "vitest";
import { crearPedido, listarMisPedidos, actualizarEstadoPedido } from "./pedidoService";

afterEach(() => vi.unstubAllGlobals());

function respuestaJson(datos, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(datos),
  };
}

describe("Servicio de pedidos", () => {
  it("envía el pedido y el token en la solicitud POST", async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuestaJson({ id: 7 }, 201));
    vi.stubGlobal("fetch", fetchMock);
    const datos = { clienteId: 3, tipoEntrega: "DESPACHO", detalles: [] };
    expect(await crearPedido(datos, "token-prueba")).toEqual({ id: 7 });
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/pedidos$/), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer token-prueba" },
      body: JSON.stringify(datos),
    });
  });

  it("consulta los pedidos del cliente", async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuestaJson([]));
    vi.stubGlobal("fetch", fetchMock);
    expect(await listarMisPedidos("token-cliente")).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/pedidos\/mis-pedidos$/), {
      method: "GET", headers: { Authorization: "Bearer token-cliente" },
    });
  });

  it("propaga el error del servidor al actualizar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuestaJson({ error: "Transición no permitida" }, 409)));
    await expect(actualizarEstadoPedido(7, "ENTREGADO", "token-admin"))
      .rejects.toThrow("Transición no permitida");
  });
});
