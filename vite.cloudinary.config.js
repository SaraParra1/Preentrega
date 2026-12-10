
import { defineConfig, loadEnv, mergeConfig } from "vite";
import baseConfig from "./vite.config.js";
import { signCloudinary } from "./server/sign-cloudinary.js";
import { createOrder } from "./server/orders.js";

export default defineConfig(async (configEnv) => {
  const original =
    typeof baseConfig === "function"
      ? await baseConfig(configEnv)
      : await baseConfig;

  const env = {
    ...process.env,
    ...loadEnv(
      configEnv.mode,
      process.cwd(),
      "CLOUDINARY_"
    )
  };

  return mergeConfig(original, {
    plugins: [
      {
        name: "dulce-puntada-api",

        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const url = req.url?.split("?")[0];

            if (url === "/api/sign-cloudinary") {
              return signCloudinary(req, res, env);
            }

            if (url === "/api/orders") {
              return createOrder(req, res);
            }

            next();
          });
        }
      }
    ]
  });
});
