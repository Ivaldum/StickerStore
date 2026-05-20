import { Link } from "react-router-dom";
import { formatPrice } from "../lib/utils.ts";
import useCartStore from "../store/cart.ts";

export default function Cart() {
  const { items, removeItem, getTotal } = useCartStore();

  if (items.length === 0) return (
    <main id="cart-page" className="page text-center">
      <div className="py-20">
        <div className="text-5xl mb-4">🛍️</div>
        <h1 className="text-3xl font-bold mb-3">Tu carrito está vacío</h1>
        <p className="text-zinc-500 mb-8">Explorá los diseños y agregá los que te gusten.</p>
        <Link to="/" id="go-shopping-btn" className="btn-primary px-8 py-3 text-base">
          Explorar diseños
        </Link>
      </div>
    </main>
  );

  return (
    <main id="cart-page" className="page">
      <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-12 bg-gradient-to-r from-white to-white/50 bg-clip-text text-transparent">Mi carrito</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 items-start">
        {/* Items */}
        <div className="flex flex-col gap-4">
          {items.map(({ product }) => (
            <div key={product.id} id={`cart-item-${product.id}`}
              className="glass-panel p-4 flex items-center gap-5 group hover:border-primary/20 transition-colors">
              <div className="relative overflow-hidden rounded-xl bg-bg3/50 shrink-0">
                <img src={product.previewImageUrl} alt={product.title}
                  className="w-20 h-20 object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 border border-white/10 rounded-xl"></div>
              </div>
              <div className="flex-1 min-w-0 py-1">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">{product.category?.name}</p>
                <h3 className="font-semibold text-base text-white/90 truncate">{product.title}</h3>
                <p className="text-primary font-bold mt-1 text-lg">{formatPrice(product.priceArs)}</p>
              </div>
              <button
                id={`remove-item-${product.id}`}
                onClick={() => removeItem(product.id)}
                aria-label={`Quitar ${product.title}`}
                className="w-10 h-10 rounded-full bg-white/5 text-zinc-400 flex items-center justify-center relative z-10
                           hover:bg-red-500/20 hover:text-red-400 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] 
                           transition-all duration-300 shrink-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          ))}
        </div>

        {/* Resumen */}
        <aside className="glass-panel p-8 sticky top-24">
          <div className="relative z-10">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Resumen
            </h2>
            <div className="flex justify-between text-zinc-400 mb-4 font-medium">
              <span>{items.length} {items.length === 1 ? "diseño" : "diseños"}</span>
              <span>{formatPrice(getTotal())}</span>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-6" />
            <div className="flex justify-between items-end mb-8 font-bold">
              <span className="text-zinc-300">Total</span>
              <span className="text-primary text-3xl tracking-tight">{formatPrice(getTotal())}</span>
            </div>
            
            <Link id="go-to-checkout-btn" to="/checkout" className="btn-primary w-full py-4 text-base shadow-primary/20 block text-center font-bold tracking-wide">
              Ir al checkout →
            </Link>
            <Link to="/" className="btn-ghost w-full mt-3 block text-center">Seguir comprando</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
