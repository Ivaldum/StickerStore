import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

// GET /products?categorySlug=calcos&page=1&limit=12
router.get("/", async (req: Request, res: Response) => {
  const { categorySlug, page = "1", limit = "12" } = req.query;

  const pageNum  = Math.max(1, parseInt(page as string));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit as string)));
  const skip     = (pageNum - 1) * limitNum;

  const where = {
    active: true,
    ...(categorySlug && {
      category: { slug: categorySlug as string },
    }),
  };

  try {
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limitNum,
        include: { category: { select: { id: true, name: true, slug: true } } },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      data: products,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch {
    res.status(500).json({ error: "Error al obtener productos" });
  }
});

// GET /products/:id
router.get("/:id", async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    const product = await prisma.product.findFirst({
      where: { id, active: true },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    if (!product) {
      res.status(404).json({ error: "Producto no encontrado" });
      return;
    }

    res.json(product);
  } catch {
    res.status(500).json({ error: "Error al obtener producto" });
  }
});

export default router;
