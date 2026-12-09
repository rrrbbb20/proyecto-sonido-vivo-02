import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import FormularioProducto from "./FormularioProducto";

describe("Componente FormularioProducto", () => {
  it("muestra errores si se intenta guardar un producto vacío", async () => {
    const usuario = userEvent.setup();
    const mockGuardar = vi.fn();

    render(<FormularioProducto onGuardar={mockGuardar} />);

    await usuario.click(
      screen.getByRole("button", { name: /registrar producto/i })
    );

    expect(
      screen.getByText("El nombre debe tener al menos 3 caracteres.")
    ).toBeInTheDocument();

    expect(mockGuardar).not.toHaveBeenCalled();
  });

  it("registra un producto válido con sus datos procesados", async () => {
    const usuario = userEvent.setup();
    const mockGuardar = vi.fn().mockResolvedValue(true);

    render(<FormularioProducto onGuardar={mockGuardar} />);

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
      expect(mockGuardar).toHaveBeenCalledTimes(1);
      expect(mockGuardar).toHaveBeenCalledWith({
        categoria: "Guitarras",
        nombre: "Pedal de Efecto",
        marca: "Boss",
        modelo: "DS-1",
        descripcionBreve: "",
        precio: 45000,
        stock: 15,
        imagen: "",
      });
    });

    await waitFor(() => {
      expect(
        screen.getByLabelText(/nombre del producto/i)
      ).toHaveValue("");
    });
  });
});