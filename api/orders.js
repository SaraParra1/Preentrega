import { createOrder } from "../server/orders.js";

export default function handler(req, res) {
  return createOrder(req, res);
}