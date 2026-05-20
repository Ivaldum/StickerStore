import { NavLink, Outlet, useNavigate } from "react-router-dom";

const navLinks = [
  { to: "/admin/productos",  label: "📦 Productos"  },
  { to: "/admin/categorias", label: "🏷️ Categorías" },
  { to: "/admin/ordenes",    label: "📋 Órdenes"    },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const logout = () => { localStorage.removeItem("admin_token"); navigate("/admin/login"); };

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 bg-bg2 border-r border-white/[0.07] flex flex-col
                        p-4 sticky top-0 h-screen overflow-y-auto">
        <p className="text-primary font-bold px-2 py-3 mb-4">✦ Admin</p>
        <nav className="flex flex-col gap-1 flex-1" aria-label="Panel de admin">
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              id={`nav-${to.split("/").pop()}`}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "bg-primary/15 text-primary"
                    : "text-zinc-400 hover:bg-bg3 hover:text-white"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          id="logout-btn"
          onClick={logout}
          className="px-3 py-2.5 rounded-xl text-sm text-zinc-500 text-left
                     hover:bg-red-500/10 hover:text-red-400 transition-colors duration-200"
        >
          Cerrar sesión
        </button>
      </aside>

      <div className="flex-1 bg-bg overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
