import { Link } from "react-router-dom";

export default function PaymentSuccess() {
  return (
    <main id="payment-success-page" className="page flex flex-col items-center text-center py-24 max-w-lg mx-auto">
      <div className="w-20 h-20 rounded-full bg-green-500/15 text-green-400 flex items-center justify-center text-3xl font-bold mb-6">✓</div>
      <h1 className="text-4xl font-bold mb-4">¡Pago exitoso!</h1>
      <p className="text-zinc-400 leading-relaxed">Revisá tu email — te enviamos los links de descarga en unos segundos.</p>
      <Link id="back-home-btn" to="/" className="btn-primary mt-8 px-10 py-3 text-base">Volver al inicio</Link>
    </main>
  );
}
