import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Admin from "./Admin";
import { registrarTrabajador } from "../../services/authService";

vi.mock("../../services/authService", () => ({
  registrarTrabajador: vi.fn(),
}));

const sesionAdmin = {
  token: "token-admin-de-prueba",
  rol: "ADMINISTRADOR",
};

function renderAdmin() {
  return render(
    <MemoryRouter>
      <Admin sesion={sesionAdmin} />
    </MemoryRouter>
  );
}

function completarFormularioTrabajador({
  nombre = "Pedro",
  apellido = "González",
  correo = "pedro@correo.cl",
  direccion = "Calle Nueva 456",
  rol = "vendedor",
  contrasena = "12345678",
} = {}) {
  fireEvent.change(document.querySelector('[name="nombre"]'), {
    target: { value: nombre },
  });
  fireEvent.change(document.querySelector('[name="apellido"]'), {
    target: { value: apellido },
  });
  fireEvent.change(document.querySelector('[name="correo"]'), {
    target: { value: correo },
  });
  fireEvent.change(document.querySelector('[name="direccion"]'), {
    target: { value: direccion },
  });
  fireEvent.change(document.querySelector('[name="rol"]'), {
    target: { value: rol },
  });
  fireEvent.change(document.querySelector('[name="contrasena"]'), {
    target: { value: contrasena },
  });
}

describe("Admin", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("no permite registrar trabajadores con correos repetidos", async () => {
    localStorage.setItem(
      "trabajadoresSonidoVivo",
      JSON.stringify([
        {
          id: 1,
          nombre: "Juan",
          apellido: "Pérez",
          correo: "juan@correo.cl",
          direccion: "Calle Principal 123",
          rol: "vendedor",
        },
      ])
    );

    renderAdmin();
    completarFormularioTrabajador({ correo: "juan@correo.cl" });

    fireEvent.click(
      screen.getByRole("button", { name: /registrar trabajador/i })
    );

    expect(
      await screen.findByText("Ya existe un trabajador con este correo.")
    ).toBeInTheDocument();

    expect(registrarTrabajador).not.toHaveBeenCalled();
  });

  it("registra el trabajador mediante Auth y lo guarda sin contraseña", async () => {
    registrarTrabajador.mockResolvedValue({ idUsuario: 25 });

    renderAdmin();
    completarFormularioTrabajador();

    fireEvent.click(
      screen.getByRole("button", { name: /registrar trabajador/i })
    );

    await waitFor(() => {
      expect(registrarTrabajador).toHaveBeenCalledWith(
        expect.objectContaining({
          nombre: "Pedro",
          apellido: "González",
          correo: "pedro@correo.cl",
          direccion: "Calle Nueva 456",
          rol: "vendedor",
          contrasena: "12345678",
        }),
        "token-admin-de-prueba"
      );
    });

    await waitFor(() => {
      const trabajadores = JSON.parse(
        localStorage.getItem("trabajadoresSonidoVivo")
      );

      expect(trabajadores).toHaveLength(1);
      expect(trabajadores[0]).toMatchObject({
        id: 25,
        nombre: "Pedro",
        correo: "pedro@correo.cl",
      });
      expect(trabajadores[0]).not.toHaveProperty("contrasena");
    });
  });

  it("elimina un trabajador y actualiza localStorage", () => {
    localStorage.setItem(
      "trabajadoresSonidoVivo",
      JSON.stringify([
        {
          id: 1,
          nombre: "Juan",
          apellido: "Pérez",
          correo: "juan@correo.cl",
          direccion: "Calle Principal 123",
          rol: "vendedor",
        },
        {
          id: 2,
          nombre: "Pedro",
          apellido: "González",
          correo: "pedro@correo.cl",
          direccion: "Calle Nueva 456",
          rol: "administrador",
        },
      ])
    );

    renderAdmin();

    expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
    expect(screen.getByText("Pedro González")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /eliminar/i })[0]);

    expect(screen.queryByText("Juan Pérez")).not.toBeInTheDocument();
    expect(screen.getByText("Pedro González")).toBeInTheDocument();

    const guardados = JSON.parse(
      localStorage.getItem("trabajadoresSonidoVivo")
    );

    expect(guardados).toHaveLength(1);
    expect(guardados[0].id).toBe(2);
  });

  it("edita un trabajador y guarda sus cambios", async () => {
    const usuario = userEvent.setup();

    localStorage.setItem(
      "trabajadoresSonidoVivo",
      JSON.stringify([
        {
          id: 1,
          nombre: "Juan",
          apellido: "Pérez",
          correo: "juan@correo.cl",
          direccion: "Calle Principal 123",
          rol: "vendedor",
        },
      ])
    );

    renderAdmin();

    await usuario.click(screen.getByRole("button", { name: /editar/i }));

    expect(
      screen.getByRole("heading", { name: /editar trabajador/i })
    ).toBeInTheDocument();

    const campoNombre = document.querySelector('[name="nombre"]');
    const campoDireccion = document.querySelector('[name="direccion"]');

    await usuario.clear(campoNombre);
    await usuario.type(campoNombre, "Juan Carlos");

    await usuario.clear(campoDireccion);
    await usuario.type(campoDireccion, "Nueva Dirección 456");

    await usuario.click(
      screen.getByRole("button", { name: /guardar cambios/i })
    );

    expect(await screen.findByText("Juan Carlos Pérez")).toBeInTheDocument();

    await waitFor(() => {
      const guardados = JSON.parse(
        localStorage.getItem("trabajadoresSonidoVivo")
      );

      expect(guardados).toHaveLength(1);
      expect(guardados[0]).toMatchObject({
        id: 1,
        nombre: "Juan Carlos",
        direccion: "Nueva Dirección 456",
      });
    });
  });

  it("cancela la edición sin modificar al trabajador", () => {
    localStorage.setItem(
      "trabajadoresSonidoVivo",
      JSON.stringify([
        {
          id: 1,
          nombre: "Juan",
          apellido: "Pérez",
          correo: "juan@correo.cl",
          direccion: "Calle Principal 123",
          rol: "vendedor",
        },
      ])
    );

    renderAdmin();

    fireEvent.click(screen.getByRole("button", { name: /editar/i }));

    fireEvent.change(document.querySelector('[name="nombre"]'), {
      target: { value: "Juan Carlos" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /cancelar edición/i })
    );

    expect(
      screen.getByRole("heading", { name: /registrar trabajador/i })
    ).toBeInTheDocument();

    expect(document.querySelector('[name="nombre"]')).toHaveValue("");

    const guardados = JSON.parse(
      localStorage.getItem("trabajadoresSonidoVivo")
    );

    expect(guardados).toHaveLength(1);
    expect(guardados[0].nombre).toBe("Juan");
  });
});