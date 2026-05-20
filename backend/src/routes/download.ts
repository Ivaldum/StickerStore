import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { supabase, BUCKET_FILES } from "../lib/supabase.js";

const router = Router();

// GET /download/:orderId/:productId
// Verifica que el orderId tenga ese productId, genera el signed URL y redirige
router.get("/:orderId/:productId", async (req: Request, res: Response) => {
  const orderId   = req.params.orderId   as string;
  const productId = req.params.productId as string;

  try {
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        orderId,
        productId,
        order: { mpStatus: "approved" },
      },
      include: { product: true },
    });

    if (!orderItem) {
      res.status(404).json({ error: "Link de descarga no válido" });
      return;
    }

    const { data, error } = await supabase.storage
      .from(BUCKET_FILES)
      .createSignedUrl(orderItem.product.filePath, 60 * 60 * 2); // 2 horas

    if (error || !data?.signedUrl) {
      console.error("Error generando signed URL:", error);
      res.status(500).json({ error: "Error al generar link de descarga" });
      return;
    }

    res.redirect(302, data.signedUrl);
  } catch {
    res.status(500).json({ error: "Error al procesar la descarga" });
  }
});

export default router;
