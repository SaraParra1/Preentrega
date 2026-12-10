
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { useCart } from "../../context/CartContext";

export const ItemDetailContainer = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const getProduct = async () => {
      setLoading(true);
      setError(null);
      setProduct(null);
      setQuantity(1);
      setAdded(false);

      try {
        const productRef = doc(db, "products", id);
        const snapshot = await getDoc(productRef);

        if (snapshot.exists()) {
          setProduct({
            ...snapshot.data(),
            id: snapshot.id
          });
        } else {
          setError("Producto no encontrado");
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    getProduct();
  }, [id]);

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
  };

  if (loading) return <p>Cargando...</p>;
  if (error) return <p>{error}</p>;
  if (!product) return <p>Producto no encontrado</p>;

  return (
    <article className="card">
      <img src={product.image} alt={product.name} />

      <h2>{product.name}</h2>
      <p>{product.description}</p>

      <p>
        {product.price.toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
          maximumFractionDigits: 0
        })}
      </p>

      <div style={{ margin: "15px 0" }}>
        <button
          disabled={quantity <= 1}
          onClick={() => setQuantity(quantity - 1)}
        >
          -
        </button>

        <span style={{ margin: "0 15px" }}>
          {quantity}
        </span>

        <button
          onClick={() => setQuantity(quantity + 1)}
        >
          +
        </button>
      </div>

      <button
        onClick={handleAdd}
        style={{
          backgroundColor: "#ad609c",
          color: "white",
          border: "none",
          borderRadius: "8px",
          padding: "12px 20px",
          cursor: "pointer"
        }}
      >
        Agregar al carrito
      </button>

      {added && (
        <div style={{ marginTop: "15px" }}>
          <p>¡Producto agregado correctamente!</p>
          <Link to="/cart">Ir al carrito</Link>
        </div>
      )}

      <p style={{ marginTop: "15px" }}>
        <Link to="/">Seguir comprando</Link>
      </p>
    </article>
  );
};
