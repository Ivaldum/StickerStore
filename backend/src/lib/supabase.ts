import { createClient } from "@supabase/supabase-js";

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY en el .env");
}

// Service role key — acceso total a Storage (buckets públicos y privados)
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  {
    auth: { persistSession: false },
  }
);

export const BUCKET_PREVIEWS = "previews"; // público — imágenes de productos
export const BUCKET_FILES    = "files";    // privado — archivos de venta
