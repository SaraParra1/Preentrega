import { auth } from "../firebase";

export async function uploadImage(file) {
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Seleccioná una imagen JPG, PNG o WEBP.");
  }
  if (file.size > 5 * 1024 * 1024) throw new Error("La imagen no debe superar 5 MB.");
  if (!auth.currentUser) throw new Error("Iniciá sesión nuevamente.");
  const token = await auth.currentUser.getIdToken();
  const signed = await fetch("/api/sign-cloudinary", {
    method: "POST", headers: { Authorization: `Bearer ${token}` }
  });
  const data = await signed.json().catch(() => ({}));
  if (!signed.ok || !data.signature) throw new Error(data.error || "No se pudo conectar con el servicio de imágenes.");
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", data.apiKey);
  form.append("signature", data.signature);
  for (const [key, value] of Object.entries(data.params)) form.append(key, String(value));
  const response = await fetch(`https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`, {
    method: "POST", body: form
  });
  const result = await response.json();
  if (!response.ok || !result.secure_url) throw new Error(result.error?.message || "No se pudo subir la fotografía.");
  return result.secure_url;
}
