import { Link } from "react-router-dom";
import type { Product } from "../lib/types.ts";
import { formatPrice } from "../lib/utils.ts";
import useCartStore from "../store/cart.ts";

interface Props { product: Product }

export default function ProductCard({ product }: Props) {
  const { addItem, removeItem, isInCart } = useCartStore();
  const inCart = isInCart(product.id);

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault();
    inCart ? removeItem(product.id) : addItem(product);
  };

  return (
    <Link
      to={`/producto/${product.id}`}
      className="flex flex-col bg-bg2 border border-white/[0.07] rounded-2xl overflow-hidden
                 transition-all duration-300 hover:border-primary/40 hover:-translate-y-1
                 hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] group"
    >
      <div className="aspect-square overflow-hidden bg-bg3">
        <img
          src={product.previewImageUrl}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <p className="text-[10px] font-semibold text-primary uppercase tracking-widest">
          {product.category?.name}
        </p>
        <h3 className="text-sm font-semibold leading-snug flex-1">{product.title}</h3>
        <div className="flex items-center justify-between mt-3">
          <span className="text-base font-bold text-primary">{formatPrice(product.priceArs)}</span>
          <button
            id={`add-to-cart-${product.id}`}
            onClick={handleCart}
            aria-label={inCart ? "Quitar del carrito" : "Agregar al carrito"}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-base font-bold
                        border transition-all duration-200
                        ${inCart
                          ? "bg-primary border-primary text-white text-xs"
                          : "bg-bg3 border-white/10 text-zinc-400 hover:bg-primary/20 hover:text-primary hover:border-primary"
                        }`}
          >
            {inCart ? "✓" : "+"}
          </button>
        </div>
      </div>
    </Link>
  );
}
