
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import "./Nav.css";

export const Nav = () => {
  const { totalQuantity } = useCart();

  return (
    <nav className="header-nav">
      <ul>
        <li>
          <Link to="/">Inicio</Link>
        </li>

        <li>
          <Link to="/cart" className="nav-cart">
            Carrito 🛒

            {totalQuantity > 0 && (
              <span className="cart-count">
                {totalQuantity}
              </span>
            )}
          </Link>
        </li>
      </ul>
    </nav>
  );
};
