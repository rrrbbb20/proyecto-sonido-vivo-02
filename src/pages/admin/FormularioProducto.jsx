import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
import { validarProducto } from "../../utils/validacionesInventarioProducto";

const datosIniciales = {
  nombre: "",
  categoria: "",
  marca: "",
  modelo: "",
  descripcionBreve: "",
  precio: "",
  stock: "",
  imagen: "",
};

function obtenerDatosIniciales(productoEditando) {
  if (!productoEditando) {
    return { ...datosIniciales };
  }

  return {
    nombre: productoEditando.nombre || "",
    categoria: productoEditando.categoria || "",
    marca: productoEditando.marca || "",
    modelo: productoEditando.modelo || "",
    descripcionBreve: productoEditando.descripcionBreve || "",
    precio: productoEditando.precio ?? "",
    stock: productoEditando.stock ?? "",
    imagen: productoEditando.imagen || "",
  };
}

function FormularioProducto(props) {
  const claveFormulario = props.productoEditando
    ? `producto-${props.productoEditando.id}`
    : "producto-nuevo";

  return (
    <FormularioProductoControlado
      key={claveFormulario}
      {...props}
    />
  );
}

function FormularioProductoControlado({
  onGuardar,
  onActualizar,
  productoEditando,
  onCancelarEdicion,
  guardando = false,
}) {
  const [datos, setDatos] = useState(() =>
    obtenerDatosIniciales(productoEditando)
  );
  const [errores, setErrores] = useState({});

  function cambiarCampo(evento) {
    const { name, value } = evento.target;

    setDatos((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrores((prev) => ({
      ...prev,
      [name]: "",
    }));
  }

  async function enviarFormulario(evento) {
    evento.preventDefault();

    const nuevosErrores = validarProducto(datos);
    setErrores(nuevosErrores);

    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    const payload = {
      categoria: datos.categoria.trim(),
      nombre: datos.nombre.trim(),
      marca: datos.marca.trim(),
      modelo: datos.modelo.trim(),
      descripcionBreve: datos.descripcionBreve.trim(),
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      imagen: datos.imagen.trim(),
    };

    const exito = productoEditando
      ? await onActualizar(productoEditando.id, payload)
      : await onGuardar(payload);

    if (exito) {
      setDatos({ ...datosIniciales });
      setErrores({});
    }
  }

  return (
    <Form onSubmit={enviarFormulario} noValidate>
      <h2 className="h4 mb-3">
        {productoEditando ? "Editar producto" : "Registrar producto"}
      </h2>

      <Row className="g-3">
        <Col xs={12}>
          <Form.Group>
            <Form.Label htmlFor="nombre">Nombre del producto</Form.Label>
            <Form.Control
              id="nombre"
              type="text"
              name="nombre"
              value={datos.nombre}
              onChange={cambiarCampo}
              isInvalid={Boolean(errores.nombre)}
            />
            <Form.Control.Feedback type="invalid">
              {errores.nombre}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col xs={12} md={6}>
          <Form.Group>
            <Form.Label htmlFor="marca">Marca</Form.Label>
            <Form.Control
              id="marca"
              type="text"
              name="marca"
              placeholder="Ej: Fender, Pearl..."
              value={datos.marca}
              onChange={cambiarCampo}
              isInvalid={Boolean(errores.marca)}
            />
            <Form.Control.Feedback type="invalid">
              {errores.marca}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col xs={12} md={6}>
          <Form.Group>
            <Form.Label htmlFor="modelo">Modelo</Form.Label>
            <Form.Control
              id="modelo"
              type="text"
              name="modelo"
              placeholder="Ej: Stratocaster, AT2020..."
              value={datos.modelo}
              onChange={cambiarCampo}
              isInvalid={Boolean(errores.modelo)}
            />
            <Form.Control.Feedback type="invalid">
              {errores.modelo}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col xs={12} md={4}>
          <Form.Group>
            <Form.Label htmlFor="categoria">Categoría</Form.Label>
            <Form.Select
              id="categoria"
              name="categoria"
              value={datos.categoria}
              onChange={cambiarCampo}
              isInvalid={Boolean(errores.categoria)}
            >
              <option value="">Seleccionar...</option>
              <option value="Guitarras">Guitarras</option>
              <option value="Baterías">Baterías</option>
              <option value="Micrófonos">Micrófonos</option>
              <option value="Audio">Audio</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errores.categoria}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col xs={12} md={4}>
          <Form.Group>
            <Form.Label htmlFor="precio">Precio ($)</Form.Label>
            <Form.Control
              id="precio"
              type="number"
              name="precio"
              value={datos.precio}
              onChange={cambiarCampo}
              isInvalid={Boolean(errores.precio)}
            />
            <Form.Control.Feedback type="invalid">
              {errores.precio}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col xs={12} md={4}>
          <Form.Group>
            <Form.Label htmlFor="stock">Stock</Form.Label>
            <Form.Control
              id="stock"
              type="number"
              name="stock"
              value={datos.stock}
              onChange={cambiarCampo}
              isInvalid={Boolean(errores.stock)}
            />
            <Form.Control.Feedback type="invalid">
              {errores.stock}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>

        <Col xs={12}>
          <Form.Group>
            <Form.Label htmlFor="descripcionBreve">
              Descripción breve
            </Form.Label>
            <Form.Control
              id="descripcionBreve"
              as="textarea"
              rows={2}
              name="descripcionBreve"
              value={datos.descripcionBreve}
              onChange={cambiarCampo}
            />
          </Form.Group>
        </Col>

        <Col xs={12}>
          <Form.Group>
            <Form.Label htmlFor="imagen">URL de la imagen</Form.Label>
            <Form.Control
              id="imagen"
              type="text"
              name="imagen"
              placeholder="https://ejemplo.com/imagen.jpg"
              value={datos.imagen}
              onChange={cambiarCampo}
            />
          </Form.Group>
        </Col>
      </Row>

      <div className="d-flex gap-2 flex-wrap mt-4">
        <Button type="submit" variant="primary" disabled={guardando}>
          {guardando
            ? "Guardando..."
            : productoEditando
              ? "Guardar cambios"
              : "Registrar producto"}
        </Button>

        {productoEditando && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancelarEdicion}
            disabled={guardando}
          >
            Cancelar edición
          </Button>
        )}
      </div>
    </Form>
  );
}

export default FormularioProducto;