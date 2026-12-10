
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { AdminProducts } from "../AdminProducts/AdminProducts";

export const Admin = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showProducts, setShowProducts] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      alert("No se pudo cerrar la sesión.");
    }
  };

  return (
    <section className="admin-container">

      <div className="admin-header">
        <div>
          <h1>Panel de administración</h1>
          <p>Bienvenida, Sara</p>
          <p>{user?.email}</p>
        </div>

        <button
          className="btn-carrito"
          onClick={handleLogout}
        >
          Cerrar sesión
        </button>
      </div>

      <div className="admin-grid">

        <article className="admin-card">
          <h2>Productos</h2>
          <p>Administrá tu catálogo de crochet.</p>

          <button
            className="btn-carrito"
            onClick={() => setShowProducts(!showProducts)}
          >
            {showProducts
              ? "Ocultar productos"
              : "Gestionar productos"}
          </button>
        </article>

        <article className="admin-card">
          <h2>Órdenes</h2>
          <p>Consultá los pedidos de tus clientes.</p>
          <p>Próximamente: gestión de pedidos.</p>
        </article>

        <article className="admin-card">
          <h2>Mi tienda</h2>
          <p>Visualizá Dulce Puntada.</p>

          <Link to="/" className="btn-carrito">
            Ver tienda
          </Link>
        </article>

      </div>

      {showProducts && <AdminProducts />}

    </section>
  );
};
