
import {
  initializeApp,
  getApps,
  cert,
  applicationDefault
} from "firebase-admin/app";

import {
  getFirestore,
  FieldValue
} from "firebase-admin/firestore";

function getDatabase() {
  const appName = "dulce-puntada-orders";

  let app = getApps().find(
    (item) => item.name === appName
  );

  if (!app) {
    const credential = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
      ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))
      : applicationDefault();

    app = initializeApp({
      credential,
      projectId: "tienda-crochet-sara"
    }, appName);
  }

  return getFirestore(app);
}

export async function createOrder(req, res) {
  const reply = (status, data) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(data));
  };

  if (req.method !== "POST") {
    return reply(405, {
      error: "Método no permitido."
    });
  }

  let body;

  try {
    if (req.body !== undefined) {
      body = typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body;
    } else {
      let raw = "";

      for await (const chunk of req) {
        raw += chunk;

        if (raw.length > 20000) {
          return reply(413, {
            error: "Pedido demasiado grande."
          });
        }
      }

      body = JSON.parse(raw);
    }
  } catch {
    return reply(400, {
      error: "Datos del pedido incorrectos."
    });
  }

  const { buyer, items } = body || {};

  const validText = (value, max) =>
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= max;

  if (
    !validText(buyer?.name, 100) ||
    !validText(buyer?.email, 150) ||
    !validText(buyer?.phone, 40) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email)
  ) {
    return reply(400, {
      error: "Completá correctamente tus datos."
    });
  }

  if (!Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50) {
    return reply(400, {
      error: "Carrito inválido."
    });
  }

  const ids = new Set();

  for (const item of items) {
    if (
      typeof item?.id !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(item.id) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 100 ||
      ids.has(item.id)
    ) {
      return reply(400, {
        error: "Producto o cantidad inválida."
      });
    }

    ids.add(item.id);
  }

  try {
    const db = getDatabase();
    const products = [];
    let total = 0;

    for (const item of items) {
      const snapshot = await db
        .collection("products")
        .doc(item.id)
        .get();

      if (!snapshot.exists) {
        return reply(400, {
          error: "Un producto ya no está disponible."
        });
      }

      const product = snapshot.data();
      const price = Number(product.price);

      if (!Number.isFinite(price) ||
          price <= 0 ||
          price > 100000000) {
        return reply(400, {
          error: "Precio inválido."
        });
      }

      const subtotal = Math.round(
        price * item.quantity * 100
      ) / 100;

      products.push({
        id: item.id,
        name: product.name,
        image: product.image || "",
        price,
        quantity: item.quantity,
        subtotal
      });

      total += subtotal;
    }

    const order = await db
      .collection("orders")
      .add({
        buyer: {
          name: buyer.name.trim(),
          email: buyer.email.trim(),
          phone: buyer.phone.trim()
        },
        items: products,
        total: Math.round(total * 100) / 100,
        status: "pendiente",
        createdAt: FieldValue.serverTimestamp()
      });

    return reply(201, {
      orderId: order.id
    });

  } catch (error) {
    console.error("Error al crear orden:", error.code);

    return reply(500, {
      error: "No se pudo registrar el pedido."
    });
  }
}
