import { Container, Form, Button, Alert, Row, Col } from "react-bootstrap";
import { useState } from "react";
import { Link } from "react-router-dom";
import { listarProductos } from "../services/productoService";
import { crearPedido } from "../services/pedidoService";

function Confirmacion({ carrito, setCarrito, setProductos, sesion }) {
  const [pedidoConfirmado, setPedidoConfirmado] = useState(false);
  const [pedidoCreado, setPedidoCreado] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");

  const [datosEnvio, setDatosEnvio] = useState({
    nombre: sesion?.nombre
      ? `${sesion.nombre} ${sesion.apellido || ""}`.trim()
      : "",
    direccion: "",
    region: "",
    comuna: "",
  });

  const regionesChile = [
    "Región de Arica y Parinacota",
    "Región de Tarapacá",
    "Región de Antofagasta",
    "Región de Atacama",
    "Región de Coquimbo",
    "Región de Valparaíso",
    "Región Metropolitana de Santiago",
    "Región del Libertador Gral. Bernardo O'Higgins",
    "Región del Maule",
    "Región de Ñuble",
    "Región del Biobío",
    "Región de La Araucanía",
    "Región de Los Ríos",
    "Región de Los Lagos",
    "Región de Aysén del Gral. Carlos Ibáñez del Campo",
    "Región de Magallanes y de la Antártica Chilena",
  ];

  function manejarCambio(evento) {
    const { name, value } = evento.target;
    setDatosEnvio((datosActuales) => ({
      ...datosActuales,
      [name]: value,
    }));
  }

  async function manejarConfirmacion(evento) {
    evento.preventDefault();
    setErrorServidor("");

    if (!sesion?.token) {
      setErrorServidor("Debes iniciar sesión antes de confirmar tu compra.");
      return;
    }

    const clienteId = Number(sesion.clienteId);

    if (!Number.isInteger(clienteId) || clienteId <= 0) {
      setErrorServidor(
        "No se encontró tu perfil de cliente. Cierra sesión e inicia sesión nuevamente."
      );
      return;
    }

    if (!carrito || carrito.length === 0) {
      setErrorServidor("Tu carrito está vacío.");
      return;
    }

    const direccionEntrega = [
      datosEnvio.direccion.trim(),
      datosEnvio.comuna.trim(),
      datosEnvio.region.trim(),
    ].join(", ");

    const datosPedido = {
      clienteId,
      tipoEntrega: "DESPACHO",
      direccionEntrega,
      detalles: carrito.map((item) => ({
        productoId: Number(item.id),
        cantidad: Number(item.cantidad),
      })),
    };

    try {
      setProcesando(true);

      const pedido = await crearPedido(datosPedido, sesion.token);

      setPedidoCreado(pedido);
      setPedidoConfirmado(true);

      if (setCarrito) {
        setCarrito([]);
      }

      // El backend ya descontó el stock. Actualizamos el catálogo si responde.
      try {
        const inventarioActualizado = await listarProductos();

        if (setProductos && Array.isArray(inventarioActualizado)) {
          setProductos(inventarioActualizado);
        }
      } catch {
        // Un error al actualizar el catálogo no anula el pedido creado.
      }
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setProcesando(false);
    }
  }

  if (pedidoConfirmado) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="success">
          <h2>¡Pedido confirmado exitosamente!</h2>
          {pedidoCreado?.id && (
            <p>
              Número de pedido: <strong>{pedidoCreado.id}</strong>
            </p>
          )}
          <p className="mb-0">
            Tu pedido quedó registrado y recibirás el despacho en la dirección
            indicada.
          </p>
        </Alert>

        <Link to="/catalogo" className="btn btn-primary mt-3">
          Volver al catálogo
        </Link>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h1>Detalles de envío</h1>
      <p>Ingresa tus datos para finalizar la compra.</p>

      {!sesion?.token && (
        <Alert variant="warning">
          Para confirmar tu pedido debes{" "}
          <Link to="/login" className="alert-link">
            iniciar sesión
          </Link>{" "}
          o{" "}
          <Link to="/registro" className="alert-link">
            crear una cuenta
          </Link>
          .
        </Alert>
      )}

      {errorServidor && <Alert variant="danger">{errorServidor}</Alert>}

      <Form onSubmit={manejarConfirmacion}>
        <Form.Group className="mb-3">
          <Form.Label>Nombre completo</Form.Label>
          <Form.Control
            type="text"
            name="nombre"
            value={datosEnvio.nombre}
            placeholder="Ej: Juan Pérez"
            onChange={manejarCambio}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Dirección de entrega (calle y número)</Form.Label>
          <Form.Control
            type="text"
            name="direccion"
            value={datosEnvio.direccion}
            placeholder="Ej: Av. Siempreviva 742"
            onChange={manejarCambio}
            required
          />
        </Form.Group>

        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Región</Form.Label>
              <Form.Select
                name="region"
                value={datosEnvio.region}
                onChange={manejarCambio}
                required
              >
                <option value="">Selecciona tu región...</option>
                {regionesChile.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Comuna</Form.Label>
              <Form.Control
                type="text"
                name="comuna"
                value={datosEnvio.comuna}
                placeholder="Ej: La Florida"
                onChange={manejarCambio}
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <Button
          variant="success"
          type="submit"
          className="w-100 mt-3"
          disabled={
            procesando ||
            !sesion?.token ||
            !sesion?.clienteId ||
            !carrito?.length
          }
        >
          {procesando ? "Procesando pedido..." : "Confirmar pedido"}
        </Button>
      </Form>
    </Container>
  );
}

export default Confirmacion;