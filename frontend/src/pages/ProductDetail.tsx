import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProduct } from "../lib/api.ts";
import { formatPrice } from "../lib/utils.ts";
import useCartStore from "../store/cart.ts";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addItem, removeItem, isInCart } = useCartStore();
  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id!),
    enabled: !!id,
  });

  if (isLoading) return (
    <main className="page">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="aspect-square skeleton rounded-2xl" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`skeleton rounded-lg h-8 ${i === 0 ? "w-1/3" : i === 2 ? "w-1/2" : "w-full"}`} />
          ))}
        </div>
      </div>
    </main>
  );

  if (isError || !product) return (
    <main className="page">
      <div className="empty-state">
        <p>Producto no encontrado.</p>
        <Link to="/" className="btn-primary mt-6">Volver al inicio</Link>
      </div>
    </main>
  );

  const inCart = isInCart(product.id);

  return (
    <main id={`product-${product.id}`} className="page">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Imagen */}
        <div className="aspect-square rounded-2xl overflow-hidden bg-bg2 border border-white/[0.07]">
          <img src={product.previewImageUrl} alt={product.title} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div className="flex flex-col gap-5">
          <Link to={`/categoria/${product.category.slug}`} className="text-xs font-semibold text-primary uppercase tracking-widest hover:opacity-75 transition-opacity">
            ← {product.category.name}
          </Link>

          <h1 className="text-4xl font-bold tracking-tight leading-tight">{product.title}</h1>
          <p className="text-4xl font-extrabold text-primary">{formatPrice(product.priceArs)}</p>
          <p className="text-zinc-400 leading-relaxed">{product.description}</p>

          <div className="flex gap-2 flex-wrap">
            {["📥 Descarga inmediata", "🔒 Pago seguro", "📁 Archivo digital"].map((b) => (
              <span key={b} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
                                       bg-bg3 border border-white/[0.07] text-xs font-medium text-zinc-400">
                {b}
              </span>
            ))}
          </div>

          {inCart ? (
            <div className="flex gap-3 flex-wrap">
              <button
                id={`remove-from-cart-${product.id}`}
                className="btn-outline"
                onClick={() => removeItem(product.id)}
              >
                ✓ En el carrito — Quitar
              </button>
              <Link to="/carrito" className="btn-primary">Ir al carrito →</Link>
            </div>
          ) : (
            <button
              id={`add-to-cart-${product.id}`}
              className="btn-primary w-full py-4 text-base"
              onClick={() => addItem(product)}
            >
              Agregar al carrito
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
