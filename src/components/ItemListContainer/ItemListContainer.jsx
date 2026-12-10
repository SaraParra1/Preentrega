
import { ItemList } from "../ItemList/ItemList";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";

export const ItemListContainer = () => {
    const [products, setProducts] = useState([]);
    const [errors, setErrors] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getProducts = async () => {
            try {
                const querySnapshot = await getDocs(
                    collection(db, "products")
                );

                const data = querySnapshot.docs.map(
                    (doc) => ({
                        ...doc.data(),
                        id: doc.id
                    })
                );

                setProducts(data);

            } catch (error) {
                setErrors(error.message);
            } finally {
                setLoading(false);
            }
        };

        getProducts();
    }, []);

    if (loading) return <p>Cargando...</p>;
    if (errors) return <p>{errors}</p>;

    return (
        <section>
            <h1>Productos</h1>
            <ItemList products={products} />
        </section>
    );
};
