import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navegacion from "./components/Navegacion";
import RutaProtegida from "./components/RutaProtegida";
import Inicio from "./pages/Inicio";
import Registro from "./pages/Registro";
import Catalogo from "./pages/Catalogo";
import Carrito from "./pages/Carrito";
import Confirmacion from "./pages/Confirmacion";
import Contacto from "./pages/Contacto";
import Ubicacion from "./pages/Ubicacion";
import Login from "./pages/Login";
import MisPedidos from "./pages/MisPedidos";
import LoginAdmin from "./pages/admin/LoginAdmin";
import PanelAdmin from "./pages/admin/PanelAdmin";
import Admin from "./pages/admin/Admin";
import AdminProductos from "./pages/admin/AdminProductos";
import AdminPedidos from "./pages/admin/AdminPedidos";
import DetalleProducto from "./pages/DetalleProducto";
import { listarProductos } from "./services/productoService";

function obtenerTituloPagina(pathname) {
  const titulos = {
    "/": "Inicio",
    "/registro": "Registro",
    "/catalogo": "Catálogo",
    "/carrito": "Carrito",
    "/login": "Iniciar sesión",
    "/mis-pedidos": "Mis pedidos",
    "/admin/login": "Acceso de administración",
    "/admin/panel": "Panel de administración",
    "/admin/productos": "Administración de productos",
    "/admin/pedidos": "Administración de pedidos",
    "/admin/trabajadores": "Administración de trabajadores",
    "/confirmacion": "Confirmación del pedido",
    "/contacto": "Contacto",
    "/ubicacion": "Ubicación",
  };

  if (pathname.startsWith("/producto/")) {
    return "Detalle del producto";
  }

  return titulos[pathname] || "Página no encontrada";
}

function App() {
  const { pathname } = useLocation();

  const [carrito, setCarrito] = useState(() => {
    try {
      const carritoGuardado = localStorage.getItem("carritoSonidoVivo");
      const carritoParseado = carritoGuardado
        ? JSON.parse(carritoGuardado)
        : [];

      return Array.isArray(carritoParseado) ? carritoParseado : [];
    } catch {
      return [];
    }
  });

  const [sesion, setSesion] = useState(() => {
    try {
      const guardada = sessionStorage.getItem("sesionSonidoVivo");
      return guardada ? JSON.parse(guardada) : null;
    } catch {
      return null;
    }
  });

  const [productos, setProductos] = useState([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [errorProductos, setErrorProductos] = useState("");

  useEffect(() => {
    document.title = `Sonido Vivo | ${obtenerTituloPagina(pathname)}`;
  }, [pathname]);

  useEffect(() => {
    async function cargarCatalogo() {
      try {
        setErrorProductos("");
        const data = await listarProductos();
        setProductos(Array.isArray(data) ? data : []);
      } catch (error) {
        setErrorProductos(error.message);
      } finally {
        setCargandoProductos(false);
      }
    }

    cargarCatalogo();
  }, []);

  // Conserva el carrito mientras carga el catálogo o si falla la conexión.
  // Cuando los productos están disponibles, actualiza los datos y limita el stock.
  const carritoSincronizado =
    cargandoProductos || errorProductos
      ? carrito
      : carrito
          .map((productoCarrito) => {
            const productoInventario = productos.find(
              (producto) => producto.id === productoCarrito.id
            );

            if (!productoInventario || productoInventario.stock <= 0) {
              return null;
            }

            const cantidadActualizada =
              productoCarrito.cantidad > productoInventario.stock
                ? productoInventario.stock
                : productoCarrito.cantidad;

            return {
              ...productoCarrito,
              ...productoInventario,
              cantidad: cantidadActualizada,
            };
          })
          .filter((producto) => producto !== null);

  useEffect(() => {
    localStorage.setItem(
      "carritoSonidoVivo",
      JSON.stringify(carritoSincronizado)
    );
  }, [carritoSincronizado]);

  const cantidadCarrito = carritoSincronizado.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  return (
    <>
      <Navegacion
        cantidadCarrito={cantidadCarrito}
        sesion={sesion}
        setSesion={setSesion}
      />

      <main className="container py-4 mb-5">
        {errorProductos && (
          <div className="alert alert-warning" role="alert">
            No se pudo conectar con el catálogo: {errorProductos}
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <Inicio
                productos={productos}
                carrito={carritoSincronizado}
                setCarrito={setCarrito}
              />
            }
          />

          <Route
            path="/registro"
            element={<Registro sesion={sesion} setSesion={setSesion} />}
          />

          <Route
            path="/catalogo"
            element={
              <Catalogo
                productos={productos}
                carrito={carritoSincronizado}
                setCarrito={setCarrito}
              />
            }
          />

          <Route
            path="/carrito"
            element={
              <Carrito
                carrito={carritoSincronizado}
                setCarrito={setCarrito}
              />
            }
          />

          <Route
            path="/login"
            element={<Login sesion={sesion} setSesion={setSesion} />}
          />

          <Route
            path="/mis-pedidos"
            element={
              <RutaProtegida sesion={sesion} rolesPermitidos={["CLIENTE"]}>
                <MisPedidos sesion={sesion} />
              </RutaProtegida>
            }
          />

          <Route
            path="/admin/login"
            element={<LoginAdmin sesion={sesion} setSesion={setSesion} />}
          />

          <Route
            path="/admin/panel"
            element={
              <RutaProtegida
                sesion={sesion}
                rolesPermitidos={["VENDEDOR", "ADMINISTRADOR"]}
              >
                <PanelAdmin sesion={sesion} setSesion={setSesion} />
              </RutaProtegida>
            }
          />

          <Route
            path="/admin/productos"
            element={
              <RutaProtegida
                sesion={sesion}
                rolesPermitidos={["VENDEDOR", "ADMINISTRADOR"]}
              >
                <AdminProductos
                  productos={productos}
                  setProductos={setProductos}
                  sesion={sesion}
                />
              </RutaProtegida>
            }
          />

          <Route
            path="/admin/pedidos"
            element={
              <RutaProtegida
                sesion={sesion}
                rolesPermitidos={["VENDEDOR", "ADMINISTRADOR"]}
              >
                <AdminPedidos sesion={sesion} />
              </RutaProtegida>
            }
          />

          <Route
            path="/admin/trabajadores"
            element={
              <RutaProtegida
                sesion={sesion}
                rolesPermitidos={["ADMINISTRADOR"]}
              >
                <Admin sesion={sesion} />
              </RutaProtegida>
            }
          />

          <Route
            path="/admin"
            element={<Navigate to="/admin/panel" replace />}
          />

          <Route
            path="/confirmacion"
            element={
              <Confirmacion
                carrito={carritoSincronizado}
                setCarrito={setCarrito}
                setProductos={setProductos}
                sesion={sesion}
              />
            }
          />

          <Route path="/contacto" element={<Contacto />} />
          <Route path="/ubicacion" element={<Ubicacion />} />

          <Route
            path="/producto/:id"
            element={
              <DetalleProducto
                productos={productos}
                carrito={carritoSincronizado}
                setCarrito={setCarrito}
                cargando={cargandoProductos}
              />
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;