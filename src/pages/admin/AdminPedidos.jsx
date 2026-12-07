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
  buscarPedidoPorId,
  listarPedidos,
} from "../../services/pedidoService";

function AdminPedidos({ sesion }) {
  const [pedidos, setPedidos] = useState([]);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [cargandoDetalleId, setCargandoDetalleId] = useState(null);
  const [error, setError] = useState("");
  const [errorDetalle, setErrorDetalle] = useState("");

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
          Consulta los pedidos registrados y revisa sus productos.
        </p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando pedidos...</span>
          </Spinner>
          <p className="mt-2 mb-0">Cargando pedidos...</p>
        </div>
      ) : pedidos.length === 0 ? (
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
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((pedido) => (
              <tr key={pedido.id}>
                <td>{pedido.id}</td>
                <td>{formatoFecha(pedido.fechaPedido)}</td>
                <td>{pedido.clienteId}</td>
                <td>{pedido.tipoEntrega}</td>
                <td>
                  <Badge
                    bg={
                      pedido.estado === "EN_PREPARACION"
                        ? "warning"
                        : "primary"
                    }
                    text={
                      pedido.estado === "EN_PREPARACION"
                        ? "dark"
                        : undefined
                    }
                  >
                    {pedido.estado}
                  </Badge>
                </td>
                <td>{formatoMoneda(pedido.total)}</td>
                <td>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => mostrarDetalle(pedido.id)}
                    disabled={cargandoDetalleId === pedido.id}
                  >
                    {cargandoDetalleId === pedido.id ? (
                      <Spinner size="sm" animation="border" />
                    ) : pedidoSeleccionado?.id === pedido.id ? (
                      "Ocultar"
                    ) : (
                      "Ver detalle"
                    )}
                  </Button>
                </td>
              </tr>
            ))}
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