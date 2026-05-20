import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProducts, getCategories } from "../lib/api.ts";
import ProductCard from "../components/ProductCard.tsx";

const CATEGORY_ICONS: Record<string, string> = {
  calcos: "🎨", mates: "🧉", ilustraciones: "🖼️",
};

export default function Home() {
  const { data: productsData } = useQuery({
    queryKey: ["products", "latest"],
    queryFn: () => getProducts({ limit: 8 }),
  });
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  return (
    <main id="home-page">
      {/* Hero */}
      <section className="relative overflow-hidden py-28 px-6 text-center">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full
                          bg-[radial-gradient(circle,rgba(232,53,196,0.18)_0%,transparent_70%)] blur-3xl" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <span className="inline-block mb-6 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest
                           bg-primary/15 border border-primary/30 text-primary">
            ✦ Diseños digitales exclusivos
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] mb-5">
            Arte que podés<br />
            <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              descargar al instante
            </span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-md mx-auto mb-8">
            Calcos, diseños para mates e ilustraciones. Pagás y en segundos tenés el archivo.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link to="/categoria/calcos" id="hero-cta" className="btn-primary px-8 py-3 text-base">
              Ver colección
            </Link>
            <Link to="/carrito" className="btn-ghost px-8 py-3 text-base">Mi carrito</Link>
          </div>
        </div>
      </section>

      {/* Categorías */}
      {categories && categories.length > 0 && (
        <section className="py-20 px-6" id="categories-section">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight mb-10">Explorá por categoría</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/categoria/${cat.slug}`}
                  id={`category-${cat.slug}`}
                  className="flex flex-col items-center gap-3 py-10 px-6
                             glass-panel group text-center cursor-pointer
                             transition-all duration-300
                             hover:border-primary/30 hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(232,53,196,0.15)]"
                >
                  <span className="text-4xl">{CATEGORY_ICONS[cat.slug] ?? "🎁"}</span>
                  <span className="font-semibold text-base">{cat.name}</span>
                  {cat._count && (
                    <span className="text-xs text-zinc-500">{cat._count.products} diseños</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Últimos productos */}
      <section className="py-20 px-6 bg-bg2" id="latest-products">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-bold tracking-tight">Últimos diseños</h2>
            <Link to="/categoria/calcos" className="text-sm font-semibold text-primary hover:opacity-75 transition-opacity">
              Ver todos →
            </Link>
          </div>
          {productsData ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {productsData.data.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] skeleton rounded-2xl" />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
