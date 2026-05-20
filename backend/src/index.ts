import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

// ─── Rutas ──────────────────────────────────────────────────────────────────
import authRouter           from "./routes/auth.js";
import categoriesRouter     from "./routes/categories.js";
import productsRouter       from "./routes/products.js";
import checkoutRouter       from "./routes/checkout.js";
import webhooksRouter       from "./routes/webhooks.js";
import downloadRouter       from "./routes/download.js";
import adminCategoriesRouter from "./routes/admin/categories.js";
import adminProductsRouter  from "./routes/admin/products.js";
import adminOrdersRouter    from "./routes/admin/orders.js";
import adminUploadRouter    from "./routes/admin/upload.js";
import { requireAuth }      from "./middleware/auth.js";

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares base ────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));

// Capturar raw body ANTES del JSON parser — necesario para verificar
// la firma HMAC-SHA256 del webhook de MercadoPago
app.use((req, res, next) => {
  if (req.path === "/webhooks/mercadopago") {
    let rawBody = "";
    req.on("data", (chunk) => { rawBody += chunk.toString(); });
    req.on("end", () => {
      (req as any).rawBody = rawBody;
      next();
    });
  } else {
    express.json()(req, res, next);
  }
});

// ─── Health check ────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Rutas públicas ──────────────────────────────────────────────────────────
app.use("/auth",       authRouter);
app.use("/categories", categoriesRouter);
app.use("/products",   productsRouter);
app.use("/checkout",   checkoutRouter);
app.use("/webhooks",   webhooksRouter);
app.use("/download",   downloadRouter);

// ─── Rutas del panel admin (protegidas con JWT) ──────────────────────────────
app.use("/admin/categories", requireAuth, adminCategoriesRouter);
app.use("/admin/products",   requireAuth, adminProductsRouter);
app.use("/admin/orders",     requireAuth, adminOrdersRouter);
app.use("/admin/upload",     requireAuth, adminUploadRouter);

// ─── 404 genérico ────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// ─── Inicio ──────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Servidor corriendo en http://localhost:${PORT}`);
  console.log(`    Env: ${process.env.NODE_ENV || "development"}`);
});

export default app;
