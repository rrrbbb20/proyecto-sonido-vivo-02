import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Contacto from "./Contacto";
import * as contactoService from "../services/contactoService";

vi.mock("../services/contactoService", () => ({
  enviarMensajeContacto: vi.fn(),
}));

describe("Contacto", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renderiza los campos con sus etiquetas, validaciones HTML5 y botón de envío", () => {
    render(<Contacto />);

    const inputNombre = screen.getByLabelText("Nombre");
    const inputCorreo = screen.getByLabelText("Correo electrónico");
    const inputMensaje = screen.getByLabelText("Mensaje");
    const botonEnviar = screen.getByRole("button", { name: "Enviar mensaje" });

    expect(inputNombre).toBeInTheDocument();
    expect(inputNombre).toBeRequired();
    expect(inputNombre).toHaveAttribute("maxlength", "100");

    expect(inputCorreo).toBeInTheDocument();
    expect(inputCorreo).toHaveAttribute("type", "email");
    expect(inputCorreo).toBeRequired();
    expect(inputCorreo).toHaveAttribute("maxlength", "150");

    expect(inputMensaje).toBeInTheDocument();
    expect(inputMensaje).toBeRequired();
    expect(inputMensaje).toHaveAttribute("maxlength", "1000");

    expect(botonEnviar).toBeInTheDocument();
    expect(botonEnviar).toBeEnabled();
  });

  it("no llama a la API cuando el formulario está vacío", async () => {
    const user = userEvent.setup();
    render(<Contacto />);

    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(contactoService.enviarMensajeContacto).not.toHaveBeenCalled();
  });

  it("no llama a la API cuando el correo no tiene un formato válido", async () => {
    const user = userEvent.setup();
    render(<Contacto />);

    await user.type(screen.getByLabelText("Nombre"), "Maxi");
    await user.type(screen.getByLabelText("Correo electrónico"), "correo-invalido");
    await user.type(screen.getByLabelText("Mensaje"), "Consulta de prueba");
    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(contactoService.enviarMensajeContacto).not.toHaveBeenCalled();
  });

  it("envía el mensaje, muestra alerta de éxito y limpia los campos", async () => {
    const user = userEvent.setup();
    contactoService.enviarMensajeContacto.mockResolvedValueOnce({ id: 1 });
    render(<Contacto />);

    const inputNombre = screen.getByLabelText("Nombre");
    const inputCorreo = screen.getByLabelText("Correo electrónico");
    const inputMensaje = screen.getByLabelText("Mensaje");

    await user.type(inputNombre, "Maxi");
    await user.type(inputCorreo, "maxi@correo.cl");
    await user.type(inputMensaje, "Hola, quiero consultar stock");
    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(contactoService.enviarMensajeContacto).toHaveBeenCalledWith({
      nombre: "Maxi",
      correo: "maxi@correo.cl",
      mensaje: "Hola, quiero consultar stock",
    });
    expect(
      await screen.findByText("¡Mensaje enviado! Te responderemos pronto.")
    ).toBeInTheDocument();
    expect(inputNombre).toHaveValue("");
    expect(inputCorreo).toHaveValue("");
    expect(inputMensaje).toHaveValue("");
  });

  it("deshabilita el botón y muestra 'Enviando...' mientras la petición está en curso", async () => {
    const user = userEvent.setup();
    let resolverEnvio;
    contactoService.enviarMensajeContacto.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolverEnvio = resolve;
        })
    );
    render(<Contacto />);

    await user.type(screen.getByLabelText("Nombre"), "Maxi");
    await user.type(screen.getByLabelText("Correo electrónico"), "maxi@correo.cl");
    await user.type(screen.getByLabelText("Mensaje"), "Consulta de prueba");
    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    const botonEnviando = await screen.findByRole("button", { name: /enviando\.\.\./i });
    expect(botonEnviando).toBeDisabled();

    await act(async () => {
      resolverEnvio({ id: 1 });
    });

    expect(
      await screen.findByText("¡Mensaje enviado! Te responderemos pronto.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enviar mensaje" })).toBeEnabled();
  });

  it("muestra el mensaje de error devuelto por el servicio", async () => {
    const user = userEvent.setup();
    contactoService.enviarMensajeContacto.mockRejectedValueOnce(
      new Error("Error de red")
    );
    render(<Contacto />);

    await user.type(screen.getByLabelText("Nombre"), "Maxi");
    await user.type(screen.getByLabelText("Correo electrónico"), "maxi@correo.cl");
    await user.type(screen.getByLabelText("Mensaje"), "Consulta de prueba");
    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(await screen.findByText("Error de red")).toBeInTheDocument();
  });

  it("muestra el mensaje genérico cuando el error no trae detalle", async () => {
    const user = userEvent.setup();
    contactoService.enviarMensajeContacto.mockRejectedValueOnce(new Error(""));
    render(<Contacto />);

    await user.type(screen.getByLabelText("Nombre"), "Maxi");
    await user.type(screen.getByLabelText("Correo electrónico"), "maxi@correo.cl");
    await user.type(screen.getByLabelText("Mensaje"), "Consulta de prueba");
    await user.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(
      await screen.findByText("No se pudo enviar el mensaje. Intenta nuevamente.")
    ).toBeInTheDocument();
  });
});