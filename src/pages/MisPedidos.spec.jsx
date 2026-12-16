import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MisPedidos from "./MisPedidos";
import { listarMisPedidos } from "../services/pedidoService";

vi.mock("../services/pedidoService", () => ({ listarMisPedidos: vi.fn() }));

const sesion = { token: "token-cliente", rol: "CLIENTE" };
const pedido = {
  id: 7, estado: "ENTREGADO", tipoEntrega: "DESPACHO",
  fechaPedido: "2026-12-01T12:00:00", direccionEntrega: "Calle 123",
  total: 30000, detalles: [],
};

beforeEach(() => vi.resetAllMocks());

describe("Mis pedidos", () => {
  it("muestra pedidos del cliente autenticado", async () => {
    listarMisPedidos.mockResolvedValue([pedido]);
    render(<MisPedidos sesion={sesion} />);
    expect(await screen.findByText(/pedido n\./i)).toBeInTheDocument();
    expect(screen.getAllByText("Entregado").length).toBeGreaterThan(0);
    expect(listarMisPedidos).toHaveBeenCalledWith("token-cliente");
  });

  it("permite actualizar la lista", async () => {
    const usuario = userEvent.setup();
    listarMisPedidos.mockResolvedValueOnce([]).mockResolvedValueOnce([pedido]);
    render(<MisPedidos sesion={sesion} />);
    await screen.findByText(/no tienes pedidos registrados/i);
    await usuario.click(screen.getByRole("button", { name: "Actualizar pedidos" }));
    expect(await screen.findByText(/pedido n\./i)).toBeInTheDocument();
  });

  it("informa un error de conexión", async () => {
    listarMisPedidos.mockRejectedValue(new Error("Sin conexión"));
    render(<MisPedidos sesion={sesion} />);
    expect(await screen.findByText("Sin conexión")).toBeInTheDocument();
  });
});
