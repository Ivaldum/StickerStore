/**
 * prisma/seed.ts
 * Datos de prueba para desarrollo local.
 * Ejecutar con: bun run db:seed
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // ─── Limpiar tablas en orden correcto (por las foreign keys) ───────────────
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // ─── Categorías ────────────────────────────────────────────────────────────
  const calcos = await prisma.category.create({
    data: { name: "Calcos", slug: "calcos" },
  });

  const mates = await prisma.category.create({
    data: { name: "Mates", slug: "mates" },
  });

  const ilustraciones = await prisma.category.create({
    data: { name: "Ilustraciones", slug: "ilustraciones" },
  });

  console.log("✅ Categorías creadas:", calcos.name, mates.name, ilustraciones.name);

  // ─── Productos de prueba ───────────────────────────────────────────────────
  // Precios en centavos: $1.500 ARS = 150000
  const products = await prisma.product.createMany({
    data: [
      {
        title: "Calco Retro Wave",
        description: "Diseño retro estilo synthwave, perfecto para autos, notebooks y mochilas. Archivo SVG + PNG incluido.",
        priceArs: 150000, // $1.500 ARS
        categoryId: calcos.id,
        previewImageUrl: "https://placehold.co/600x400/e835c4/white?text=Calco+Retro+Wave",
        filePath: "files/calco-retro-wave.zip",
        active: true,
      },
      {
        title: "Calco Montaña Minimalista",
        description: "Ilustración minimalista de montaña en blanco y negro. Ideal para cualquier superficie lisa.",
        priceArs: 120000, // $1.200 ARS
        categoryId: calcos.id,
        previewImageUrl: "https://placehold.co/600x400/3a3a42/white?text=Calco+Montaña",
        filePath: "files/calco-montana.zip",
        active: true,
      },
      {
        title: "Diseño Mate Floral",
        description: "Arte vectorial floral para personalizar tu mate. Incluye guía de aplicación.",
        priceArs: 200000, // $2.000 ARS
        categoryId: mates.id,
        previewImageUrl: "https://placehold.co/600x400/e835c4/white?text=Mate+Floral",
        filePath: "files/mate-floral.zip",
        active: true,
      },
      {
        title: "Pack Diseños Mate Geométrico",
        description: "Pack de 3 diseños geométricos para mates. Estilo moderno y limpio.",
        priceArs: 350000, // $3.500 ARS
        categoryId: mates.id,
        previewImageUrl: "https://placehold.co/600x400/27272d/white?text=Pack+Geométrico",
        filePath: "files/pack-mate-geometrico.zip",
        active: true,
      },
      {
        title: "Ilustración Gato Cósmico",
        description: "Ilustración digital de gato en el espacio, estilo kawaii. Descarga en alta resolución.",
        priceArs: 250000, // $2.500 ARS
        categoryId: ilustraciones.id,
        previewImageUrl: "https://placehold.co/600x400/e835c4/white?text=Gato+Cósmico",
        filePath: "files/gato-cosmico.png",
        active: true,
      },
      {
        title: "Ilustración Ciudad Nocturna",
        description: "Skyline urbano nocturno con efecto neon. Resolución 4K para imprimir en grande.",
        priceArs: 300000, // $3.000 ARS
        categoryId: ilustraciones.id,
        previewImageUrl: "https://placehold.co/600x400/0f0f10/e835c4?text=Ciudad+Nocturna",
        filePath: "files/ciudad-nocturna.zip",
        active: false, // producto inactivo — para probar la tabla del admin
      },
    ],
  });

  console.log(`✅ ${products.count} productos creados`);

  // ─── Orden de prueba ───────────────────────────────────────────────────────
  const productList = await prisma.product.findMany({ take: 2 });

  const order = await prisma.order.create({
    data: {
      buyerEmail: "comprador@ejemplo.com",
      buyerName: "Juan Pérez",
      mpPaymentId: "test_payment_12345",
      mpStatus: "approved",
      totalArs: productList.reduce((acc, p) => acc + p.priceArs, 0),
      items: {
        create: productList.map((p) => ({
          productId: p.id,
          priceAtPurchase: p.priceArs,
        })),
      },
    },
  });

  console.log(`✅ Orden de prueba creada: ${order.id}`);
  console.log("🌱 Seed completado.");
}

main()
  .catch((e) => {
    console.error("❌ Error en el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
