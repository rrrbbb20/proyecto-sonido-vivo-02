import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Registro from "./Registro";
import { registrarClientePerfil } from "../services/clienteService";

vi.mock("../services/clienteService", () => ({
  registrarClientePerfil: vi.fn(),
}));

function renderRegistro({ setSesion = vi.fn() } = {}) {
  render(
    <MemoryRouter initialEntries={["/registro"]}>
      <Routes>
        <Route
          path="/registro"
          element={<Registro sesion={null} setSesion={setSesion} />}
        />
        <Route path="/" element={<h1>Inicio</h1>} />
      </Routes>
    </MemoryRouter>
  );

  return setSesion;
}

describe("Componente Registro", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    sessionStorage.clear();
    vi.useRealTimers();
  });

  it("muestra errores visuales al enviar el formulario vacío", async () => {
    const usuario = userEvent.setup();

    renderRegistro();

    await usuario.click(
      screen.getByRole("button", { name: /registrarme/i })
    );

    expect(screen.getByText("Ingresa tu nombre.")).toBeInTheDocument();
    expect(screen.getByText("Ingresa un RUT válido.")).toBeInTheDocument();
    expect(
      screen.getByText("Debes aceptar los términos y condiciones.")
    ).toBeInTheDocument();

    expect(registrarClientePerfil).not.toHaveBeenCalled();
  });

  it("registra un cliente, inicia su sesión, limpia el formulario y redirige al inicio", async () => {
    const usuario = userEvent.setup();
    const setSesion = vi.fn();

    registrarClientePerfil.mockResolvedValue({
      id: 1,
      usuarioId: 2,
      nombre: "Ana",
      apellido: "Pérez",
      rut: "12345678-5",
      telefono: "912345678",
      correo: "ana@ejemplo.cl",
      rol: "CLIENTE",
      token: "token-cliente-de-prueba",
    });

    renderRegistro({ setSesion });

    await usuario.type(screen.getByLabelText("Nombre"), "  Ana  ");
    await usuario.type(screen.getByLabelText("Apellido"), " Pérez ");
    await usuario.type(screen.getByLabelText("RUT"), "12345678-5");
    await usuario.type(
      screen.getByLabelText("Correo electrónico"),
      "ANA@EJEMPLO.CL"
    );
    await usuario.type(screen.getByLabelText("Teléfono"), "912345678");
    await usuario.type(screen.getByLabelText("Contraseña"), "Clave123");

    await usuario.click(
      screen.getByLabelText("Acepto los términos y condiciones")
    );

    await usuario.click(
      screen.getByRole("button", { name: /registrarme/i })
    );

    await waitFor(() => {
      expect(registrarClientePerfil).toHaveBeenCalledWith({
        nombre: "Ana",
        apellido: "Pérez",
        rut: "12345678-5",
        correo: "ana@ejemplo.cl",
        telefono: "912345678",
        contrasena: "Clave123",
      });
    });

    await waitFor(() => {
      expect(setSesion).toHaveBeenCalledWith({
        idUsuario: 2,
        clienteId: 1,
        nombre: "Ana",
        apellido: "Pérez",
        correo: "ana@ejemplo.cl",
        rol: "CLIENTE",
        token: "token-cliente-de-prueba",
      });
    });

    expect(
      JSON.parse(sessionStorage.getItem("sesionSonidoVivo"))
    ).toEqual({
      idUsuario: 2,
      clienteId: 1,
      nombre: "Ana",
      apellido: "Pérez",
      correo: "ana@ejemplo.cl",
      rol: "CLIENTE",
      token: "token-cliente-de-prueba",
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      "¡Registro completado correctamente! Redirigiendo..."
    );

    expect(screen.getByLabelText("Nombre")).toHaveValue("");
    expect(screen.getByLabelText("Apellido")).toHaveValue("");
    expect(screen.getByLabelText("RUT")).toHaveValue("");
    expect(screen.getByLabelText("Correo electrónico")).toHaveValue("");
    expect(screen.getByLabelText("Teléfono")).toHaveValue("");
    expect(screen.getByLabelText("Contraseña")).toHaveValue("");
    expect(
      screen.getByLabelText("Acepto los términos y condiciones")
    ).not.toBeChecked();

    await waitFor(
      () => {
        expect(
          screen.getByRole("heading", { name: "Inicio" })
        ).toBeInTheDocument();
      },
      { timeout: 2500 }
    );
  });
});