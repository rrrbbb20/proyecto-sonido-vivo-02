import { describe, expect, it } from "vitest";
import { validarProducto } from "./validacionesInventarioProducto";

const productoBase = {
  nombre: "Guitarra",
  categoria: "Guitarras",
  marca: "Yamaha",
  modelo: "C40",
  precio: "150000",
  stock: "10",
};

describe("Validaciones del Inventario de Productos", () => {
  it("rechaza precio cero, negativo o con texto", () => {
    const erroresCero = validarProducto({
      ...productoBase,
      precio: "0",
    });

    const erroresNegativo = validarProducto({
      ...productoBase,
      precio: "-100",
    });

    const erroresTexto = validarProducto({
      ...productoBase,
      precio: "mil pesos",
    });

    const mensajeEsperado = "El precio debe ser un número mayor que cero.";

    expect(erroresCero.precio).toBe(mensajeEsperado);
    expect(erroresNegativo.precio).toBe(mensajeEsperado);
    expect(erroresTexto.precio).toBe(mensajeEsperado);
  });

  it("rechaza stock con números decimales", () => {
    const errores = validarProducto({
      ...productoBase,
      stock: "2.5",
    });

    expect(errores.stock).toBe(
      "El stock debe ser un número entero mayor o igual a cero."
    );
  });

  it("acepta un producto con todos los datos requeridos", () => {
    const errores = validarProducto(productoBase);

    expect(errores).toEqual({});
  });
});