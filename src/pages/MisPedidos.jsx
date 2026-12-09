import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Container,
  Row,
  Spinner,
  Table,
} from "react-bootstrap";
import { listarMisPedidos } from "../services/pedidoService";

const ESTADOS = ["EN_PREPARACION", "EN_CAMINO", "ENTREGADO"];

const ETIQUETAS_ESTADO = {
  EN_PREPARACION: "En preparación",
  EN_CAMINO: "En camino",
  ENTREGADO: "Entregado",
};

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

  const fechaConvertida = new Date(fecha);

  if (Number.isNaN(fechaConvertida.getTime())) {
    return "Fecha no disponible";
  }

  return fechaConvertida.toLocaleString("es-CL");
}

async function obtenerPedidos(token) {
  const respuesta = await listarMisPedidos(token);
  return Array.isArray(respuesta) ? respuesta : [];
}

function MisPedidos({ sesion }) {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let componenteActivo = true;

    async function cargarPedidos() {
      try {
        const respuesta = await obtenerPedidos(sesion?.token);

        if (componenteActivo) {
          setPedidos(respuesta);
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

  async function actualizarPedidos() {
    try {
      setActualizando(true);
      setError("");

      const respuesta = await obtenerPedidos(sesion?.token);
      setPedidos(respuesta);
    } catch (errorCarga) {
      setError(errorCarga.message);
    } finally {
      setActualizando(false);
    }
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">Mis pedidos</h1>
          <p className="text-muted mb-0">
            Revisa tus compras y consulta el avance de cada despacho.
          </p>
        </div>

        <Button
          variant="outline-primary"
          onClick={actualizarPedidos}
          disabled={cargando || actualizando}
        >
          {actualizando ? (
            <>
              <Spinner size="sm" animation="border" className="me-2" />
              Actualizando...
            </>
          ) : (
            "Actualizar pedidos"
          )}
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando tus pedidos...</span>
          </Spinner>
          <p className="mt-2 mb-0">Cargando tus pedidos...</p>
        </div>
      ) : pedidos.length === 0 ? (
        <Alert variant="info">Todavía no tienes pedidos registrados.</Alert>
      ) : (
        <Row className="g-4">
          {pedidos.map((pedido) => {
            const indiceEstado = ESTADOS.indexOf(pedido.estado);

            return (
              <Col xs={12} key={pedido.id}>
                <Card className="shadow-sm">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                      <div>
                        <h2 className="h5 fw-bold mb-1">
                          Pedido N.º {pedido.id}
                        </h2>
                        <p className="text-muted mb-0">
                          Realizado el {formatoFecha(pedido.fechaPedido)}
                        </p>
                      </div>

                      <Badge
                        bg={obtenerColorEstado(pedido.estado)}
                        text={
                          pedido.estado === "EN_PREPARACION" ||
                          pedido.estado === "EN_CAMINO"
                            ? "dark"
                            : undefined
                        }
                        className="fs-6"
                      >
                        {ETIQUETAS_ESTADO[pedido.estado] || pedido.estado}
                      </Badge>
                    </div>

                    <div
                      className="d-flex flex-wrap gap-2 mt-3"
                      aria-label={`Avance del pedido ${pedido.id}`}
                    >
                      {ESTADOS.map((estado, indice) => {
                        const completado =
                          indiceEstado >= 0 && indice <= indiceEstado;

                        return (
                          <Badge
                            key={estado}
                            bg={completado ? "success" : "light"}
                            text={completado ? undefined : "dark"}
                          >
                            {ETIQUETAS_ESTADO[estado]}
                          </Badge>
                        );
                      })}
                    </div>

                    <Row className="mt-4 mb-3">
                      <Col sm={6} className="mb-2">
                        <strong>Tipo de entrega:</strong> {pedido.tipoEntrega}
                      </Col>
                      <Col sm={6} className="mb-2">
                        <strong>Total:</strong> {formatoMoneda(pedido.total)}
                      </Col>
                      <Col xs={12}>
                        <strong>Dirección:</strong>{" "}
                        {pedido.direccionEntrega || "No informada"}
                      </Col>
                    </Row>

                    <h3 className="h6 fw-bold">Productos</h3>

                    <Table responsive bordered size="sm" className="mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Producto</th>
                          <th>Cantidad</th>
                          <th>Precio unitario</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(pedido.detalles || []).map((detalle) => (
                          <tr key={detalle.id}>
                            <td>Producto #{detalle.productoId}</td>
                            <td>{detalle.cantidad}</td>
                            <td>{formatoMoneda(detalle.precioUnitario)}</td>
                            <td>
                              {formatoMoneda(
                                detalle.subtotal ??
                                  detalle.precioUnitario * detalle.cantidad
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </Container>
  );
}

export default MisPedidos;