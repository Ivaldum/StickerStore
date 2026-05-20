import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatPrice } from "../lib/utils.ts";
import { createCheckout } from "../lib/api.ts";
import useCartStore from "../store/cart.ts";

const schema = z.object({
  name:  z.string().min(2, "Ingresá tu nombre completo"),
  email: z.string().email("Email inválido"),
});
type FormData = z.infer<typeof schema>;

export default function Checkout() {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (items.length === 0) { navigate("/carrito"); return null; }

  const onSubmit = async (data: FormData) => {
    setLoading(true); setError(null);
    try {
      const result = await createCheckout({
        buyer: { name: data.name, email: data.email },
        cart:  items.map((i) => ({ productId: i.product.id })),
      });
      clearCart();
      window.location.href = import.meta.env.DEV ? result.sandbox_init_point : result.init_point;
    } catch {
      setError("Hubo un error al procesar el pago. Intentá de nuevo.");
      setLoading(false);
    }
  };

  return (
    <main id="checkout-page" className="page">
      <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-12 bg-gradient-to-r from-white to-white/50 bg-clip-text text-transparent">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 items-start">
        {/* Form */}
        <div className="glass-panel p-8 lg:p-10">
          <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6 relative z-10">
            <div className="mb-2">
              <h2 className="font-bold text-xl text-white mb-2">Tus datos</h2>
              <p className="text-sm text-zinc-400">Ingresá tu información para recibir los stickers digitales.</p>
            </div>

            <div>
              <label htmlFor="checkout-name" className="form-label">Nombre completo</label>
              <input id="checkout-name" type="text"
                className={`form-input mt-1 ${errors.name ? "input-error" : ""}`}
                placeholder="Juan Pérez" {...register("name")} />
              {errors.name && <p className="form-error animate-in slide-in-from-top-1">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="checkout-email" className="form-label">Email</label>
              <input id="checkout-email" type="email"
                className={`form-input mt-1 ${errors.email ? "input-error" : ""}`}
                placeholder="juan@email.com" {...register("email")} />
              {errors.email && <p className="form-error animate-in slide-in-from-top-1">{errors.email.message}</p>}
              <p className="form-hint mt-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Los links de descarga se envían a este email.
              </p>
            </div>

            {error && <div className="alert-error animate-in zoom-in-95" role="alert">{error}</div>}

            <button id="pay-btn" type="submit" className="btn-primary w-full py-4 text-base mt-4 font-bold tracking-wide shadow-primary/30" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Procesando pago seguro...
                </span>
              ) : `Ir a pagar ${formatPrice(getTotal())}`}
            </button>
          </form>
        </div>

        {/* Resumen */}
        <aside className="glass-panel p-8 sticky top-24">
          <div className="relative z-10">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Tu pedido
            </h2>
            <div className="flex flex-col gap-5 max-h-[40vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
              {items.map(({ product }) => (
                <div key={product.id} className="flex gap-4 items-center group">
                  <div className="relative overflow-hidden rounded-xl bg-bg3/50 shrink-0">
                    <img src={product.previewImageUrl} alt={product.title}
                      className="w-16 h-16 object-cover transition-transform duration-300 group-hover:scale-110" />
                    <div className="absolute inset-0 border border-white/10 rounded-xl"></div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white/90 leading-tight mb-1">{product.title}</p>
                    <p className="text-primary font-bold text-sm">{formatPrice(product.priceArs)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="h-px bg-white/[0.05] my-6" />
            <div className="flex justify-between items-center font-bold">
              <span className="text-zinc-400">Total a pagar</span>
              <span className="text-primary text-2xl tracking-tight">{formatPrice(getTotal())}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
