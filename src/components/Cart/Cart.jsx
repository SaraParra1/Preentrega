
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";

export const Cart = () => {
  const {
    cart,
    removeFromCart,
    clearCart,
    updateQuantity,
    totalPrice,
    totalQuantity
  } = useCart();

  const formatPrice = (price) =>
    price.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0
    });

  if (cart.length === 0) {
    return (
      <section className="carrito-container">
        <h1>Carrito de compras</h1>

        <div className="carrito-vacio">
          <span className="carrito-icono">🛒</span>

          <h2>Tu carrito está vacío</h2>

          <p>Encontrá tu muñeco favorito.</p>

          <Link to="/" className="btn-carrito">
            Ver productos
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="carrito-container">
      <h1>Carrito de compras</h1>

      <div className="carrito-layout">

        <div className="carrito-productos">
          {cart.map((item) => (
            <article
              className="producto-carrito"
              key={item.id}
            >
              <img src={item.image} alt={item.name} />

              <div className="info-producto">
                <h2>{item.name}</h2>

                <p>{formatPrice(item.price)}</p>

                <div className="cantidad-carrito">
                  <button
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      updateQuantity(
                        item.id,
                        item.quantity - 1
                      )
                    }
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() =>
                      updateQuantity(
                        item.id,
                        item.quantity + 1
                      )
                    }
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="subtotal-producto">
                <strong>
                  {formatPrice(
                    item.price * item.quantity
                  )}
                </strong>

                <button
                  className="btn-eliminar"
                  onClick={() =>
                    removeFromCart(item.id)
                  }
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="resumen-carrito">
          <h2>Resumen de compra</h2>

          <div className="resumen-fila">
            <span>Productos</span>
            <span>{totalQuantity}</span>
          </div>

          <div className="resumen-total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>

          <Link to="/checkout" className="btn-carrito">
            Finalizar compra
          </Link>

          <Link
            to="/"
            className="btn-vaciar"
            style={{
              display: "block",
              textAlign: "center"
            }}
          >
            Seguir comprando
          </Link>

          <button
            className="btn-vaciar"
            onClick={clearCart}
          >
            Vaciar carrito
          </button>
        </aside>

      </div>
    </section>
  );
};
