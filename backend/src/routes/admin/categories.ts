import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";

const router = Router();

// GET /admin/categories
router.get("/", async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { products: true } } },
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener categorías" });
  }
});

// POST /admin/categories
router.post("/", async (req: Request, res: Response) => {
  const { name, slug } = req.body;

  if (!name || !slug) {
    res.status(400).json({ error: "name y slug son requeridos" });
    return;
  }

  try {
    const category = await prisma.category.create({
      data: { name, slug: slug.toLowerCase().trim() },
    });
    res.status(201).json(category);
  } catch (error: any) {
    if (error.code === "P2002") {
      res.status(409).json({ error: "El slug ya existe" });
      return;
    }
    res.status(500).json({ error: "Error al crear categoría" });
  }
});

// PUT /admin/categories/:id
router.put("/:id", async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { name, slug } = req.body;

  try {
    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(slug && { slug: slug.toLowerCase().trim() }),
      },
    });
    res.json(category);
  } catch (error: any) {
    if (error.code === "P2025") {
      res.status(404).json({ error: "Categoría no encontrada" });
      return;
    }
    if (error.code === "P2002") {
      res.status(409).json({ error: "El slug ya existe" });
      return;
    }
    res.status(500).json({ error: "Error al actualizar categoría" });
  }
});

export default router;
