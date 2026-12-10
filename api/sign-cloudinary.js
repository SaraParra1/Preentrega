import { signCloudinary } from "../server/sign-cloudinary.js";
export default function handler(req, res) {
  return signCloudinary(req, res);
}
