export function validarProducto(datos) {
  const nuevosErrores = {};

  if (!datos.nombre || datos.nombre.trim().length < 3) {
    nuevosErrores.nombre = "El nombre debe tener al menos 3 caracteres.";
  }

  if (!datos.categoria || !datos.categoria.trim()) {
    nuevosErrores.categoria = "Selecciona una categoría.";
  }

  if (!datos.marca || !datos.marca.trim()) {
    nuevosErrores.marca = "La marca es obligatoria.";
  }

  if (!datos.modelo || !datos.modelo.trim()) {
    nuevosErrores.modelo = "El modelo es obligatorio.";
  }

  const precio = Number(datos.precio);

  if (
    datos.precio === "" ||
    !Number.isFinite(precio) ||
    precio <= 0
  ) {
    nuevosErrores.precio = "El precio debe ser un número mayor que cero.";
  }

  const stock = Number(datos.stock);

  if (
    datos.stock === "" ||
    !Number.isFinite(stock) ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    nuevosErrores.stock =
      "El stock debe ser un número entero mayor o igual a cero.";
  }

  return nuevosErrores;
}