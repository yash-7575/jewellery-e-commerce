import { loadEnv, defineConfig, Modules } from "@medusajs/framework/utils";

loadEnv(process.env.NODE_ENV || "development", process.cwd());

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    databaseDriverOptions:
      process.env.DATABASE_SSL === "true"
        ? { connection: { ssl: { rejectUnauthorized: false } } }
        : undefined,
    http: {
      storeCors: process.env.STORE_CORS || "http://localhost:3000",
      adminCors: process.env.ADMIN_CORS || "http://localhost:9000,http://localhost:5173",
      authCors:
        process.env.AUTH_CORS ||
        "http://localhost:3000,http://localhost:9000,http://localhost:5173",
      jwtSecret: process.env.JWT_SECRET || "supersecret-change-in-production",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret-change-in-production",
    },
  },
  admin: {
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
    path: "/app",
  },
  modules: [
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: [
          {
            resolve: "./src/modules/razorpay",
            id: "razorpay",
            options: {
              key_id: process.env.RAZORPAY_KEY_ID || "",
              key_secret: process.env.RAZORPAY_KEY_SECRET || "",
              webhook_secret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
            },
          },
        ],
      },
    },
    {
      resolve: "./src/modules/contact",
    },
    {
      resolve: "./src/modules/wishlist",
    },
  ],
});

// Keep Modules imported for convenience when adding further core module overrides
export { Modules };
