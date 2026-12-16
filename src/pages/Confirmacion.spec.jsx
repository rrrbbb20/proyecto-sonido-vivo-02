import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Confirmacion from "./Confirmacion";
import { crearPedido } from "../services/pedidoService";
import { listarProductos } from "../services/productoService";

vi.mock("../services/pedidoService", () => ({ crearPedido: vi.fn() }));
vi.mock("../services/productoService", () => ({ listarProductos: vi.fn() }));

const sesion = { token: "token-cliente", clienteId: 3, nombre: "Ana", apellido: "Soto" };
const carrito = [{ id: 10, cantidad: 2 }];

function mostrar(props = {}) {
  const setCarrito = vi.fn();
  const setProductos = vi.fn();
  render(
    <MemoryRouter>
      <Confirmacion carrito={carrito} sesion={sesion} setCarrito={setCarrito}
        setProductos={setProductos} {...props} />
    </MemoryRouter>
  );
  return { setCarrito, setProductos };
}

async function completarDireccion(usuario) {
  await usuario.type(screen.getByPlaceholderText("Ej: Av. Siempreviva 742"), "Calle 123");
  await usuario.selectOptions(screen.getByRole("combobox"), "Región Metropolitana de Santiago");
  await usuario.type(screen.getByPlaceholderText("Ej: La Florida"), "Buin");
}

beforeEach(() => vi.resetAllMocks());

describe("Confirmación de pedido", () => {
  it("envía el pedido con el token y limpia el carrito", async () => {
    const usuario = userEvent.setup();
    crearPedido.mockResolvedValue({ id: 7 });
    listarProductos.mockResolvedValue([{ id: 10, stock: 3 }]);
    const { setCarrito, setProductos } = mostrar();
    await completarDireccion(usuario);
    await usuario.click(screen.getByRole("button", { name: "Confirmar pedido" }));

    expect(await screen.findByText(/pedido confirmado exitosamente/i)).toBeInTheDocument();
    expect(crearPedido).toHaveBeenCalledWith({
      clienteId: 3, tipoEntrega: "DESPACHO",
      direccionEntrega: "Calle 123, Buin, Región Metropolitana de Santiago",
      detalles: [{ productoId: 10, cantidad: 2 }],
    }, "token-cliente");
    expect(setCarrito).toHaveBeenCalledWith([]);
    await waitFor(() => expect(setProductos).toHaveBeenCalledWith([{ id: 10, stock: 3 }]));
  });

  it("conserva el carrito si el servidor rechaza el pedido", async () => {
    const usuario = userEvent.setup();
    crearPedido.mockRejectedValue(new Error("Stock insuficiente"));
    const { setCarrito } = mostrar();
    await completarDireccion(usuario);
    await usuario.click(screen.getByRole("button", { name: "Confirmar pedido" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Stock insuficiente");
    expect(setCarrito).not.toHaveBeenCalled();
  });

  it("deshabilita la confirmación sin sesión", () => {
    mostrar({ sesion: null });
    expect(screen.getByRole("button", { name: "Confirmar pedido" })).toBeDisabled();
    expect(crearPedido).not.toHaveBeenCalled();
  });
});
