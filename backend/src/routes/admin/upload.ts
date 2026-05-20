import { Router } from "express";
import multer from "multer";
import type { Request, Response } from "express";
import { supabase, BUCKET_PREVIEWS, BUCKET_FILES } from "../../lib/supabase.js";

const router = Router();

// Multer en memoria — no guardar en disco (Railway es efímero)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB máx
});

// POST /admin/upload/image — imagen de preview (bucket público)
router.post("/image", upload.single("file"), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: "No se recibió ningún archivo" });
    return;
  }

  const ext      = req.file.originalname.split(".").pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET_PREVIEWS)
    .upload(fileName, req.file.buffer, {
      contentType: req.file.mimetype,
      upsert: false,
    });

  if (error) {
    console.error("Error subiendo imagen:", error);
    res.status(500).json({ error: "Error al subir imagen" });
    return;
  }

  const { data } = supabase.storage.from(BUCKET_PREVIEWS).getPublicUrl(fileName);

  res.json({ url: data.publicUrl, path: fileName });
});

// POST /admin/upload/file — archivo de venta (bucket privado)
router.post("/file", upload.single("file"), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: "No se recibió ningún archivo" });
    return;
  }

  const ext      = req.file.originalname.split(".").pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const filePath = `products/${fileName}`;

  const { error } = await supabase.storage
    .from(BUCKET_FILES)
    .upload(filePath, req.file.buffer, {
      contentType: req.file.mimetype,
      upsert: false,
    });

  if (error) {
    console.error("Error subiendo archivo:", error);
    res.status(500).json({ error: "Error al subir archivo" });
    return;
  }

  // Devolvemos el path privado (nunca la URL pública — es un bucket privado)
  res.json({ path: filePath, name: req.file.originalname });
});

export default router;
