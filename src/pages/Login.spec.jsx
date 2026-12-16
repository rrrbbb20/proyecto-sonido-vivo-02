import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Login from "./Login";
import { loginUsuario } from "../services/authService";
import { obtenerPerfilPorUsuarioId } from "../services/clienteService";

vi.mock("../services/authService", () => ({ loginUsuario: vi.fn() }));
vi.mock("../services/clienteService", () => ({ obtenerPerfilPorUsuarioId: vi.fn() }));

function mostrarLogin(setSesion = vi.fn()) {
  const resultado = render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<Login setSesion={setSesion} />} />
        <Route path="/catalogo" element={<h1>Catálogo de destino</h1>} />
      </Routes>
    </MemoryRouter>
  );
  return { ...resultado, setSesion };
}

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
});

describe("Inicio de sesión", () => {
  it("valida los campos antes de llamar a Auth", async () => {
    const usuario = userEvent.setup();
    mostrarLogin();
    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(loginUsuario).not.toHaveBeenCalled();
    expect(screen.getByText(/ingresa tu correo/i)).toBeInTheDocument();
  });

  it("guarda la sesión del cliente y navega al catálogo", async () => {
    const usuario = userEvent.setup();
    loginUsuario.mockResolvedValue({
      idUsuario: 5, correo: "ana@example.com", rol: "CLIENTE", token: "token-prueba",
    });
    obtenerPerfilPorUsuarioId.mockResolvedValue({ id: 3, nombre: "Ana", apellido: "Soto" });
    const { container, setSesion } = mostrarLogin();
    await usuario.type(screen.getByPlaceholderText("correo@ejemplo.cl"), "ana@example.com");
    await usuario.type(container.querySelector('input[name="contrasena"]'), "Clave123");
    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    await screen.findByRole("heading", { name: "Catálogo de destino" });
    expect(loginUsuario).toHaveBeenCalledWith("ana@example.com", "Clave123");
    expect(obtenerPerfilPorUsuarioId).toHaveBeenCalledWith(5);
    expect(setSesion).toHaveBeenCalledWith(expect.objectContaining({
      token: "token-prueba", rol: "CLIENTE", clienteId: 3,
    }));
    expect(JSON.parse(sessionStorage.getItem("sesionSonidoVivo")).clienteId).toBe(3);
  });

  it("muestra el error de autenticación", async () => {
    const usuario = userEvent.setup();
    loginUsuario.mockRejectedValue(new Error("Credenciales inválidas"));
    const { container, setSesion } = mostrarLogin();
    await usuario.type(screen.getByPlaceholderText("correo@ejemplo.cl"), "ana@example.com");
    await usuario.type(container.querySelector('input[name="contrasena"]'), "Clave123");
    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Credenciales inválidas");
    await waitFor(() => expect(setSesion).not.toHaveBeenCalled());
  });
});
