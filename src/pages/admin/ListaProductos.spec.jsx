import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import ListaProductos from "./ListaProductos";

describe("Componente ListaProductos", () => {
  it("muestra un mensaje cuando no hay productos", () => {
    render(
      <ListaProductos
        productos={[]}
        onEditar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );

    expect(
      screen.getByText("No hay productos registrados en el inventario.")
    ).toBeInTheDocument();
  });

  it("muestra los datos del producto y permite eliminarlo como administrador", async () => {
    const usuario = userEvent.setup();
    const mockEliminar = vi.fn();
    const mockEditar = vi.fn();

    const productosPrueba = [
      {
        id: 1,
        nombre: "Batería Mapex",
        marca: "Mapex",
        modelo: "Storm",
        categoria: "Baterías",
        precio: 600000,
        stock: 3,
      },
    ];

    render(
      <ListaProductos
        productos={productosPrueba}
        onEditar={mockEditar}
        onEliminar={mockEliminar}
        esAdministrador
      />
    );

    expect(screen.getByText("Batería Mapex")).toBeInTheDocument();
    expect(screen.getByText(/Mapex.*Storm.*Baterías/)).toBeInTheDocument();
    expect(
      screen.getByText((contenido) => contenido.includes("600.000"))
    ).toBeInTheDocument();
    expect(screen.getByText(/Stock:\s*3 unidades/)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /editar/i })
    ).toBeInTheDocument();

    await usuario.click(
      screen.getByRole("button", { name: /eliminar/i })
    );

    expect(mockEliminar).toHaveBeenCalledTimes(1);
    expect(mockEliminar).toHaveBeenCalledWith(1);
  });
});