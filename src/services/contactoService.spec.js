import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  enviarMensajeContacto,
  listarMensajesContacto,
  marcarMensajeLeido,
  eliminarMensajeContacto,
} from "./contactoService";

describe("contactoService", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("envía un mensaje con POST a /contactos y retorna body.data", async () => {
    const payload = { nombre: "Ana", correo: "ana@correo.cl", mensaje: "Consulta" };
    const creado = { id: 1, ...payload, leido: false };
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ message: "Creado", data: creado }),
    });

    const resultado = await enviarMensajeContacto(payload);

    expect(resultado).toEqual(creado);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/contactos$/),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
  });

  it("lista mensajes adjuntando el token JWT de sesionSonidoVivo", async () => {
    const mensajes = [{ id: 1, nombre: "Ana", leido: false }];
    sessionStorage.setItem(
      "sesionSonidoVivo",
      JSON.stringify({ token: "jwt-admin-prueba", rol: "ADMINISTRADOR" })
    );
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: mensajes }),
    });

    const resultado = await listarMensajesContacto();

    expect(resultado).toEqual(mensajes);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/contactos$/),
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer jwt-admin-prueba",
        },
      }
    );
  });

  it("prioriza sessionStorage 'token' sobre sesionSonidoVivo", async () => {
    sessionStorage.setItem("token", "jwt-directo");
    sessionStorage.setItem(
      "sesionSonidoVivo",
      JSON.stringify({ token: "jwt-sesion" })
    );
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: [] }),
    });

    await listarMensajesContacto();

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/contactos$/),
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer jwt-directo",
        },
      }
    );
  });

  it("omite el header Authorization cuando no hay token en sessionStorage", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    });

    const resultado = await listarMensajesContacto();

    expect(resultado).toEqual([]);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/contactos$/),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  });

  it("marca un mensaje como leído con PUT /contactos/{id}/leido", async () => {
    const actualizado = { id: 7, leido: true };
    sessionStorage.setItem(
      "sesionSonidoVivo",
      JSON.stringify({ token: "jwt-admin-prueba", rol: "ADMINISTRADOR" })
    );
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: actualizado }),
    });

    const resultado = await marcarMensajeLeido(7);

    expect(resultado).toEqual(actualizado);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/contactos\/7\/leido$/),
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer jwt-admin-prueba",
        },
      }
    );
  });

  it("elimina un mensaje con DELETE /contactos/{id} incluso sin cuerpo JSON", async () => {
    sessionStorage.setItem(
      "sesionSonidoVivo",
      JSON.stringify({ token: "jwt-admin-prueba", rol: "ADMINISTRADOR" })
    );
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 204,
      json: async () => {
        throw new Error("Sin cuerpo JSON");
      },
    });

    const resultado = await eliminarMensajeContacto(7);

    expect(resultado).toBeNull();
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/contactos\/7$/),
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer jwt-admin-prueba",
        },
      }
    );
  });

  it("lanza body.message cuando el servidor responde con error", async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ message: "No autorizado" }),
    });

    await expect(listarMensajesContacto()).rejects.toThrow("No autorizado");
  });

  it("lanza mensaje genérico con el status cuando el error no trae message", async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error("JSON inválido");
      },
    });

    await expect(listarMensajesContacto()).rejects.toThrow(
      "Error en solicitud: 500"
    );
  });
});