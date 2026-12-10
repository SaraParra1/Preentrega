import { useEffect, useRef, useState } from "react";
import { collection, onSnapshot, doc, addDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { uploadImage } from "../../services/uploadImage";

const blank = { name: "", description: "", price: "", image: "" };
const money = (price) => Number(price).toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);
  const formRef = useRef(null);

  useEffect(() => onSnapshot(collection(db, "products"), snapshot => {
    setProducts(snapshot.docs.map(item => ({ ...item.data(), id: item.id })));
    setLoading(false);
  }, err => { setError(err.message); setLoading(false); }), []);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const begin = (product = blank) => {
    setEditing({ ...product }); setFile(null); setError(""); setNotice("");
    if (fileInput.current) fileInput.current.value = "";
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const cancel = () => { setEditing(null); setFile(null); };
  const change = (e) => setEditing(old => ({ ...old, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const price = Number(editing.price);
      if (!editing.name.trim() || !editing.description.trim() || !Number.isFinite(price) || price <= 0) throw new Error("Completá nombre, descripción y un precio válido.");
      if (!editing.id && !file) throw new Error("Seleccioná una fotografía.");
      const image = file ? await uploadImage(file) : editing.image;
      const data = { name: editing.name.trim(), description: editing.description.trim(), price, image };
      if (editing.id) await updateDoc(doc(db, "products", editing.id), data);
      else await addDoc(collection(db, "products"), data);
      setNotice(editing.id ? "Producto actualizado." : "Producto creado correctamente.");
      cancel();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const remove = async (product) => {
    if (saving || !window.confirm(`¿Eliminar ${product.name} del catálogo?`)) return;
    setSaving(true); setError(""); setNotice("");
    try {
      await deleteDoc(doc(db, "products", product.id));
      if (editing?.id === product.id) cancel();
      setNotice("Producto eliminado del catálogo.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <p>Cargando productos...</p>;
  return (
    <section className="admin-products">
      <h1>Gestión de productos</h1>
      <p>Productos registrados: {products.length}</p>
      <button className="btn-carrito" type="button" disabled={saving} onClick={() => begin()}>+ Agregar producto</button>
      {notice && <p role="status" style={{ marginTop: "1rem" }}>{notice}</p>}
      {error && <p role="alert" style={{ color: "#a12727", marginTop: "1rem" }}>{error}</p>}
      {editing && (
        <form ref={formRef} className="login-form" onSubmit={save}>
          <h2>{editing.id ? "Editar producto" : "Nuevo producto"}</h2>
          <label htmlFor="product-name">Nombre</label>
          <input id="product-name" name="name" value={editing.name} onChange={change} required disabled={saving} maxLength={100} />
          <label htmlFor="product-description">Descripción</label>
          <input id="product-description" name="description" value={editing.description} onChange={change} required disabled={saving} maxLength={1000} />
          <label htmlFor="product-price">Precio (ARS)</label>
          <input id="product-price" name="price" type="number" min="1" step="1" value={editing.price} onChange={change} required disabled={saving} />
          <label htmlFor="product-image">Fotografía {editing.id ? "(opcional para cambiarla)" : ""}</label>
          <input ref={fileInput} id="product-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} disabled={saving} required={!editing.id} />
          <small>JPG, PNG o WEBP. Máximo 5 MB.</small>
          {(preview || editing.image) && <img src={preview || editing.image} alt="Vista previa" style={{ width: "100%", maxHeight: "18rem", objectFit: "contain" }} />}
          {error && <p role="alert" className="login-error">{error}</p>}
          <button className="btn-carrito" type="submit" disabled={saving}>{saving ? "Guardando..." : "Guardar producto"}</button>
          <button className="btn-vaciar" type="button" onClick={cancel} disabled={saving}>Cancelar</button>
        </form>
      )}
      <div className="admin-product-grid">
        {products.map(product => (
          <article className="admin-card" key={product.id}>
            <img src={product.image} alt={product.name} />
            <h2>{product.name}</h2><p>{product.description}</p><strong>{money(product.price)}</strong>
            <button className="btn-carrito" type="button" disabled={saving} onClick={() => begin(product)}>Editar producto</button>
            <button className="btn-vaciar" type="button" disabled={saving} onClick={() => remove(product)}>Eliminar producto</button>
          </article>
        ))}
      </div>
    </section>
  );
};
