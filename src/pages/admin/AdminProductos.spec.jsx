import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import AdminProductos from "./AdminProductos";
import {
  crearProducto,
  eliminarProducto,
} from "../../services/productoService";

vi.mock("../../services/productoService", () => ({
  crearProducto: vi.fn(),
  actualizarProducto: vi.fn(),
  eliminarProducto: vi.fn(),
}));

const sesionAdmin = {
  token: "token-admin-de-prueba",
  rol: "ADMINISTRADOR",
};

function renderAdminProductos({
  productos = [],
  setProductos = vi.fn(),
} = {}) {
  render(
    <MemoryRouter>
      <AdminProductos
        productos={productos}
        setProductos={setProductos}
        sesion={sesionAdmin}
      />
    </MemoryRouter>
  );

  return setProductos;
}

describe("Componente AdminProductos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    crearProducto.mockReset();
    eliminarProducto.mockReset();
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("muestra el título de administración del inventario", () => {
    renderAdminProductos();

    expect(
      screen.getByRole("heading", {
        name: /administración de inventario/i,
      })
    ).toBeInTheDocument();
  });

  it("registra un producto mediante el servicio y actualiza la lista", async () => {
    const usuario = userEvent.setup();
    const setProductos = vi.fn();

    const productoCreado = {
      id: 1,
      nombre: "Pedal de Efecto",
      categoria: "Guitarras",
      marca: "Boss",
      modelo: "DS-1",
      descripcionBreve: "",
      precio: 45000,
      stock: 15,
      imagen: "",
    };

    crearProducto.mockResolvedValue(productoCreado);

    renderAdminProductos({ setProductos });

    await usuario.type(
      screen.getByLabelText(/nombre del producto/i),
      "Pedal de Efecto"
    );
    await usuario.type(screen.getByLabelText(/^marca$/i), "Boss");
    await usuario.type(screen.getByLabelText(/^modelo$/i), "DS-1");

    await usuario.selectOptions(
      screen.getByLabelText(/categoría/i),
      "Guitarras"
    );

    await usuario.type(screen.getByLabelText(/precio/i), "45000");
    await usuario.type(screen.getByLabelText(/stock/i), "15");

    await usuario.click(
      screen.getByRole("button", { name: /registrar producto/i })
    );

    await waitFor(() => {
      expect(crearProducto).toHaveBeenCalledWith(
        expect.objectContaining({
          nombre: "Pedal de Efecto",
          marca: "Boss",
          modelo: "DS-1",
          categoria: "Guitarras",
          precio: 45000,
          stock: 15,
        })
      );
    });

    await waitFor(() => {
      expect(setProductos).toHaveBeenCalledWith(expect.any(Function));
    });

    const actualizarLista = setProductos.mock.calls[0][0];
    expect(actualizarLista([])).toEqual([productoCreado]);
  });

  it("elimina un producto mediante el servicio y actualiza la lista", async () => {
    const usuario = userEvent.setup();
    const setProductos = vi.fn();

    const producto = {
      id: 5,
      nombre: "Guitarra antigua",
      categoria: "Guitarras",
      marca: "Yamaha",
      modelo: "C40",
      descripcionBreve: "",
      precio: 300000,
      stock: 4,
      imagen: "",
    };

    eliminarProducto.mockResolvedValue(null);

    renderAdminProductos({
      productos: [producto],
      setProductos,
    });

    await usuario.click(screen.getByRole("button", { name: /eliminar/i }));

    await waitFor(() => {
      expect(eliminarProducto).toHaveBeenCalledWith(5);
    });

    expect(window.confirm).toHaveBeenCalled();

    await waitFor(() => {
      expect(setProductos).toHaveBeenCalledWith(expect.any(Function));
    });

    const actualizarLista = setProductos.mock.calls[0][0];
    expect(actualizarLista([producto])).toEqual([]);
  });
});