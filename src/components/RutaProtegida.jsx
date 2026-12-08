import { Navigate } from "react-router-dom";

function RutaProtegida({ sesion, rolesPermitidos, children }) {
  if (!sesion?.token) {
    const rutaLogin = rolesPermitidos?.includes("CLIENTE")
      ? "/login"
      : "/admin/login";

    return <Navigate to={rutaLogin} replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(sesion.rol)) {
    let rutaDestino = "/";

    if (sesion.rol === "VENDEDOR" || sesion.rol === "ADMINISTRADOR") {
      rutaDestino = "/admin/panel";
    } else if (sesion.rol === "CLIENTE") {
      rutaDestino = "/catalogo";
    }

    return <Navigate to={rutaDestino} replace />;
  }

  return children;
}

export default RutaProtegida;