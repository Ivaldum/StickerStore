import { Link, useLocation } from "react-router-dom";
import useCartStore from "../store/cart.ts";

export default function Header() {
  const count = useCartStore((s) => s.getCount());
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin")) return null;

  const linkCls = (path: string) =>
    `px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 ${
      pathname === path || (path !== "/" && pathname.startsWith(path))
        ? "bg-bg3 text-white"
        : "text-zinc-400 hover:text-white hover:bg-bg3"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-bg/85 backdrop-blur-xl border-b border-white/[0.07]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight shrink-0">
          <span className="text-primary text-xl">✦</span>
          Sky Gráfica
        </Link>

        <nav className="hidden md:flex items-center gap-1 mx-auto">
          <Link to="/"                       className={linkCls("/")}>Inicio</Link>
          <Link to="/categoria/calcos"       className={linkCls("/categoria/calcos")}>Calcos</Link>
          <Link to="/categoria/mates"        className={linkCls("/categoria/mates")}>Mates</Link>
          <Link to="/categoria/ilustraciones" className={linkCls("/categoria/ilustraciones")}>Ilustraciones</Link>
        </nav>

        <Link
          to="/carrito"
          id="cart-btn"
          aria-label={`Carrito (${count} items)`}
          className="relative flex items-center justify-center w-10 h-10 rounded-full bg-bg3 text-zinc-400 hover:bg-primary/20 hover:text-primary transition-colors duration-200 shrink-0"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          {count > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold px-1">
              {count}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
