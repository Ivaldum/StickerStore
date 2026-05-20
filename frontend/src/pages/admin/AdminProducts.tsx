import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminGetProducts, adminUpdateProduct } from "../../lib/api.ts";
import { formatPrice } from "../../lib/utils.ts";

export default function AdminProducts() {
  const qc = useQueryClient();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const { data: products, isLoading } = useQuery({ queryKey: ["admin-products"], queryFn: adminGetProducts });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => adminUpdateProduct(id, { active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-products"] }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminUpdateProduct(id, { active: false }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-products"] }); setConfirmId(null); },
  });

  return (
    <section id="admin-products-page" className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Productos</h1>
        <Link id="new-product-btn" to="/admin/productos/nuevo" className="btn-primary">+ Nuevo producto</Link>
      </div>

      {isLoading ? (
        <p className="text-zinc-500 text-sm">Cargando…</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.07]">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-bg3">
              <tr>
                {["Img", "Título", "Categoría", "Precio", "Estado", "Acciones"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-white/[0.07]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products?.map((p) => (
                <tr key={p.id} id={`product-row-${p.id}`}
                  className={`bg-bg2 border-b border-white/[0.05] hover:bg-bg3 transition-colors ${!p.active ? "opacity-50" : ""}`}>
                  <td className="px-4 py-3">
                    <img src={p.previewImageUrl} alt={p.title} className="w-12 h-12 rounded-xl object-cover" />
                  </td>
                  <td className="px-4 py-3 font-semibold max-w-[180px] truncate">{p.title}</td>
                  <td className="px-4 py-3 text-zinc-400">{p.category?.name}</td>
                  <td className="px-4 py-3 text-primary font-semibold">{formatPrice(p.priceArs)}</td>
                  <td className="px-4 py-3">
                    <span className={p.active ? "badge-active" : "badge-inactive"}>
                      {p.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 flex-wrap items-center">
                      <Link id={`edit-product-${p.id}`} to={`/admin/productos/${p.id}`} className="btn-sm">Editar</Link>
                      <button
                        id={`toggle-product-${p.id}`}
                        className="btn-sm"
                        onClick={() => toggleMutation.mutate({ id: p.id, active: !p.active })}
                      >
                        {p.active ? "Desactivar" : "Activar"}
                      </button>
                      {confirmId === p.id ? (
                        <div className="flex gap-1.5 items-center">
                          <span className="text-xs text-zinc-400">¿Confirmar?</span>
                          <button id={`confirm-delete-${p.id}`} className="btn-sm-danger" onClick={() => deleteMutation.mutate(p.id)}>Sí</button>
                          <button className="btn-sm" onClick={() => setConfirmId(null)}>No</button>
                        </div>
                      ) : (
                        <button id={`delete-product-${p.id}`} className="btn-sm-danger" onClick={() => setConfirmId(p.id)}>Eliminar</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
