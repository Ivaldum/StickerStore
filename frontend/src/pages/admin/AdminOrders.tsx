import { useQuery } from "@tanstack/react-query";
import { adminGetOrders } from "../../lib/api.ts";
import { formatPrice } from "../../lib/utils.ts";

export default function AdminOrders() {
  const { data: orders, isLoading } = useQuery({ queryKey: ["admin-orders"], queryFn: adminGetOrders });

  return (
    <section id="admin-orders-page" className="p-8">
      <h1 className="text-2xl font-bold tracking-tight mb-8">Órdenes</h1>

      {isLoading ? (
        <p className="text-zinc-500 text-sm">Cargando…</p>
      ) : orders?.length === 0 ? (
        <div className="empty-state"><p>Aún no hay órdenes.</p></div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.07]">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-bg3">
              <tr>
                {["ID", "Comprador", "Email", "Items", "Total", "Estado", "Fecha"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-white/[0.07]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders?.map((order) => (
                <tr key={order.id} id={`order-row-${order.id}`}
                  className="bg-bg2 border-b border-white/[0.05] hover:bg-bg3 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">{order.id.slice(0, 8)}…</td>
                  <td className="px-4 py-3 font-semibold">{order.buyerName}</td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">{order.buyerEmail}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {order.items.map((item) => (
                        <span key={item.id} className="inline-block bg-bg3 rounded-full px-2 py-0.5 text-[11px]">
                          {item.product.title}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-primary font-semibold">{formatPrice(order.totalArs)}</td>
                  <td className="px-4 py-3">
                    <span className={order.mpStatus === "approved" ? "badge-active" : "badge-inactive"}>
                      {order.mpStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString("es-AR")}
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
