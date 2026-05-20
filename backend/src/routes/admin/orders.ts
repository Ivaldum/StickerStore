import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";

const router = Router();

// GET /admin/orders — historial completo de órdenes
router.get("/", async (_req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true, previewImageUrl: true } },
          },
        },
      },
    });
    res.json(orders);
  } catch {
    res.status(500).json({ error: "Error al obtener órdenes" });
  }
});

export default router;
