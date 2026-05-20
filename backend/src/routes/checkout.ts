import { Router } from "express";
import type { Request, Response } from "express";
import { Preference } from "mercadopago";
import { mp } from "../lib/mercadopago.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

// POST /checkout
router.post("/", async (req: Request, res: Response) => {
  const { buyer, cart } = req.body as {
    buyer: { name: string; email: string };
    cart: Array<{ productId: string }>;
  };

  // ── Validaciones básicas ──────────────────────────────────────────────────
  if (!buyer?.name || !buyer?.email) {
    res.status(400).json({ error: "nombre y email del comprador son requeridos" });
    return;
  }
  if (!cart || !Array.isArray(cart) || cart.length === 0) {
    res.status(400).json({ error: "El carrito está vacío" });
    return;
  }
  if (!process.env.MP_ACCESS_TOKEN) {
    res.status(503).json({ error: "Pagos no configurados aún" });
    return;
  }

  // Eliminar duplicados — un mismo producto no se puede comprar más de una vez
  const uniqueProductIds = [...new Set(cart.map((i) => i.productId))];

  try {
    // ── Verificar productos en la DB ──────────────────────────────────────
    const products = await prisma.product.findMany({
      where: { id: { in: uniqueProductIds }, active: true },
    });

    if (products.length !== uniqueProductIds.length) {
      res.status(400).json({ error: "Uno o más productos no están disponibles" });
      return;
    }

    // ── Crear preferencia en MercadoPago ─────────────────────────────────
    const preference = new Preference(mp);

    const body = {
      items: products.map((p) => ({
        id:          p.id,
        title:       p.title,
        quantity:    1,
        unit_price:  p.priceArs / 100, // centavos → pesos
        currency_id: "ARS",
      })),
      payer: {
        name:  buyer.name,
        email: buyer.email,
      },
      back_urls: {
        success: `${process.env.FRONTEND_URL}/pago/exito`,
        failure: `${process.env.FRONTEND_URL}/pago/error`,
        pending: `${process.env.FRONTEND_URL}/pago/pendiente`,
      },
      ...(process.env.FRONTEND_URL?.includes("localhost") ? {} : { auto_return: "approved" }),
      notification_url: `${process.env.BACKEND_URL}/webhooks/mercadopago`,
      metadata: {
        buyer_name:  buyer.name,
        buyer_email: buyer.email,
        product_ids: uniqueProductIds,
      },
    };
    
    console.log("PAYLOAD A MP:", JSON.stringify(body, null, 2));

    const result = await preference.create({ body });

    res.json({ init_point: result.init_point, sandbox_init_point: result.sandbox_init_point });
  } catch (error) {
    console.error("Error en checkout:", error);
    res.status(500).json({ error: "Error al procesar el checkout" });
  }
});

export default router;
