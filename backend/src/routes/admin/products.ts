import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";

const router = Router();

// GET /admin/products — todos los productos (incluyendo inactivos)
router.get("/", async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
    res.json(products);
  } catch {
    res.status(500).json({ error: "Error al obtener productos" });
  }
});

// POST /admin/products — crear producto
router.post("/", async (req: Request, res: Response) => {
  const { title, description, priceArs, categoryId, previewImageUrl, filePath } = req.body;

  if (!title || !description || !priceArs || !categoryId || !previewImageUrl || !filePath) {
    res.status(400).json({ error: "Faltan campos requeridos" });
    return;
  }

  try {
    const product = await prisma.product.create({
      data: {
        title,
        description,
        priceArs: Number(priceArs),
        categoryId,
        previewImageUrl,
        filePath,
      },
      include: { category: true },
    });
    res.status(201).json(product);
  } catch (error: any) {
    if (error.code === "P2003") {
      res.status(400).json({ error: "La categoría no existe" });
      return;
    }
    res.status(500).json({ error: "Error al crear producto" });
  }
});

// PUT /admin/products/:id — editar producto
router.put("/:id", async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { title, description, priceArs, categoryId, previewImageUrl, filePath, active } = req.body;

  try {
    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(title          !== undefined && { title }),
        ...(description    !== undefined && { description }),
        ...(priceArs       !== undefined && { priceArs: Number(priceArs) }),
        ...(categoryId     !== undefined && { categoryId }),
        ...(previewImageUrl!== undefined && { previewImageUrl }),
        ...(filePath       !== undefined && { filePath }),
        ...(active         !== undefined && { active: Boolean(active) }),
      },
      include: { category: true },
    });
    res.json(product);
  } catch (error: any) {
    if (error.code === "P2025") {
      res.status(404).json({ error: "Producto no encontrado" });
      return;
    }
    res.status(500).json({ error: "Error al actualizar producto" });
  }
});

// DELETE /admin/products/:id — soft delete (desactivar)
router.delete("/:id", async (req: Request, res: Response) => {
  const id = req.params.id as string;

  try {
    await prisma.product.update({
      where: { id },
      data: { active: false },
    });
    res.json({ message: "Producto desactivado correctamente" });
  } catch (error: any) {
    if (error.code === "P2025") {
      res.status(404).json({ error: "Producto no encontrado" });
      return;
    }
    res.status(500).json({ error: "Error al desactivar producto" });
  }
});

export default router;
