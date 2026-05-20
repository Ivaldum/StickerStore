import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminGetCategories, adminGetProducts, adminCreateProduct, adminUpdateProduct, uploadImage, uploadFile } from "../../lib/api.ts";

const schema = z.object({
  title:       z.string().min(1, "Requerido"),
  description: z.string().min(1, "Requerido"),
  priceArs:    z.coerce.number({ error: "Ingresá un precio válido" }).positive("Debe ser mayor a 0"),
  categoryId:  z.string().min(1, "Seleccioná una categoría"),
});
type FormInput  = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export default function AdminProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [previewImageUrl, setPreviewImageUrl] = useState("");
  const [filePath,        setFilePath]        = useState("");
  const [uploadingImg,    setUploadingImg]    = useState(false);
  const [uploadingFile,   setUploadingFile]   = useState(false);
  const [error,           setError]           = useState<string | null>(null);

  const { data: categories } = useQuery({ queryKey: ["admin-categories"], queryFn: adminGetCategories });
  const { data: products }   = useQuery({ queryKey: ["admin-products"],   queryFn: adminGetProducts, enabled: isEdit });
  const product = isEdit ? products?.find((p) => p.id === id) : undefined;

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (product) {
      reset({ title: product.title, description: product.description, priceArs: product.priceArs, categoryId: product.categoryId } as FormInput);
      setPreviewImageUrl(product.previewImageUrl);
      setFilePath(product.filePath);
    }
  }, [product, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormOutput) => {
      const payload = { ...data, previewImageUrl, filePath };
      return isEdit ? adminUpdateProduct(id!, payload) : adminCreateProduct(payload);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-products"] }); navigate("/admin/productos"); },
    onError: () => setError("Error al guardar el producto."),
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingImg(true);
    try { const { url } = await uploadImage(file); setPreviewImageUrl(url); } finally { setUploadingImg(false); }
  };
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingFile(true);
    try { const { path } = await uploadFile(file); setFilePath(path); } finally { setUploadingFile(false); }
  };
  const onSubmit = (data: FormOutput) => {
    if (!previewImageUrl) { setError("Subí una imagen de preview."); return; }
    if (!filePath)        { setError("Subí el archivo de venta."); return; }
    setError(null); mutation.mutate(data);
  };

  const fieldCls = (hasError: boolean) => `form-input mt-1 ${hasError ? "input-error" : ""}`;

  return (
    <section id="admin-product-form-page" className="p-8 max-w-4xl mx-auto animate-in fade-in duration-500">
      <h1 className="text-3xl font-extrabold tracking-tight mb-8 bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
        {isEdit ? "Editar producto" : "Nuevo producto"}
      </h1>

      <div className="glass-panel p-8">
        <form className="flex flex-col gap-8 relative z-10" onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Uploads */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-bg3/30 p-5 rounded-2xl border border-white/5">
              <label className="form-label flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                Imagen de preview
              </label>
              <div className="mt-3 flex items-center gap-4">
                {previewImageUrl ? (
                  <div className="relative group">
                    <img src={previewImageUrl} alt="Preview" className="w-20 h-20 rounded-xl object-cover border border-white/10 shadow-lg" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                      <label htmlFor="img-upload" className="cursor-pointer text-xs font-bold text-white">Cambiar</label>
                    </div>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-bg2 flex items-center justify-center border border-white/5 border-dashed">
                    <svg className="w-6 h-6 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  </div>
                )}
                {!previewImageUrl && (
                  <label htmlFor="img-upload" className="btn-outline cursor-pointer text-sm px-4 py-1.5">
                    {uploadingImg ? "Subiendo…" : "Seleccionar"}
                  </label>
                )}
                <input id="img-upload" type="file" accept="image/*" className="sr-only" onChange={handleImageUpload} disabled={uploadingImg} />
              </div>
            </div>

            <div className="bg-bg3/30 p-5 rounded-2xl border border-white/5">
              <label className="form-label flex items-center gap-2">
                <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Archivo de venta (ZIP, PDF, etc)
              </label>
              <div className="mt-3 flex items-center gap-4">
                {filePath ? (
                  <div className="flex-1 bg-bg2 border border-white/10 rounded-lg p-3 flex items-center justify-between">
                    <p className="text-sm text-green-400 font-medium truncate flex items-center gap-2">
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      {filePath.split("/").pop()}
                    </p>
                    <label htmlFor="file-upload" className="cursor-pointer text-xs text-primary font-bold hover:underline">Cambiar</label>
                  </div>
                ) : (
                  <label htmlFor="file-upload" className="btn-outline cursor-pointer text-sm px-4 py-1.5">
                    {uploadingFile ? "Subiendo…" : "Seleccionar archivo"}
                  </label>
                )}
                <input id="file-upload" type="file" className="sr-only" onChange={handleFileUpload} disabled={uploadingFile} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label htmlFor="product-title" className="form-label">Título del producto</label>
              <input id="product-title" type="text" className={fieldCls(!!errors.title)} placeholder="Ej: Pack 50 Stickers de Gatitos" {...register("title")} />
              {errors.title && <p className="form-error animate-in slide-in-from-top-1">{errors.title.message}</p>}
            </div>

            <div>
              <label htmlFor="product-desc" className="form-label">Descripción</label>
              <textarea id="product-desc" rows={4} className={`${fieldCls(!!errors.description)} resize-y`} placeholder="Detalles del archivo, formatos incluidos, etc..." {...register("description")} />
              {errors.description && <p className="form-error animate-in slide-in-from-top-1">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="product-price" className="form-label">Precio (en centavos)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-medium">$</span>
                  <input id="product-price" type="number" placeholder="150000"
                    className={`${fieldCls(!!errors.priceArs)} pl-8`} {...register("priceArs", { valueAsNumber: true })} />
                </div>
                <p className="form-hint mt-1.5">Ejemplo: 150000 equivale a $1.500,00</p>
                {errors.priceArs && <p className="form-error animate-in slide-in-from-top-1">{errors.priceArs.message}</p>}
              </div>
              
              <div>
                <label htmlFor="product-category" className="form-label">Categoría</label>
                <select id="product-category" className={fieldCls(!!errors.categoryId)} {...register("categoryId")}>
                  <option value="">Seleccioná una categoría…</option>
                  {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.categoryId && <p className="form-error animate-in slide-in-from-top-1">{errors.categoryId.message}</p>}
              </div>
            </div>
          </div>

          {error && <div className="alert-error animate-in zoom-in-95" role="alert">{error}</div>}

          <div className="flex gap-4 pt-4 border-t border-white/[0.05]">
            <button id="submit-product-btn" type="submit" className="btn-primary py-3 px-8 text-base shadow-primary/20"
              disabled={mutation.isPending || uploadingImg || uploadingFile}>
              {mutation.isPending ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Guardando...
                </span>
              ) : isEdit ? "Guardar cambios" : "Crear producto"}
            </button>
            <button type="button" className="btn-ghost py-3 px-8 text-base" onClick={() => navigate("/admin/productos")}>Cancelar</button>
          </div>
        </form>
      </div>
    </section>
  );
}
