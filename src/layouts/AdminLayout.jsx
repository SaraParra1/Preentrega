
import { Outlet, Link } from "react-router-dom";

export const AdminLayout = () => {
  return (
    <>
      <header>
        <div className="div-logo">
          <Link to="/admin">
            Dulce Puntada | Administración
          </Link>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <p style={{ padding: "15px" }}>
          Dulce Puntada — Panel administrativo
        </p>
      </footer>
    </>
  );
};
