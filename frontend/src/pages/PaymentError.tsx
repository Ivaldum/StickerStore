import { Link } from "react-router-dom";

export default function PaymentError() {
  return (
    <main id="payment-error-page" className="page flex flex-col items-center text-center py-24 max-w-lg mx-auto">
      <div className="w-20 h-20 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center text-3xl font-bold mb-6">✕</div>
      <h1 className="text-4xl font-bold mb-4">Hubo un problema</h1>
      <p className="text-zinc-400 leading-relaxed">El pago no se completó. Tu carrito sigue guardado — podés intentarlo nuevamente.</p>
      <div className="flex gap-3 mt-8 flex-wrap justify-center">
        <Link id="retry-checkout-btn" to="/checkout" className="btn-primary px-8 py-3">Intentar de nuevo</Link>
        <Link to="/" className="btn-ghost px-8 py-3">Volver al inicio</Link>
      </div>
    </main>
  );
}
