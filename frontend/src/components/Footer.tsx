import { useLocation } from "react-router-dom";

export default function Footer() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="border-t border-white/[0.07] py-12 text-center">
      <p className="text-primary font-bold mb-1">✦ Sky Gráfica</p>
      <p className="text-zinc-500 text-sm">© {new Date().getFullYear()} — Todos los derechos reservados</p>
      <p className="text-zinc-600 text-xs mt-1">Diseños digitales para descargar al instante</p>
    </footer>
  );
}
