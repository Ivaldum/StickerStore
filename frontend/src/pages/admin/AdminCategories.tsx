import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { adminGetCategories, adminCreateCategory, adminUpdateCategory } from "../../lib/api.ts";
import type { Category } from "../../lib/types.ts";

const schema = z.object({
  name: z.string().min(1, "Requerido"),
  slug: z.string().min(1, "Requerido").regex(/^[a-z0-9-]+$/, "Solo letras minúsculas, números y guiones"),
});
type FormData = z.infer<typeof schema>;

export default function AdminCategories() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Category | null>(null);

  const { data: categories, isLoading } = useQuery({ queryKey: ["admin-categories"], queryFn: adminGetCategories });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: (data: FormData) => editing ? adminUpdateCategory(editing.id, data) : adminCreateCategory(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-categories"] }); reset(); setEditing(null); },
  });

  const startEdit = (cat: Category) => { setEditing(cat); reset({ name: cat.name, slug: cat.slug }); };

  return (
    <section id="admin-categories-page" className="p-8">
      <h1 className="text-2xl font-bold tracking-tight mb-8">Categorías</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Formulario */}
        <div className="bg-bg2 border border-white/[0.07] rounded-2xl p-6">
          <h2 className="text-sm font-bold text-zinc-400 mb-5">
            {editing ? `Editando: ${editing.name}` : "Nueva categoría"}
          </h2>
          <form id="category-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate className="flex flex-col gap-4">
            <div>
              <label htmlFor="cat-name" className="form-label">Nombre</label>
              <input id="cat-name" type="text" className={`form-input mt-1 ${errors.name ? "input-error" : ""}`} {...register("name")} />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="cat-slug" className="form-label">Slug (URL)</label>
              <input id="cat-slug" type="text" placeholder="ej: calcos-mate"
                className={`form-input mt-1 ${errors.slug ? "input-error" : ""}`} {...register("slug")} />
              {errors.slug && <p className="form-error">{errors.slug.message}</p>}
            </div>
            <div className="flex gap-3">
              <button id="submit-category-btn" type="submit" className="btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? "Guardando…" : editing ? "Guardar" : "Crear"}
              </button>
              {editing && (
                <button type="button" className="btn-ghost" onClick={() => { setEditing(null); reset(); }}>Cancelar</button>
              )}
            </div>
          </form>
        </div>

        {/* Lista */}
        <div className="bg-bg2 border border-white/[0.07] rounded-2xl p-6">
          <h2 className="text-sm font-bold text-zinc-400 mb-5">Categorías existentes</h2>
          {isLoading ? (
            <p className="text-zinc-500 text-sm">Cargando…</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {categories?.map((cat) => (
                <li key={cat.id} id={`category-item-${cat.id}`}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-bg3 border border-white/[0.05]">
                  <div>
                    <p className="text-sm font-semibold">{cat.name}</p>
                    <p className="text-xs text-zinc-500 font-mono">/{cat.slug}</p>
                  </div>
                  <button id={`edit-category-${cat.id}`} className="btn-sm" onClick={() => startEdit(cat)}>Editar</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
