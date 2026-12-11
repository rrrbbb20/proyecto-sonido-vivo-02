import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Container,
  Spinner,
  Table,
} from "react-bootstrap";
import {
  actualizarEstadoPedido,
  buscarPedidoPorId,
  listarPedidos,
} from "../../services/pedidoService";

function obtenerSiguienteEstado(estado) {
  if (estado === "EN_PREPARACION") {
    return "EN_CAMINO";
  }

  if (estado === "EN_CAMINO") {
    return "ENTREGADO";
  }

  return null;
}

function obtenerTextoAccion(estado) {
  if (estado === "EN_PREPARACION") {
    return "Marcar en camino";
  }

  if (estado === "EN_CAMINO") {
    return "Marcar entregado";
  }

  return "";
}

function obtenerColorEstado(estado) {
  if (estado === "EN_PREPARACION") {
    return "warning";
  }

  if (estado === "EN_CAMINO") {
    return "info";
  }

  if (estado === "ENTREGADO") {
    return "success";
  }

  return "secondary";
}

function AdminPedidos({ sesion }) {
  const [pedidos, setPedidos] = useState([]);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [cargandoDetalleId, setCargandoDetalleId] = useState(null);
  const [actualizandoEstadoId, setActualizandoEstadoId] = useState(null);
  const [error, setError] = useState("");
  const [errorDetalle, setErrorDetalle] = useState("");
  const [errorEstado, setErrorEstado] = useState("");
  const [mensajeEstado, setMensajeEstado] = useState("");

  useEffect(() => {
    let componenteActivo = true;

    async function cargarPedidos() {
      try {
        setCargando(true);
        setError("");

        const respuesta = await listarPedidos(sesion?.token);

        if (componenteActivo) {
          setPedidos(Array.isArray(respuesta) ? respuesta : []);
        }
      } catch (errorCarga) {
        if (componenteActivo) {
          setError(errorCarga.message);
        }
      } finally {
        if (componenteActivo) {
          setCargando(false);
        }
      }
    }

    cargarPedidos();

    return () => {
      componenteActivo = false;
    };
  }, [sesion?.token]);

  async function mostrarDetalle(pedidoId) {
    if (pedidoSeleccionado?.id === pedidoId) {
      setPedidoSeleccionado(null);
      setErrorDetalle("");
      return;
    }

    try {
      setCargandoDetalleId(pedidoId);
      setErrorDetalle("");

      const detalle = await buscarPedidoPorId(pedidoId, sesion?.token);
      setPedidoSeleccionado(detalle);
    } catch (errorCarga) {
      setErrorDetalle(errorCarga.message);
    } finally {
      setCargandoDetalleId(null);
    }
  }

  async function cambiarEstado(pedido) {
    const nuevoEstado = obtenerSiguienteEstado(pedido.estado);

    if (!nuevoEstado) {
      return;
    }

    try {
      setActualizandoEstadoId(pedido.id);
      setErrorEstado("");
      setMensajeEstado("");

      const pedidoActualizado = await actualizarEstadoPedido(
        pedido.id,
        nuevoEstado,
        sesion?.token
      );

      setPedidos((anteriores) =>
        anteriores.map((elemento) =>
          elemento.id === pedidoActualizado.id
            ? { ...elemento, estado: pedidoActualizado.estado }
            : elemento
        )
      );

      setPedidoSeleccionado((seleccionado) =>
        seleccionado?.id === pedidoActualizado.id
          ? pedidoActualizado
          : seleccionado
      );

      setMensajeEstado(
        `El pedido N.º ${pedidoActualizado.id} se actualizó a ${pedidoActualizado.estado}.`
      );
    } catch (errorActualizacion) {
      setErrorEstado(errorActualizacion.message);
    } finally {
      setActualizandoEstadoId(null);
    }
  }

  function formatoMoneda(valor) {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }).format(Number(valor) || 0);
  }

  function formatoFecha(fecha) {
    if (!fecha) {
      return "Sin fecha";
    }

    return new Date(fecha).toLocaleString("es-CL");
  }

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h1 className="h2 fw-bold">Gestión de pedidos</h1>
        <p className="text-muted mb-0">
          Consulta los pedidos, revisa sus productos y actualiza su estado.
        </p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {errorEstado && <Alert variant="danger">{errorEstado}</Alert>}
      {mensajeEstado && <Alert variant="success">{mensajeEstado}</Alert>}

      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando pedidos...</span>
          </Spinner>
          <p className="mt-2 mb-0">Cargando pedidos...</p>
        </div>
      ) : error ? null : pedidos.length === 0 ? (
        <Alert variant="info">Todavía no hay pedidos registrados.</Alert>
      ) : (
        <Table responsive bordered hover className="align-middle">
          <thead className="table-light">
            <tr>
              <th>N.º</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Entrega</th>
              <th>Estado</th>
              <th>Total</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {pedidos.map((pedido) => {
              const siguienteEstado = obtenerSiguienteEstado(pedido.estado);
              const esDespacho = pedido.tipoEntrega === "DESPACHO";

              return (
                <tr key={pedido.id}>
                  <td>{pedido.id}</td>
                  <td>{formatoFecha(pedido.fechaPedido)}</td>
                  <td>{pedido.clienteId}</td>
                  <td>{pedido.tipoEntrega}</td>
                  <td>
                    <Badge
                      bg={obtenerColorEstado(pedido.estado)}
                      text={
                        pedido.estado === "EN_PREPARACION"
                          || pedido.estado === "EN_CAMINO"
                          ? "dark"
                          : undefined
                      }
                    >
                      {pedido.estado}
                    </Badge>
                  </td>
                  <td>{formatoMoneda(pedido.total)}</td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      {esDespacho && siguienteEstado && (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => cambiarEstado(pedido)}
                          disabled={actualizandoEstadoId === pedido.id}
                        >
                          {actualizandoEstadoId === pedido.id ? (
                            <>
                              <Spinner
                                size="sm"
                                animation="border"
                                className="me-2"
                              />
                              Actualizando...
                            </>
                          ) : (
                            obtenerTextoAccion(pedido.estado)
                          )}
                        </Button>
                      )}

                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => mostrarDetalle(pedido.id)}
                        disabled={cargandoDetalleId === pedido.id}
                      >
                        {cargandoDetalleId === pedido.id ? (
                          <Spinner size="sm" animation="border" />
                        ) : pedidoSeleccionado?.id === pedido.id ? (
                          "Ocultar detalle"
                        ) : (
                          "Ver detalle"
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}

      {errorDetalle && <Alert variant="danger">{errorDetalle}</Alert>}

      {pedidoSeleccionado && (
        <Card className="mt-4 shadow-sm">
          <Card.Body>
            <Card.Title>
              Detalle del pedido N.º {pedidoSeleccionado.id}
            </Card.Title>

            <p className="mb-1">
              <strong>Estado:</strong>{" "}
              <Badge bg={obtenerColorEstado(pedidoSeleccionado.estado)}>
                {pedidoSeleccionado.estado}
              </Badge>
            </p>

            <p className="mb-1">
              <strong>Dirección de entrega:</strong>{" "}
              {pedidoSeleccionado.direccionEntrega || "No informada"}
            </p>

            <p className="mb-3">
              <strong>Total:</strong>{" "}
              {formatoMoneda(pedidoSeleccionado.total)}
            </p>

            <Table responsive size="sm" bordered>
              <thead className="table-light">
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio unitario</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {(pedidoSeleccionado.detalles || []).map((detalle) => (
                  <tr key={detalle.id}>
                    <td>Producto #{detalle.productoId}</td>
                    <td>{detalle.cantidad}</td>
                    <td>{formatoMoneda(detalle.precioUnitario)}</td>
                    <td>{formatoMoneda(detalle.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}

export default AdminPedidos;