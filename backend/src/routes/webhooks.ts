import { Router } from "express";
import { createHmac } from "crypto";
import type { Request, Response } from "express";
import { Payment } from "mercadopago";
import nodemailer from "nodemailer";
import { mp } from "../lib/mercadopago.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

// POST /webhooks/mercadopago
// IMPORTANTE: este endpoint recibe rawBody (no JSON parseado) — ver index.ts
router.post("/mercadopago", async (req: Request, res: Response) => {
  const rawBody   = (req as any).rawBody as string;
  const signature = req.headers["x-signature"] as string;
  const requestId = req.headers["x-request-id"] as string;

  // ── 1. Verificar firma HMAC-SHA256 ────────────────────────────────────────
  if (process.env.MP_WEBHOOK_SECRET && signature) {
    const parts: Record<string, string> = {};
    signature.split(",").forEach((part) => {
      const [key, val] = part.split("=");
      if (key) parts[key] = val ?? "";
    });

    const ts     = parts["ts"];
    const v1     = parts["v1"];
    const toSign = `id:${req.query["data.id"] ?? ""};request-id:${requestId ?? ""};ts:${ts ?? ""};`;
    const hmac   = createHmac("sha256", process.env.MP_WEBHOOK_SECRET)
                     .update(toSign)
                     .digest("hex");

    if (hmac !== v1) {
      console.warn("⚠️  Firma de webhook inválida");
      res.status(401).json({ error: "Firma inválida" });
      return;
    }
  }

  // ── 2. Parsear el body ────────────────────────────────────────────────────
  let body: any;
  try {
    body = JSON.parse(rawBody);
  } catch {
    res.status(400).json({ error: "Body inválido" });
    return;
  }

  // Solo procesar notificaciones de tipo "payment"
  if (body.type !== "payment") {
    res.sendStatus(200);
    return;
  }

  if (!process.env.MP_ACCESS_TOKEN) {
    res.sendStatus(200);
    return;
  }

  const paymentId = String(body.data?.id);

  try {
    // ── 3. Consultar el estado real del pago a la API de MP ─────────────────
    const payment = new Payment(mp);
    const mpData  = await payment.get({ id: paymentId });

    if (mpData.status !== "approved") {
      res.sendStatus(200);
      return;
    }

    // ── 4. Idempotencia — verificar si la orden ya existe ───────────────────
    const existing = await prisma.order.findUnique({
      where: { mpPaymentId: paymentId },
    });
    if (existing) {
      res.sendStatus(200);
      return;
    }

    // ── 5. Extraer datos del pago ───────────────────────────────────────────
    const buyerEmail = mpData.payer?.email ?? "";
    const buyerName  = String(mpData.metadata?.buyer_name ?? "");
    const productIds = (mpData.metadata?.product_ids as string[]) ?? [];

    if (productIds.length === 0) {
      res.sendStatus(200);
      return;
    }

    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const totalArs = products.reduce((acc, p) => acc + p.priceArs, 0);

    // ── 6. Crear la orden en la DB (Prisma garantiza atomicidad en create anidado)
    const order = await prisma.order.create({
      data: {
        buyerEmail,
        buyerName,
        mpPaymentId: paymentId,
        mpStatus:    "approved",
        totalArs,
        items: {
          create: products.map((p) => ({
            productId:       p.id,
            priceAtPurchase: p.priceArs,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

    // ── 7. Enviar email con links al endpoint /download (URL corta y controlada)
    //       Ventaja: no expone el signed URL de Supabase directamente en el email
    //       y permite revocar acceso cambiando mpStatus en la DB.
    if (process.env.GMAIL_USER && process.env.GMAIL_PASS && process.env.BACKEND_URL) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS,
        },
      });

      const linksHtml = order.items
        .map(
          (item) =>
            `<li style="margin-bottom:12px;">
              <strong>${item.product.title}</strong><br/>
              <a href="${process.env.BACKEND_URL}/download/${order.id}/${item.product.id}"
                 style="color:#e835c4;word-break:break-all;">
                Descargar ${item.product.title}
              </a>
            </li>`
        )
        .join("");

      await transporter.sendMail({
        from: `"Sky Gráfica" <${process.env.GMAIL_USER}>`,
        to: buyerEmail,
        subject: "¡Tu compra está lista para descargar! 🎉",
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
            <h1 style="color:#e835c4;margin-bottom:8px;">¡Gracias por tu compra, ${buyerName}!</h1>
            <p style="color:#444;">Tu pago fue procesado exitosamente. Descargá tus diseños:</p>
            <ul style="padding-left:20px;">${linksHtml}</ul>
            <p style="color:#888;font-size:13px;margin-top:24px;">
              Los links tienen validez de 2 horas. Si tenés algún problema, respondé este email.
            </p>
          </div>
        `,
      });
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("Error procesando webhook:", error);
    // Responder 200 siempre — evita reintentos de MP que duplicarían la orden
    res.sendStatus(200);
  }
});

export default router;
