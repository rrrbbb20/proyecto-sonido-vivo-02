import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminContactos from "./AdminContactos";
import * as contactoService from "../../services/contactoService";

vi.mock("../../services/contactoService", () => ({
  listarMensajesContacto: vi.fn(),
  marcarMensajeLeido: vi.fn(),
  eliminarMensajeContacto: vi.fn(),
}));

const contactosMock = [
  {
    id: 1,
    nombre: "Cliente Uno",
    correo: "uno@correo.cl",
    mensaje: "Necesito info de parlantes",
    fechaCreacion: "2026-12-15T10:00:00",
    leido: false,
  },
  {
    id: 2,
    nombre: "Cliente Dos",
    correo: "dos@correo.cl",
    mensaje: "Gracias por la atención",
    fechaCreacion: "2026-12-14T15:30:00",
    leido: true,
  },
];

describe("AdminContactos", () => {
  beforeEach(() => {
    contactoService.listarMensajesContacto.mockReset();
    contactoService.marcarMensajeLeido.mockReset();
    contactoService.eliminarMensajeContacto.mockReset();
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("carga y muestra los mensajes con estado Pendiente y Leído", async () => {
    contactoService.listarMensajesContacto.mockResolvedValueOnce(contactosMock);
    render(<AdminContactos />);

    expect(await screen.findByText("Cliente Uno")).toBeInTheDocument();
    expect(screen.getByText("uno@correo.cl")).toBeInTheDocument();
    expect(screen.getByText("Necesito info de parlantes")).toBeInTheDocument();
    expect(screen.getByText("Cliente Dos")).toBeInTheDocument();
    expect(screen.getByText("dos@correo.cl")).toBeInTheDocument();
    expect(screen.getByText("Gracias por la atención")).toBeInTheDocument();

    expect(screen.getByText(/^pendiente$/i)).toBeInTheDocument();
    expect(screen.getByText(/^leído$/i)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /marcar leído/i })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: /eliminar/i })).toHaveLength(2);
  });

  it("no renderiza botones de acción cuando no hay mensajes", async () => {
    contactoService.listarMensajesContacto.mockResolvedValueOnce([]);
    render(<AdminContactos />);

    await waitFor(() => {
      expect(contactoService.listarMensajesContacto).toHaveBeenCalledTimes(1);
    });
    await act(async () => {});

    expect(screen.queryByRole("button", { name: /marcar leído/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it("muestra un error cuando falla la carga inicial", async () => {
    contactoService.listarMensajesContacto.mockRejectedValueOnce(
      new Error("No autorizado")
    );
    render(<AdminContactos />);

    expect(await screen.findByText(/no autorizado/i)).toBeInTheDocument();
  });

  it("marca un mensaje como leído y actualiza la vista", async () => {
    const user = userEvent.setup();
    contactoService.listarMensajesContacto
      .mockResolvedValueOnce(contactosMock)
      .mockResolvedValueOnce([
        { ...contactosMock[0], leido: true },
        contactosMock[1],
      ]);
    contactoService.marcarMensajeLeido.mockResolvedValueOnce({
      ...contactosMock[0],
      leido: true,
    });
    render(<AdminContactos />);

    const botonLeido = await screen.findByRole("button", { name: /marcar leído/i });
    await user.click(botonLeido);

    await waitFor(() => {
      expect(contactoService.marcarMensajeLeido).toHaveBeenCalledWith(1);
      expect(screen.queryByRole("button", { name: /marcar leído/i })).not.toBeInTheDocument();
      expect(screen.getAllByText(/^leído$/i)).toHaveLength(2);
    });
  });

  it("elimina un mensaje cuando el usuario confirma el diálogo", async () => {
    const user = userEvent.setup();
    contactoService.listarMensajesContacto
      .mockResolvedValueOnce(contactosMock)
      .mockResolvedValueOnce([contactosMock[1]]);
    contactoService.eliminarMensajeContacto.mockResolvedValueOnce(null);
    render(<AdminContactos />);

    await screen.findByText("Cliente Uno");
    const botonesEliminar = screen.getAllByRole("button", { name: /eliminar/i });
    await user.click(botonesEliminar[0]);

    await waitFor(() => {
      expect(window.confirm).toHaveBeenCalled();
      expect(contactoService.eliminarMensajeContacto).toHaveBeenCalledWith(1);
      expect(screen.queryByText("Cliente Uno")).not.toBeInTheDocument();
    });
  });

  it("no elimina el mensaje si el usuario cancela la confirmación", async () => {
    const user = userEvent.setup();
    window.confirm.mockReturnValueOnce(false);
    contactoService.listarMensajesContacto.mockResolvedValueOnce(contactosMock);
    render(<AdminContactos />);

    await screen.findByText("Cliente Uno");
    const botonesEliminar = screen.getAllByRole("button", { name: /eliminar/i });
    await user.click(botonesEliminar[0]);

    expect(window.confirm).toHaveBeenCalled();
    expect(contactoService.eliminarMensajeContacto).not.toHaveBeenCalled();
    expect(screen.getByText("Cliente Uno")).toBeInTheDocument();
  });

  it("muestra un error si falla al marcar un mensaje como leído", async () => {
    const user = userEvent.setup();
    contactoService.listarMensajesContacto.mockResolvedValueOnce(contactosMock);
    contactoService.marcarMensajeLeido.mockRejectedValueOnce(
      new Error("No se pudo actualizar")
    );
    render(<AdminContactos />);

    const botonLeido = await screen.findByRole("button", { name: /marcar leído/i });
    await user.click(botonLeido);

    expect(await screen.findByText(/no se pudo actualizar/i)).toBeInTheDocument();
  });

  it("muestra un error si falla al eliminar un mensaje", async () => {
    const user = userEvent.setup();
    contactoService.listarMensajesContacto.mockResolvedValueOnce(contactosMock);
    contactoService.eliminarMensajeContacto.mockRejectedValueOnce(
      new Error("No se pudo eliminar")
    );
    render(<AdminContactos />);

    await screen.findByText("Cliente Uno");
    const botonesEliminar = screen.getAllByRole("button", { name: /eliminar/i });
    await user.click(botonesEliminar[0]);

    expect(await screen.findByText(/no se pudo eliminar/i)).toBeInTheDocument();
  });
});