import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "../lib/api.ts";
import ProductCard from "../components/ProductCard.tsx";

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ["products", slug],
    queryFn: () => getProducts({ categorySlug: slug }),
    enabled: !!slug,
  });

  const title = slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : "Categoría";

  return (
    <main id="category-page" className="page">
      <div className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        {data && <p className="text-zinc-500 mt-2">{data.meta.total} diseños disponibles</p>}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] skeleton rounded-2xl" />
          ))}
        </div>
      ) : data?.data.length === 0 ? (
        <div className="empty-state">
          <p>No hay diseños en esta categoría aún.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {data?.data.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  );
}
