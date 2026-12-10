
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";

export const Checkout = () => {
  const { cart, totalPrice, clearCart } = useCart();

  const [buyer, setBuyer] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState(null);

  const formatPrice = (price) =>
    price.toLocaleString("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0
    });

  const handleChange = (e) => {
    setBuyer({
      ...buyer,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!cart.length || loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          buyer,
          items: cart.map((item) => ({
            id: item.id,
            quantity: item.quantity
          }))
        })
      });

      const data = await response.json();

      if (!response.ok || !data.orderId) {
        throw new Error(
          data.error || "No se pudo generar el pedido."
        );
      }

      setOrderId(data.orderId);
      clearCart();

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (orderId) {
    return (
      <section className="checkout-container">
        <div className="carrito-vacio">
          <h1>¡Gracias por tu compra!</h1>

          <p>Tu pedido fue registrado correctamente.</p>

          <h2>Número de orden</h2>
          <strong>{orderId}</strong>

          <Link to="/" className="btn-carrito">
            Volver a la tienda
          </Link>
        </div>
      </section>
    );
  }

  if (!cart.length) {
    return (
      <section className="checkout-container">
        <h1>Tu carrito está vacío</h1>

        <Link to="/" className="btn-carrito">
          Ver productos
        </Link>
      </section>
    );
  }

  return (
    <section className="checkout-container">
      <h1>Finalizar compra</h1>

      <div className="checkout-layout">

        <form
          className="login-form"
          onSubmit={handleSubmit}
        >
          <h2>Datos del comprador</h2>

          <label>Nombre y apellido</label>

          <input
            name="name"
            value={buyer.name}
            onChange={handleChange}
            placeholder="Nombre completo"
            required
          />

          <label>Correo electrónico</label>

          <input
            type="email"
            name="email"
            value={buyer.email}
            onChange={handleChange}
            placeholder="correo@ejemplo.com"
            required
          />

          <label>Teléfono</label>

          <input
            type="tel"
            name="phone"
            value={buyer.phone}
            onChange={handleChange}
            placeholder="Número de contacto"
            required
          />

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="btn-carrito"
            disabled={loading}
          >
            {loading
              ? "Procesando pedido..."
              : "Confirmar pedido"}
          </button>

          <Link to="/cart">
            Volver al carrito
          </Link>
        </form>

        <aside className="resumen-carrito">
          <h2>Resumen del pedido</h2>

          {cart.map((item) => (
            <div
              className="checkout-item"
              key={item.id}
            >
              <span>
                {item.name} x {item.quantity}
              </span>

              <strong>
                {formatPrice(
                  item.price * item.quantity
                )}
              </strong>
            </div>
          ))}

          <div className="resumen-total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
        </aside>

      </div>
    </section>
  );
};
