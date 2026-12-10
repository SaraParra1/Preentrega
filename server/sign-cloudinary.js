import { createHash, randomUUID } from "node:crypto";

const PROJECT = "tienda-crochet-sara";
const ADMIN_UID = "VG8ybmueTgXbXCEg2Z2OC4d7Sdb2";
const FIREBASE_KEY = "AIzaSyCJTw1uqybNsYDa93aAw53Bo5wBNcQ3j98";

export async function signCloudinary(req, res, env = process.env) {
  const reply = (status, data) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(data));
  };
  if (req.method !== "POST") return reply(405, { error: "Método no permitido." });
  const token = /^Bearer ([^ ]+)$/.exec(req.headers.authorization || "")?.[1];
  if (!token) return reply(401, { error: "Iniciá sesión nuevamente." });
  try {
    const auth = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_KEY)}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }), signal: AbortSignal.timeout(10000)
    });
    if (!auth.ok) return reply(auth.status >= 500 ? 503 : 401, { error: "No se pudo validar la sesión de Firebase." });
    const { users } = await auth.json();
    // Firebase validates the token before we use its claims.
    const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    if (claims.aud !== PROJECT || claims.iss !== `https://securetoken.google.com/${PROJECT}` || claims.sub !== ADMIN_UID || users?.[0]?.localId !== ADMIN_UID || users[0].disabled) {
      return reply(403, { error: "Acceso reservado a la administradora." });
    }
    const cloudName = env.CLOUDINARY_CLOUD_NAME;
    const apiKey = env.CLOUDINARY_API_KEY;
    const secret = env.CLOUDINARY_API_SECRET;
    const preset = env.CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !apiKey || !secret || secret === "TU_SECRETO_DE_API" || !preset) {
      return reply(503, { error: "Falta completar las credenciales de Cloudinary en el servidor." });
    }
    const params = {
      allowed_formats: "jpg,jpeg,png,webp",
      overwrite: "false",
      public_id: randomUUID(),
      timestamp: Math.floor(Date.now() / 1000),
      upload_preset: preset
    };
    const payload = Object.keys(params).sort().map(key => `${key}=${params[key]}`).join("&");
    const signature = createHash("sha256").update(payload + secret).digest("hex");
    return reply(200, { cloudName, apiKey, signature, params });
  } catch {
    return reply(500, { error: "No se pudo preparar la carga de imagen." });
  }
}
