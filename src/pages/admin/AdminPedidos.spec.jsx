import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminPedidos from "./AdminPedidos";
import { actualizarEstadoPedido, buscarPedidoPorId, listarPedidos } from "../../services/pedidoService";

vi.mock("../../services/pedidoService", () => ({
  listarPedidos: vi.fn(), buscarPedidoPorId: vi.fn(), actualizarEstadoPedido: vi.fn(),
}));

const pedido = {
  id: 7, clienteId: 3, estado: "EN_PREPARACION", tipoEntrega: "DESPACHO",
  direccionEntrega: "Calle 123", total: 30000, fechaPedido: "2026-12-01T12:00:00",
  detalles: [{ id: 1, productoId: 10, cantidad: 2, precioUnitario: 15000, subtotal: 30000 }],
};
const sesion = { token: "token-admin", rol: "ADMINISTRADOR" };

beforeEach(() => vi.resetAllMocks());

describe("Administración de pedidos", () => {
  it("consulta y muestra el detalle", async () => {
    const usuario = userEvent.setup();
    listarPedidos.mockResolvedValue([pedido]);
    buscarPedidoPorId.mockResolvedValue(pedido);
    render(<AdminPedidos sesion={sesion} />);
    await usuario.click(await screen.findByRole("button", { name: "Ver detalle" }));
    expect(await screen.findByText("Producto #10")).toBeInTheDocument();
    expect(listarPedidos).toHaveBeenCalledWith("token-admin");
    expect(buscarPedidoPorId).toHaveBeenCalledWith(7, "token-admin");
  });

  it("actualiza el estado a en camino", async () => {
    const usuario = userEvent.setup();
    listarPedidos.mockResolvedValue([pedido]);
    actualizarEstadoPedido.mockResolvedValue({ ...pedido, estado: "EN_CAMINO" });
    render(<AdminPedidos sesion={sesion} />);
    await usuario.click(await screen.findByRole("button", { name: "Marcar en camino" }));
    expect(await screen.findByRole("button", { name: "Marcar entregado" })).toBeInTheDocument();
    expect(actualizarEstadoPedido).toHaveBeenCalledWith(7, "EN_CAMINO", "token-admin");
  });

  it("muestra el error de carga", async () => {
    listarPedidos.mockRejectedValue(new Error("Sin conexión"));
    render(<AdminPedidos sesion={sesion} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Sin conexión");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
