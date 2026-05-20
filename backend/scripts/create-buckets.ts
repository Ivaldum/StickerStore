/**
 * scripts/create-buckets.ts
 * Crea los buckets de Supabase Storage si no existen.
 * Ejecutar UNA SOLA VEZ: bun run scripts/create-buckets.ts
 */

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

async function main() {
  // Bucket público para imágenes de preview
  const { data: previewsBucket, error: e1 } = await supabase.storage.createBucket("previews", {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"],
  });

  if (e1 && e1.message !== "The resource already exists") {
    console.error("❌ Error creando bucket 'previews':", e1.message);
  } else {
    console.log("✅ Bucket 'previews' listo (público)");
  }

  // Bucket privado para archivos de venta
  const { data: filesBucket, error: e2 } = await supabase.storage.createBucket("files", {
    public: false,
    fileSizeLimit: 50 * 1024 * 1024, // 50 MB
  });

  if (e2 && e2.message !== "The resource already exists") {
    console.error("❌ Error creando bucket 'files':", e2.message);
  } else {
    console.log("✅ Bucket 'files' listo (privado)");
  }

  console.log("\n🎉 Buckets configurados. Podés subir archivos desde el panel admin.");
}

main();
