import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RutaProtegida from "./RutaProtegida";

function mostrar(sesion, roles = ["CLIENTE"]) {
  render(
    <MemoryRouter initialEntries={["/privada"]}>
      <Routes>
        <Route path="/privada" element={
          <RutaProtegida sesion={sesion} rolesPermitidos={roles}>
            <h1>Área privada</h1>
          </RutaProtegida>
        } />
        <Route path="/login" element={<h1>Login</h1>} />
        <Route path="/catalogo" element={<h1>Catálogo</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Ruta protegida", () => {
  it("redirige al login sin token", () => {
    mostrar(null);
    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
  });

  it("permite el acceso al rol autorizado", () => {
    mostrar({ token: "token-prueba", rol: "CLIENTE" });
    expect(screen.getByRole("heading", { name: "Área privada" })).toBeInTheDocument();
  });

  it("redirige al catálogo si el cliente no tiene el rol requerido", () => {
    mostrar({ token: "token-prueba", rol: "CLIENTE" }, ["ADMINISTRADOR"]);
    expect(screen.getByRole("heading", { name: "Catálogo" })).toBeInTheDocument();
  });
});
